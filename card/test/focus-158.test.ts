import { afterEach, describe, expect, it, vi } from 'vitest';
import '../src/tabs/schedule-tab.js';
import type { ComfortBandScheduleTab } from '../src/tabs/schedule-tab.js';
import type { HassConnection, HomeAssistant, ProfileSchedule, Transition } from '../src/types.js';
import { mount, teardown } from './_fixture.js';

// Focus on the Schedule tab's list as it changes under it, as a form opens
// over a delete question, and as a save is refused twice (#158).

afterEach(() => teardown());

const HOME: Transition[] = [
  { at: '06:00', low: 19, high: 22 },
  { at: '12:00', low: 18, high: 24 },
  { at: '22:00', low: 17, high: 25 },
];

type Listener = (event: { schedule: ProfileSchedule | null }) => void;

/** HA with one room's schedule. It sends a list, and refuses a save, only as
 *  told. */
function setup() {
  const refusals: (() => void)[] = [];
  let listener: Listener;
  const send = (next: Transition[]) => {
    const list = next.map((t) => ({ ...t }));
    listener({ schedule: { baseline: list, current: list } });
  };
  const hass: HomeAssistant = {
    states: {},
    devices: {},
    entities: {},
    connection: {
      subscribeMessage: (async (callback: Listener) => {
        listener = callback;
        void Promise.resolve().then(() => send(HOME));
        return () => {};
      }) as unknown as HassConnection['subscribeMessage'],
    },
    callService: vi.fn(
      () =>
        new Promise<void>((_, refuse) => {
          refusals.push(() => refuse({ message: 'it said no' }));
        }),
    ) as unknown as HomeAssistant['callService'],
    callWS: vi.fn(),
    locale: { language: 'en-GB', time_format: '24' },
    config: { time_zone: 'UTC' },
  };
  return { hass, refusals, send };
}

async function settle(el: ComfortBandScheduleTab): Promise<void> {
  for (let i = 0; i < 3; i++) {
    await el.updateComplete;
    await new Promise((r) => setTimeout(r, 0));
  }
}

async function editing(hass: HomeAssistant): Promise<ComfortBandScheduleTab> {
  const el = await mount('comfort-band-schedule-tab', { hass, zone: 'gym' });
  await settle(el);
  await press(el, el.shadowRoot!, 'Edit schedule');
  return el;
}

const text = (n: Element | null | undefined) => n?.textContent?.replace(/\s+/g, ' ').trim();
const form = (el: ComfortBandScheduleTab) => el.shadowRoot!.querySelector('transition-edit-dialog');
const row = (el: ComfortBandScheduleTab, at: string) =>
  el.shadowRoot!.querySelector(`li.row[data-at="${at}"]`)!;
const rows = (el: ComfortBandScheduleTab) =>
  Array.from(el.shadowRoot!.querySelectorAll('li.row')).map((r) => r.getAttribute('data-at'));
const times = (list: Transition[] | undefined) => list?.map((t) => t.at);

async function press(el: ComfortBandScheduleTab, within: ParentNode, label: string) {
  Array.from(within.querySelectorAll<HTMLButtonElement>('button'))
    .find((b) => text(b) === label)!
    .click();
  await settle(el);
}
const inForm = (el: ComfortBandScheduleTab, label: string) =>
  press(el, form(el)!.shadowRoot!, label);

const notice = (el: ComfortBandScheduleTab) =>
  text(el.shadowRoot!.querySelector('.profile-notice'));

async function remove(el: ComfortBandScheduleTab, at: string): Promise<void> {
  await press(el, row(el, at), 'Delete');
  await press(el, el.shadowRoot!.querySelector('li.row.confirm')!, 'Delete');
}

/** The row focus is in and what on, or just what on. */
function where(el: ComfortBandScheduleTab): string {
  const at = el.shadowRoot!.activeElement;
  if (!at) return 'nothing';
  const li = at.closest('li.row');
  const what = at === li ? 'row' : text(at);
  if (!li) return what!;
  return `${li.getAttribute('data-at') ?? text(li.querySelector('.confirm-text'))} ${what}`;
}
const question = (el: ComfortBandScheduleTab) =>
  text(el.shadowRoot!.querySelector('li.row.confirm .confirm-text'));
const button = (within: Element, label: string) =>
  Array.from(within.querySelectorAll<HTMLButtonElement>('button')).find((b) => text(b) === label)!;

const THREE = (a: string, b: string, c: string): Transition[] =>
  [a, b, c].map((at) => HOME.find((t) => t.at === at) ?? { at, low: 19, high: 22 });

const EARLIER = [{ at: '03:00', low: 16, high: 26 }, ...HOME];
const LATER = HOME.slice(1);

