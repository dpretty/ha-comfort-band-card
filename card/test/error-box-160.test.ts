import { afterEach, describe, expect, it, vi } from 'vitest';
import '../src/tabs/profiles-tab.js';
import '../src/tabs/schedule-tab.js';
import '../src/tabs/settings-tab.js';
import type { TransitionEditDialog } from '../src/transition-edit-dialog.js';
import { cssRules } from './_css.js';
import type { HomeAssistant } from '../src/types.js';
import { mount, stubConnection, teardown } from './_fixture.js';

// Errors were small words in the error colour, too faint to read. The
// schedule form's wasn't told again when it came again, and could be out of
// view, or push the buttons out, on a short screen (#160). jsdom has no
// colours or layout, so this pins the rules and the calls; real browsers
// check the look.

afterEach(() => {
  teardown();
  vi.restoreAllMocks();
});

/** What's scrolled into view from here on, and how, with the error in it. */
function watchScrolling() {
  const scrolled: Array<{ node: Element; how: unknown; error: string | undefined }> = [];
  vi.spyOn(Element.prototype, 'scrollIntoView').mockImplementation(function (this: Element, how) {
    scrolled.push({
      node: this,
      how,
      error: this.querySelector('.error')?.textContent!.trim(),
    });
  });
  return scrolled;
}

describe('#160 the error box', () => {
  // The words are in the text colour, never the error's: that's for the tint
  // behind them and the icon.
  const BOX = [
    {
      at: '',
      selector: '.error',
      body:
        'position: relative; isolation: isolate; display: flex; align-items: center; ' +
        'gap: var(--cb-gap-sm); padding: var(--cb-gap-sm); color: var(--cb-text-primary); ' +
        'font-size: 13px; line-height: 1.35; overflow-wrap: anywhere;',
    },
    {
      at: '',
      selector: '.error::before',
      body:
        "content: ''; position: absolute; inset-block: 0; inset-inline: 0; z-index: -1; " +
        'border-radius: 6px; background: var(--error-color, #db4437); opacity: 0.12;',
    },
    {
      at: '',
      selector: '.error svg',
      body:
        'flex: none; width: 24px; height: 24px; fill: none; stroke: currentColor; ' +
        'stroke-width: 2; color: var(--error-color, #db4437);',
    },
    { at: '@media (forced-colors: active)', selector: '.error svg', body: 'color: inherit;' },
  ];

  // All that a place adds of its own is its margins.
  it.each([
    ['transition-edit-dialog', 'margin-bottom: var(--cb-gap-md);'],
    ['profile-edit-dialog', 'margin-bottom: var(--cb-gap-md);'],
    ['comfort-band-schedule-tab', 'margin-top: var(--cb-gap-sm);'],
    ['comfort-band-settings-tab', 'margin-bottom: var(--cb-gap-sm);'],
    ['comfort-band-profiles-tab', 'margin: var(--cb-gap-sm) 0 var(--cb-gap-md);'],
  ])('looks the same in %s', (tag, margins) => {
    expect(cssRules(tag).filter((r) => r.selector.includes('.error'))).toEqual([
      ...BOX,
      { at: '', selector: '.error', body: margins },
    ]);
  });

  it.each(['transition-edit-dialog', 'profile-edit-dialog', 'comfort-band-profiles-tab'])(
    'leaves room below %s’s buttons for their focus ring',
    (tag) => {
      expect(cssRules(tag).filter((r) => r.selector.includes('.end'))).toEqual([
        { at: '', selector: '.end', body: 'scroll-margin-bottom: var(--cb-gap-md);' },
      ]);
    },
  );

  // The other places' are tested with what HA refuses (#146).
  it.each(['transition-edit-dialog', 'profile-edit-dialog'] as const)(
    'has its icon in %s, kept from screen readers',
    async (tag) => {
      const el = await mount(tag);
      el.shadowRoot!.querySelector<HTMLInputElement>('input')!.value = '';
      el.shadowRoot!.querySelector('input')!.dispatchEvent(new Event('input'));
      el.shadowRoot!.querySelector<HTMLButtonElement>('.button.primary')!.click();
      await el.updateComplete;
      const box = el.shadowRoot!.querySelector('[role="alert"]')!;
      expect(box.matches('.error')).toBe(true);
      expect(box.querySelectorAll('svg[aria-hidden="true"] > *')).toHaveLength(2);
    },
  );
});

