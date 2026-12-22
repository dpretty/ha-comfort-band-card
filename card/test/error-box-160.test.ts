import { afterEach, describe, expect, it, vi } from 'vitest';
import '../src/tabs/profiles-tab.js';
import '../src/tabs/schedule-tab.js';
import '../src/tabs/settings-tab.js';
import type { TransitionEditDialog } from '../src/transition-edit-dialog.js';
import { cssRules } from './_css.js';
import type { ZoneEntities } from '../src/helpers.js';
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

  const ROOM = {
    'transition-edit-dialog': ['scroll-margin-bottom: var(--cb-gap-md);'],
    'profile-edit-dialog': ['scroll-margin-bottom: var(--cb-gap-md);'],
    // The last counts. HA's refusal shows here later, and nothing scrolls then.
    'comfort-band-profiles-tab': [
      'scroll-margin-bottom: var(--cb-gap-md);',
      'scroll-margin-block: var(--cb-gap-md) calc(3 * var(--cb-gap-md));',
    ],
  };
  it.each(Object.entries(ROOM))('leaves room around %s’s buttons', (tag, rooms) => {
    expect(cssRules(tag).filter((r) => r.selector.includes('.end'))).toEqual(
      rooms.map((body) => ({ at: '', selector: '.end', body })),
    );
  });

  // The other places' are tested with what HA refuses (#146).
  it.each(['transition-edit-dialog', 'profile-edit-dialog'] as const)(
    'has its icon in %s, before the words, and only the words for screen readers',
    async (tag) => {
      const el = await mount(tag);
      el.shadowRoot!.querySelector<HTMLInputElement>('input')!.value = '';
      el.shadowRoot!.querySelector('input')!.dispatchEvent(new Event('input'));
      el.shadowRoot!.querySelector<HTMLButtonElement>('.button.primary')!.click();
      await el.updateComplete;
      const box = el.shadowRoot!.querySelector('.error')!;
      expect(box.outerHTML.replace(/<!--.*?-->|\s*\n\s*/g, '')).toBe(
        '<div class="error" role="alert"><svg viewBox="0 0 24 24" aria-hidden="true">' +
          '<circle cx="12" cy="12" r="9"></circle><path d="M12 7v6m0 2v2"></path></svg>' +
          `<span>${box.textContent!.trim()}</span></div>`,
      );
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

  // As the tab does: it answers the form's Save while that's being pressed.
  it('is a new node each time the tab refuses it', async () => {
    const { el, scrolled } = await form({ at: '06:00', low: 19, high: 22 });
    el.addEventListener('dialog-save', () => el.refuse('It has gone.'));
    await save(el);
    const first = error(el);
    expect(words(el)).toBe('It has gone.');
    await save(el);
    expect(words(el)).toBe('It has gone.');
    expect(error(el)).not.toBe(first);
    expect(scrolled).toHaveLength(2);
  });

  it('is the same node, and doesn’t scroll, as something is typed', async () => {
    const { el, scrolled } = await form();
    await save(el);
    const first = error(el);
    await type(el, 'low', '21');
    await type(el, 'at', '07:00');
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
      expect([...node.children].map((c) => c.className)).toEqual(['error', 'actions']);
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

describe('#160 the errors under Advanced', () => {
  const SELECT = 'select.comfort_band_profiles_active_profile';
  const FAN = 'switch.gym_fan_control_enabled';
  const st = (entity_id: string, state: string, attributes = {}) => ({
    entity_id,
    state,
    attributes,
    last_changed: '',
    last_updated: '',
  });
  /** HA with two profiles and a switch, answering each call once told to. */
  function answering() {
    const calls: Array<{ accept: () => void; refuse: (reason: Error) => void }> = [];
    const hass: HomeAssistant = {
      states: {
        [SELECT]: st(SELECT, 'home', {
          options: ['home', 'away'],
          default_profile: 'home',
          descriptions: {},
        }),
        [FAN]: st(FAN, 'off'),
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
      callService: vi.fn(
        () => new Promise<void>((accept, refuse) => calls.push({ accept, refuse })),
      ),
      callWS: vi.fn(),
    };
    return {
      hass,
      accept: () => calls.shift()!.accept(),
      refuse: () => calls.shift()!.refuse(new Error('it said no')),
    };
  }
  type Tab = HTMLElement & { updateComplete: Promise<boolean> };
  const settle = async (el: Tab) => {
    for (let i = 0; i < 3; i++) await new Promise((r) => setTimeout(r, 0));
    await el.updateComplete;
  };
  const press = async (el: Tab, selector: string) => {
    const button = el.shadowRoot!.querySelector<HTMLElement>(selector)!;
    button.focus();
    button.click();
    await settle(el);
  };
  const says = (el: Tab) => el.shadowRoot!.querySelector('.error')?.textContent!.trim();

  // Taller than the words were, the box would show less of itself on a short
  // screen than they did in these two.
  it('scrolls the profile form’s into view with its buttons, only as it shows', async () => {
    const el = await mount('profile-edit-dialog', { mode: 'create', existingNames: ['home'] });
    const scrolled = watchScrolling();
    const save = el.shadowRoot!.querySelector<HTMLButtonElement>('.button.primary')!;
    const [name, description] = el.shadowRoot!.querySelectorAll('input');
    const type = async (value: string, input = name!) => {
      input.value = value;
      input.dispatchEvent(new Event('input'));
      await el.updateComplete;
    };
    name!.focus();
    save.click();
    await el.updateComplete;
    expect(scrolled).toHaveLength(1);
    const { node, how, error } = scrolled[0]!;
    expect([how, error]).toEqual([{ block: 'nearest' }, 'Name cannot be empty.']);
    expect([...node.children].map((c) => c.className)).toEqual(['error', 'actions']);
    expect(node.contains(save)).toBe(true);
    expect(el.shadowRoot!.activeElement).toBe(name);
    await type('home');
    await type('For most days', description);
    // The tab hands it the names again as anything in the house changes.
    el.existingNames = ['home', 'away'];
    await el.updateComplete;
    expect(scrolled).toHaveLength(1);
    save.click();
    await el.updateComplete;
    expect(scrolled.map((s) => s.error).slice(1)).toEqual(['Profile home already exists.']);
    await type('weekend');
    save.click();
    await el.updateComplete;
    expect(says(el)).toBeUndefined();
    expect(scrolled).toHaveLength(2);
  });

  // HA can answer much later, with the user busy elsewhere in the panel.
  it('scrolls to the delete question’s buttons as Delete is pressed, not as HA answers', async () => {
    const { hass, refuse, accept } = answering();
    const el = await mount('comfort-band-profiles-tab', { hass });
    const scrolled = watchScrolling();
    await press(el, 'li[data-profile="away"] .overflow');
    await press(el, '.menu button.danger');
    expect(scrolled).toEqual([]);
    await press(el, '.confirm-actions .danger');
    expect(scrolled).toHaveLength(1);
    const { node, how } = scrolled[0]!;
    expect(how).toEqual({ block: 'nearest' });
    expect([...node.children].map((c) => c.className)).toEqual(['confirm-actions']);
    refuse();
    await settle(el);
    expect(says(el)).toBe('Failed to delete profile: it said no');
    expect([...node.children].map((c) => c.className)).toEqual(['error', 'confirm-actions']);
    el.hass = { ...hass };
    await settle(el);
    expect(scrolled).toHaveLength(1);
    // With the last error still up: its going brings the buttons back up.
    await press(el, '.confirm-actions .danger');
    expect(scrolled.map((s) => s.error)).toEqual([
      undefined,
      'Failed to delete profile: it said no',
    ]);
    accept();
    await settle(el);
    expect(el.shadowRoot!.querySelector('.confirm-delete')).toBeNull();
    expect(scrolled).toHaveLength(2);
  });

  // Above the form or the settings, not by the button pressed: left as it was.
  it('scrolls to neither of those above what was pressed', async () => {
    const { hass, refuse } = answering();
    const profiles = await mount('comfort-band-profiles-tab', { hass });
    await press(profiles, '.new-profile');
    const settings = await mount('comfort-band-settings-tab', {
      hass,
      entities: { fanControlEnabled: FAN } as ZoneEntities,
      section: 'fan',
    });
    const scrolled = watchScrolling();
    profiles
      .shadowRoot!.querySelector('profile-edit-dialog')!
      .dispatchEvent(
        new CustomEvent('dialog-save', { detail: { name: 'weekend', description: '' } }),
      );
    refuse();
    await settle(profiles);
    await press(settings, 'button[role="switch"]');
    refuse();
    await settle(settings);
    expect(says(profiles)).toBe('Failed to save profile: it said no');
    expect(says(settings)).toBe('That setting couldn’t be changed: it said no');
    expect(scrolled).toEqual([]);
  });
});