describe('focus as another card changes the list (#158)', () => {
  describe.each<[string, Transition[]]>([
    ['one added above', EARLIER],
    ['one deleted above', LATER],
    // lit moves 12:00's own row for these two, and that drops focus.
    ['the one after it moved above', THREE('06:00', '09:00', '12:00')],
    ['the one before it moved below', THREE('12:00', '13:00', '22:00')],
    ['its range changed', [HOME[0]!, { at: '12:00', low: 20, high: 21 }, HOME[2]!]],
  ])('%s', (_what, list) => {
    it.each(['Edit', 'Delete'])('stays on the same row’s %s', async (label) => {
      const { hass, send } = setup();
      const el = await editing(hass);
      const on = button(row(el, '12:00'), label);
      on.focus();
      send(list);
      await settle(el);
      expect(rows(el)).toEqual(times(list));
      expect(where(el)).toBe(`12:00 ${label}`);
      expect(el.shadowRoot!.activeElement).toBe(on);
    });

    it('stays on the same row', async () => {
      const { hass, send } = setup();
      const el = await editing(hass);
      (row(el, '12:00') as HTMLElement).focus();
      send(list);
      await settle(el);
      expect(where(el)).toBe('12:00 row');
    });

    it.each(['Cancel', 'Delete'])('stays on the delete question’s %s', async (label) => {
      const { hass, send } = setup();
      const el = await editing(hass);
      await press(el, row(el, '12:00'), 'Delete');
      expect(where(el)).toBe('Delete the 12:00 change? Cancel');
      const on = button(el.shadowRoot!.querySelector('li.row.confirm')!, label);
      on.focus();
      send(list);
      await settle(el);
      expect(el.shadowRoot!.activeElement).toBe(on);
      expect(where(el)).toBe(`Delete the 12:00 change? ${label}`);
    });
  });

  it('stays with its change among others in the same hour', async () => {
    const { hass, send } = setup();
    const el = await editing(hass);
    const half = { at: '12:30', low: 19, high: 22 };
    send([...HOME.slice(0, 2), half, HOME[2]!]);
    await settle(el);
    const on = button(row(el, '12:30'), 'Edit');
    on.focus();
    send([...HOME.slice(0, 2), { ...half, at: '12:15' }, half, HOME[2]!]);
    await settle(el);
    expect(where(el)).toBe('12:30 Edit');
    expect(el.shadowRoot!.activeElement).toBe(on);
  });

  describe.each<[string, Transition[]]>([
    ['deleted', [HOME[0]!, HOME[2]!]],
    ['moved', [HOME[0]!, { ...HOME[1]!, at: '13:00' }, HOME[2]!]],
    ['deleted with the whole schedule', []],
  ])('its change %s', (_what, list) => {
    it.each<[string, (el: ComfortBandScheduleTab) => Promise<void>]>([
      ['a row', async (el) => (row(el, '12:00') as HTMLElement).focus()],
      ['its Edit', async (el) => button(row(el, '12:00'), 'Edit').focus()],
      ['its delete question', (el) => press(el, row(el, '12:00'), 'Delete')],
      [
        'its delete question’s Delete',
        async (el) => {
          await press(el, row(el, '12:00'), 'Delete');
          button(el.shadowRoot!.querySelector('li.row.confirm')!, 'Delete').focus();
        },
      ],
    ])('goes from %s to Add', async (_where, go) => {
      const { hass, send } = setup();
      const el = await editing(hass);
      await go(el);
      expect(where(el)).toContain('12:00');
      const add = button(el.shadowRoot!.querySelector('.list-toolbar')!, '+ Add a change');
      const focused = vi.spyOn(add, 'focus');
      send(list);
      await settle(el);
      expect(rows(el)).toEqual(times(list));
      expect(where(el)).toBe('+ Add a change');
      expect(focused.mock.calls).toEqual([[{ preventScroll: true }]]);
    });

    it('stays where it is, if that’s not in the row', async () => {
      const { hass, send } = setup();
      const el = await editing(hass);
      await press(el, row(el, '12:00'), 'Delete');
      button(el.shadowRoot!.querySelector('.list-toolbar')!, 'Done').focus();
      send(list);
      await settle(el);
      expect(question(el)).toBeUndefined();
      expect(where(el)).toBe('Done');
    });
  });

  it('leaves no question to come back with its change', async () => {
    const { hass, send } = setup();
    const el = await editing(hass);
    await press(el, row(el, '12:00'), 'Delete');
    send([HOME[0]!, HOME[2]!]);
    await settle(el);
    send(HOME);
    await settle(el);
    expect(rows(el)).toEqual(times(HOME));
    expect(question(el)).toBeUndefined();
  });

  it('goes back to a row moved without scrolling to it', async () => {
    const { hass, send } = setup();
    const el = await editing(hass);
    const on = button(row(el, '12:00'), 'Edit');
    on.focus();
    const focused = vi.spyOn(on, 'focus');
    send(THREE('06:00', '09:00', '12:00'));
    await settle(el);
    expect(where(el)).toBe('12:00 Edit');
    expect(focused.mock.calls).toEqual([[{ preventScroll: true }]]);
  });

  it('isn’t taken back once the user has left', async () => {
    const { hass, send } = setup();
    const el = await editing(hass);
    const on = button(row(el, '12:00'), 'Edit');
    on.focus();
    send(EARLIER);
    await settle(el);
    expect(el.shadowRoot!.activeElement).toBe(on);
    on.blur();
    el.hass = { ...hass };
    await settle(el);
    expect(where(el)).toBe('nothing');
  });

  it('stays off the tab, if that’s where it is', async () => {
    const { hass, send } = setup();
    const el = await editing(hass);
    await press(el, row(el, '12:00'), 'Delete');
    (el.shadowRoot!.activeElement as HTMLElement).blur();
    send([HOME[0]!]);
    await settle(el);
    expect(where(el)).toBe('nothing');
  });
});