describe('#160 the schedule form’s error', () => {
  const root = (el: TransitionEditDialog) => el.shadowRoot!;
  const error = (el: TransitionEditDialog) => root(el).querySelector('.error');
  const words = (el: TransitionEditDialog) => error(el)?.textContent!.trim();
  const save = async (el: TransitionEditDialog) => {
    root(el).querySelector<HTMLButtonElement>('.button.primary')!.click();
    await el.updateComplete;
  };
  const type = async (el: TransitionEditDialog, name: string, value: string) => {
    const input = root(el).querySelector<HTMLInputElement>(`input[name="${name}"]`)!;
    input.value = value;
    input.dispatchEvent(new Event('input'));
    await el.updateComplete;
  };
  /** The form, with what it scrolls into view, and how. */
  async function form(transition = { at: '06:00', low: 22, high: 20 }) {
    const el = await mount('transition-edit-dialog', { transition });
    return { el, scrolled: watchScrolling() };
  }
  const BELOW = 'Lowest must be below highest.';

  it.each([
    ['the time isn’t one', { at: '6', low: 19, high: 22 }, 'Time must be HH:MM (24h, e.g. 06:00).'],
    [
      'a temperature isn’t one',
      { at: '06:00', low: NaN, high: 22 },
      'Lowest and highest must be numbers.',
    ],
    ['they’re the wrong way round', { at: '06:00', low: 22, high: 20 }, BELOW],
    [
      'they’re out of bounds',
      { at: '06:00', low: 5, high: 20 },
      'Temperatures must be between 10 °C and 35 °C.',
    ],
  ])('is a new node each time Save is pressed, when %s', async (_when, transition, says) => {
    const { el } = await form(transition);
    await save(el);
    const first = error(el);
    expect(words(el)).toBe(says);
    await save(el);
    expect(words(el)).toBe(says);
    expect(error(el)).not.toBe(first);
    expect(root(el).querySelectorAll('.error')).toHaveLength(1);
  });

  it('is a new node each time the tab refuses it', async () => {
    const { el } = await form();
    el.refuse('It has gone.');
    await el.updateComplete;
    const first = error(el);
    el.refuse('It has gone.');
    await el.updateComplete;
    expect(words(el)).toBe('It has gone.');
    expect(error(el)).not.toBe(first);
  });

  it('is the same node, and doesn’t scroll, as something is typed', async () => {
    const { el, scrolled } = await form();
    await save(el);
    const first = error(el);
    await type(el, 'low', '21');
    expect(error(el)).toBe(first);
    expect(scrolled).toHaveLength(1);
  });

  it('is scrolled into view with the buttons, no further than it takes, each time', async () => {
    const { el, scrolled } = await form();
    await save(el);
    await save(el);
    el.refuse('It has gone.');
    await el.updateComplete;
    expect(scrolled.map((s) => s.error)).toEqual([BELOW, BELOW, 'It has gone.']);
    for (const { node, how } of scrolled) {
      expect(how).toEqual({ block: 'nearest' });
      expect(node.contains(error(el))).toBe(true);
      for (const name of ['primary', 'secondary', 'danger'])
        expect(node.contains(root(el).querySelector(`.button.${name}`))).toBe(true);
      expect(node.querySelector('input')).toBeNull();
    }
  });

  it('goes, with nothing scrolled, as the form is saved', async () => {
    const { el, scrolled } = await form();
    await save(el);
    await type(el, 'high', '24');
    const saved = vi.fn();
    el.addEventListener('dialog-save', saved);
    await save(el);
    expect(saved).toHaveBeenCalledOnce();
    expect(error(el)).toBeNull();
    expect(scrolled).toHaveLength(1);
  });

  it('goes as the form is given another change', async () => {
    const { el } = await form();
    await save(el);
    el.transition = { at: '12:00', low: 18, high: 24 };
    await el.updateComplete;
    expect(error(el)).toBeNull();
  });

  // Save keeps the focus it had: a button drawn again would lose it.
  it('leaves the buttons as they were', async () => {
    const { el } = await form();
    const buttons = [...root(el).querySelectorAll('button')];
    buttons[2]!.focus();
    await save(el);
    await save(el);
    expect([...root(el).querySelectorAll('button')]).toEqual(buttons);
    expect(root(el).activeElement).toBe(buttons[2]);
  });
});

