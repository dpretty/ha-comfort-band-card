import { afterEach, describe, expect, it, vi } from 'vitest';
import '../src/tabs/profiles-tab.js';
import '../src/tabs/schedule-tab.js';
import '../src/tabs/settings-tab.js';
import type { TransitionEditDialog } from '../src/transition-edit-dialog.js';
import { cssRules } from './_css.js';
import { mount, teardown } from './_fixture.js';

// Errors were small words in the error colour, too faint to read. The
// schedule form's wasn't told again when it came again, and could be out of
// view with the buttons on a short screen (#160). jsdom has no colours or
// layout, so this pins the rules and the calls; real browsers check the look.

afterEach(() => {
  teardown();
  vi.restoreAllMocks();
});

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
    const scrolled: Array<{ node: Element; how: unknown; error: string | undefined }> = [];
    const el = await mount('transition-edit-dialog', { transition });
    vi.spyOn(Element.prototype, 'scrollIntoView').mockImplementation(function (this: Element, how) {
      scrolled.push({ node: this, how, error: words(el) });
    });
    return { el, scrolled };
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

  it('leaves room below the buttons for their focus ring', () => {
    expect(cssRules('transition-edit-dialog').filter((r) => r.selector.includes('.end'))).toEqual([
      { at: '', selector: '.end', body: 'scroll-margin-bottom: var(--cb-gap-md);' },
    ]);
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