describe('focus as a question is answered (#158)', () => {
  const ask = (el: ComfortBandScheduleTab) => el.shadowRoot!.querySelector('li.row.confirm')!;
  const escape = async (el: ComfortBandScheduleTab) => {
    ask(el).dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }));
    await settle(el);
  };
  // Straight there: each stop on the way is read out. A button pressed by
  // mouse in Safari doesn't take focus, and the press takes it off Cancel.
  describe.each([
    ['by keyboard', false],
    ['by mouse in Safari', true],
  ])('%s', (_by, blur) => {
    it.each<[string, (el: ComfortBandScheduleTab) => Promise<void>, string]>([
      ['Cancel', (el) => press(el, ask(el), 'Cancel'), '12:00 Delete'],
      ['Delete', (el) => press(el, ask(el), 'Delete'), '+ Add a change'],
      ['Escape', escape, '12:00 Delete'],
    ])('goes straight back on %s', async (_what, answer, to) => {
      const { hass } = setup();
      const el = await editing(hass);
      await press(el, row(el, '12:00'), 'Delete');
      if (blur) (el.shadowRoot!.activeElement as HTMLElement).blur();
      const stops: string[] = [];
      el.shadowRoot!.addEventListener('focusin', () => stops.push(where(el)));
      await answer(el);
      expect(stops).toEqual([to]);
    });
  });
});

describe('a form opened with a delete question up (#158)', () => {
  it.each<[string, (el: ComfortBandScheduleTab) => Promise<void>, string]>([
    ['Add', (el) => press(el, el.shadowRoot!, '+ Add a change'), '+ Add a change'],
    ['another row’s Edit', (el) => press(el, row(el, '06:00'), 'Edit'), '06:00 Edit'],
    [
      'another row',
      async (el) => {
        (row(el, '06:00') as HTMLElement).click();
        await settle(el);
      },
      '06:00 row',
    ],
  ])('%s: puts the question away, and focus goes back', async (_what, open, back) => {
    const { hass } = setup();
    const el = await editing(hass);
    await press(el, row(el, '12:00'), 'Delete');
    await open(el);
    await inForm(el, 'Cancel');
    expect(question(el)).toBeUndefined();
    expect(rows(el)).toEqual(['06:00', '12:00', '22:00']);
    expect(where(el)).toBe(back);
  });
});

// Putting 09:00 back at 22:00 moves 12:00's own row, which drops focus.
it('goes straight to the notice as a refused save moves its row (#158)', async () => {
  const { hass, refusals } = setup();
  const el = await editing(hass);
  await press(el, row(el, '22:00'), 'Edit');
  const at = form(el)!.shadowRoot!.querySelector<HTMLInputElement>('input[name="at"]')!;
  at.value = '09:00';
  at.dispatchEvent(new Event('input'));
  await inForm(el, 'Save');
  expect(rows(el)).toEqual(['06:00', '09:00', '12:00']);
  button(row(el, '12:00'), 'Edit').focus();
  const stops: string[] = [];
  el.shadowRoot!.addEventListener('focusin', () => stops.push(where(el)));
  refusals[0]!();
  await settle(el);
  expect(rows(el)).toEqual(times(HOME));
  expect(stops).toEqual(['Failed to save schedule: it said no']);
});

describe('a save refused in the same words as the last (#158)', () => {
  it('takes focus to the notice then, not at HA’s next reading', async () => {
    const { hass, refusals } = setup();
    const el = await editing(hass);
    for (const { at } of HOME) await remove(el, at);
    refusals[0]!();
    await settle(el);
    const words = 'Failed to save schedule: it said no';
    expect(notice(el)).toBe(words);
    expect(where(el)).toBe(words);

    button(el.shadowRoot!.querySelector('.list-toolbar')!, 'Done').focus();
    refusals[1]!();
    await settle(el);
    expect(where(el)).toBe(words);

    button(el.shadowRoot!.querySelector('.list-toolbar')!, 'Done').focus();
    el.hass = { ...hass };
    await settle(el);
    expect(where(el)).toBe('Done');
  });
});