// Taller than the words were, the box would show less of itself in these on a
// short screen than they did.
describe('#160 the profile errors with buttons below them', () => {
  const SELECT = 'select.comfort_band_profiles_active_profile';
  const hass = (callService: HomeAssistant['callService']): HomeAssistant => ({
    states: {
      [SELECT]: {
        entity_id: SELECT,
        state: 'home',
        attributes: { options: ['home', 'away'], default_profile: 'home', descriptions: {} },
        last_changed: '',
        last_updated: '',
      },
    },
    devices: {
      pm: {
        id: 'pm',
        identifiers: [['comfort_band', 'profile_manager']],
        name: 'Profiles',
        name_by_user: null,
        area_id: null,
      },
    },
    entities: {
      [SELECT]: {
        entity_id: SELECT,
        platform: 'comfort_band',
        device_id: 'pm',
        translation_key: 'active_profile',
      },
    } as unknown as HomeAssistant['entities'],
    connection: stubConnection(),
    callService,
    callWS: vi.fn(),
  });

  it('are scrolled into view with them in the form, and not as the name is typed', async () => {
    const el = await mount('profile-edit-dialog', { mode: 'create', existingNames: ['home'] });
    const scrolled = watchScrolling();
    const save = el.shadowRoot!.querySelector<HTMLButtonElement>('.button.primary')!;
    save.click();
    await el.updateComplete;
    const name = el.shadowRoot!.querySelector('input')!;
    name.value = 'home';
    name.dispatchEvent(new Event('input'));
    await el.updateComplete;
    expect(scrolled).toEqual([
      { node: expect.anything(), how: { block: 'nearest' }, error: 'Name cannot be empty.' },
    ]);
    expect(scrolled[0]!.node.contains(save)).toBe(true);
    expect(scrolled[0]!.node.querySelector('input')).toBeNull();
    save.click();
    await el.updateComplete;
    expect(scrolled.map((s) => s.error).slice(1)).toEqual(['Profile home already exists.']);
    name.value = 'weekend';
    name.dispatchEvent(new Event('input'));
    save.click();
    await el.updateComplete;
    expect(el.shadowRoot!.querySelector('.error')).toBeNull();
    expect(scrolled).toHaveLength(2);
  });

  it('are scrolled into view with them in the delete question, each time HA refuses', async () => {
    const el = await mount('comfort-band-profiles-tab', {
      hass: hass(vi.fn().mockRejectedValue(new Error('it said no'))),
    });
    const press = async (selector: string) => {
      el.shadowRoot!.querySelector<HTMLElement>(selector)!.click();
      for (let i = 0; i < 3; i++) await new Promise((r) => setTimeout(r, 0));
    };
    await press('li[data-profile="away"] .overflow');
    await press('.menu button.danger');
    const scrolled = watchScrolling();
    await press('.confirm-actions .danger');
    await press('.confirm-actions .danger');
    const once = {
      node: expect.anything(),
      how: { block: 'nearest' },
      error: 'Failed to delete profile: it said no',
    };
    expect(scrolled).toEqual([once, once]);
    // HA hands the tab a new `hass` as anything in the house changes.
    el.hass = { ...el.hass! };
    await el.updateComplete;
    expect(el.shadowRoot!.querySelector('.error')).not.toBeNull();
    expect(scrolled).toHaveLength(2);
    expect(scrolled[0]!.node.querySelectorAll('button')).toHaveLength(2);
    expect(scrolled[0]!.node.querySelector('h3, p')).toBeNull();
  });
});
