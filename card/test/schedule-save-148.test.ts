import { afterEach, describe, it, expect, onTestFinished, vi } from 'vitest';
import '../src/tabs/schedule-tab.js';
import type { ComfortBandScheduleTab } from '../src/tabs/schedule-tab.js';
import type {
  HassConnection,
  HomeAssistant,
  ProfileSchedule,
  Transition,
  UnsubscribeFunc,
} from '../src/types.js';
import { mount, teardown } from './_fixture.js';

// #148: after a save fails, the schedule stays on screen, as HA has it, with
// why above it.

afterEach(() => teardown());

const HOME: Transition[] = [
  { at: '06:00', low: 19, high: 22 },
  { at: '12:00', low: 18, high: 24 },
  { at: '22:00', low: 17, high: 25 },
];
const FAILED = 'Failed to save schedule: Not now';

/** One call to HA, waiting for its answer. */
interface Call {
  list: Transition[];
  accept: () => void;
  refuse: () => void;
}

type Listener = (event: { schedule: ProfileSchedule | null }) => void;

/** HA with one room's schedule. Each save waits in `calls` for an answer. */
function setup(list: Transition[] = HOME) {
  const calls: Call[] = [];
  let listener: Listener;
  const send = (next: Transition[] | null) =>
    listener({ schedule: next && { baseline: next, current: next } });
  const hass: HomeAssistant = {
    states: {},
    devices: {},
    entities: {},
    connection: {
      subscribeMessage: (async (callback: Listener): Promise<UnsubscribeFunc> => {
        listener = callback;
        void Promise.resolve().then(() => send(list));
        return () => {};
      }) as unknown as HassConnection['subscribeMessage'],
    },
    callService: vi.fn(
      (_domain: string, _service: string, data?: Record<string, unknown>) =>
        new Promise<void>((resolve, reject) => {
          calls.push({
            list: data!.transitions as Transition[],
            accept: resolve,
            refuse: () => reject({ code: 'home_assistant_error', message: 'Not now' }),
          });
        }),
    ) as unknown as HomeAssistant['callService'],
    callWS: vi.fn(),
    locale: { language: 'en-GB', time_format: '24' },
    config: { time_zone: 'UTC' },
  };
  return { hass, calls, send };
}

async function settle(el: ComfortBandScheduleTab): Promise<void> {
  for (let i = 0; i < 2; i++) {
    await el.updateComplete;
    await new Promise((r) => setTimeout(r, 0));
  }
  await el.updateComplete;
}

/** The tab, with its rows' buttons on. */
async function editing(hass: HomeAssistant): Promise<ComfortBandScheduleTab> {
  const el = await mount('comfort-band-schedule-tab', { hass, zone: 'gym' });
  await settle(el);
  await press(el, 'Edit schedule');
  return el;
}

const root = (el: ComfortBandScheduleTab) => el.shadowRoot!;
const text = (n: Element | null) => n?.textContent?.replace(/\s+/g, ' ').trim();
const notice = (el: ComfortBandScheduleTab) => root(el).querySelector('.profile-notice');
const form = (el: ComfortBandScheduleTab) => root(el).querySelector('transition-edit-dialog');
const question = (el: ComfortBandScheduleTab) => root(el).querySelector('li.row.confirm');
const rows = (el: ComfortBandScheduleTab) =>
  Array.from(root(el).querySelectorAll('li.row')).map((r) => r.getAttribute('data-at'));
const times = (list: Transition[]) => list.map((t) => t.at);

/** Presses the button named `label`, in the row for `at` if given. */
async function press(el: ComfortBandScheduleTab, label: string, at?: string): Promise<void> {
  const within = at ? root(el).querySelector(`li.row[data-at="${at}"]`)! : root(el);
  Array.from(within.querySelectorAll<HTMLButtonElement>('button'))
    .find((b) => text(b) === label)!
    .click();
  await settle(el);
}

/** Asks to delete the change at `at`, and confirms it. */
async function remove(el: ComfortBandScheduleTab, at: string): Promise<void> {
  await press(el, 'Delete', at);
  question(el)!.querySelector<HTMLButtonElement>('button.danger')!.click();
  await settle(el);
}

/** What the form sends: `dialog-save`, `dialog-cancel` or `dialog-delete`. */
async function fromForm(el: ComfortBandScheduleTab, name: string, detail?: unknown) {
  form(el)!.dispatchEvent(new CustomEvent(name, { detail }));
  await settle(el);
}

const NEW: Transition = { at: '09:00', low: 20, high: 23 };

/** Each way to change the schedule, up to its save. */
const CHANGES: Array<[string, (el: ComfortBandScheduleTab) => Promise<void>, string[]]> = [
  ['a delete in the list', (el) => remove(el, '12:00'), ['06:00', '22:00']],
  [
    'a delete in the form',
    async (el) => {
      await press(el, 'Edit', '12:00');
      await fromForm(el, 'dialog-delete', { at: '12:00' });
    },
    ['06:00', '22:00'],
  ],
  [
    'an edit',
    async (el) => {
      await press(el, 'Edit', '12:00');
      await fromForm(el, 'dialog-save', { transition: NEW });
    },
    ['06:00', '09:00', '22:00'],
  ],
  [
    'an added change',
    async (el) => {
      await press(el, '+ Add a change');
      await fromForm(el, 'dialog-save', { transition: NEW });
    },
    ['06:00', '09:00', '12:00', '22:00'],
  ],
];

describe.each(CHANGES)('comfort-band-schedule-tab, %s refused', (_what, change, saved) => {
  it('keeps the schedule, as it was, with why above it', async () => {
    const { hass, calls } = setup();
    const el = await editing(hass);
    await change(el);
    expect(times(calls[0]!.list)).toEqual(saved);
    expect(rows(el)).toEqual(saved);
    expect(notice(el)).toBeNull();

    calls[0]!.refuse();
    await settle(el);
    expect(rows(el)).toEqual(['06:00', '12:00', '22:00']);
    expect(text(notice(el))).toBe(FAILED);
    expect(root(el).querySelector('.error')).toBeNull();
    const chart = root(el).querySelector('comfort-band-schedule-chart')!;
    expect(chart.transitions).toEqual(HOME);
    expect(notice(el)!.compareDocumentPosition(chart)).toBe(Node.DOCUMENT_POSITION_FOLLOWING);
  });

  // On a phone, the list can be a screen below: focus brings the notice into
  // view, and has it read out.
  it('moves focus to the notice', async () => {
    const { hass, calls } = setup();
    const el = await editing(hass);
    await change(el);
    calls[0]!.refuse();
    await settle(el);
    expect(notice(el)).not.toBeNull();
    expect(root(el).activeElement).toBe(notice(el));
  });

  it('can be made again, and the notice goes once it’s started', async () => {
    const { hass, calls } = setup();
    const el = await editing(hass);
    await change(el);
    calls[0]!.refuse();
    await settle(el);
    await change(el);
    expect(notice(el)).toBeNull();
    expect(times(calls[1]!.list)).toEqual(saved);
    calls[1]!.accept();
    await settle(el);
    expect(notice(el)).toBeNull();
    expect(rows(el)).toEqual(saved);
  });
});

describe('comfort-band-schedule-tab after a refused save', () => {
  it('brings the notice into view', async () => {
    const { hass, calls } = setup();
    const el = await editing(hass);
    await remove(el, '12:00');
    const focus = vi.spyOn(HTMLElement.prototype, 'focus');
    onTestFinished(() => focus.mockRestore());
    calls[0]!.refuse();
    await settle(el);
    const how = focus.mock.calls.filter((_, i) => focus.mock.contexts[i] === notice(el));
    // Focus scrolls to it, unless told not to.
    expect(how.map(([options]) => options?.preventScroll ?? false)).toEqual([false]);
  });

  it('keeps an empty schedule empty', async () => {
    const { hass, calls } = setup([]);
    const el = await editing(hass);
    await press(el, '+ Add a change');
    await fromForm(el, 'dialog-save', { transition: NEW });
    expect(rows(el)).toEqual(['09:00']);
    calls[0]!.refuse();
    await settle(el);
    expect(text(notice(el))).toBe(FAILED);
    expect(text(root(el).querySelector('.empty'))).toContain('No changes yet.');
  });

  it.each([
    ['the delete question', 'Delete'],
    ['the form', 'Edit'],
  ])('puts the notice away at %s', async (_what, label) => {
    const { hass, calls } = setup();
    const el = await editing(hass);
    await remove(el, '12:00');
    calls[0]!.refuse();
    await settle(el);
    expect(notice(el)).not.toBeNull();
    await press(el, label, '06:00');
    expect(notice(el)).toBeNull();
    // And not back once that's cancelled.
    if (form(el)) await fromForm(el, 'dialog-cancel');
    else await press(el, 'Cancel');
    expect(form(el) ?? question(el)).toBeNull();
    expect(notice(el)).toBeNull();
  });

  // HA sends the schedule again once a lost connection is back: the reason
  // stays to be read.
  it('keeps the notice when HA sends the schedule again', async () => {
    const { hass, calls, send } = setup();
    const el = await editing(hass);
    await remove(el, '12:00');
    calls[0]!.refuse();
    await settle(el);
    send([NEW]);
    await settle(el);
    expect(rows(el)).toEqual(['09:00']);
    expect(text(notice(el))).toBe(FAILED);
  });
});

describe('comfort-band-schedule-tab, what a refused save goes back to', () => {
  it('is what HA has sent since, in order', async () => {
    const { hass, calls, send } = setup();
    const el = await editing(hass);
    await press(el, 'Edit', '12:00');
    send([NEW, HOME[0]!]);
    await settle(el);
    await fromForm(el, 'dialog-cancel');
    await remove(el, '06:00');
    calls[0]!.refuse();
    await settle(el);
    expect(rows(el)).toEqual(['06:00', '09:00']);
  });

  // The tab can stop following HA (#151): going back to the list from before
  // a save HA accepted would have the next change undo it.
  it('keeps the saves HA accepted without sending the list', async () => {
    const { hass, calls } = setup();
    const el = await editing(hass);
    await remove(el, '12:00');
    await remove(el, '22:00');
    calls[0]!.accept();
    calls[1]!.accept();
    await settle(el);
    await remove(el, '06:00');
    expect(rows(el)).toEqual([]);
    calls[2]!.refuse();
    await settle(el);
    expect(rows(el)).toEqual(['06:00']);
  });

  it('keeps a save HA accepted while the one refused was waiting', async () => {
    const { hass, calls } = setup();
    const el = await editing(hass);
    await remove(el, '12:00');
    await remove(el, '22:00');
    calls[0]!.accept();
    await settle(el);
    calls[1]!.refuse();
    await settle(el);
    expect(rows(el)).toEqual(['06:00', '22:00']);
  });

  it('is nothing once HA has sent that there’s no schedule', async () => {
    const { hass, calls, send } = setup();
    const el = await editing(hass);
    send(null);
    await settle(el);
    await press(el, '+ Add a change');
    await fromForm(el, 'dialog-save', { transition: NEW });
    calls[0]!.refuse();
    await settle(el);
    expect(rows(el)).toEqual([]);
  });

  it('is what HA sent, over a save it answers after', async () => {
    const { hass, calls, send } = setup();
    const el = await editing(hass);
    await remove(el, '12:00');
    send([HOME[0]!, NEW, HOME[2]!]);
    calls[0]!.accept();
    await settle(el);
    await remove(el, '06:00');
    calls[1]!.refuse();
    await settle(el);
    expect(rows(el)).toEqual(['06:00', '09:00', '22:00']);
  });
});

describe('comfort-band-schedule-tab after a refused save, as HA updates', () => {
  it('keeps the notice', async () => {
    const { hass, calls } = setup();
    const el = await editing(hass);
    await remove(el, '12:00');
    calls[0]!.refuse();
    await settle(el);
    el.hass = { ...hass };
    await settle(el);
    expect(text(notice(el))).toBe(FAILED);
  });
});

// On a connection that hangs, then drops, saves wait and then fail together.
describe('comfort-band-schedule-tab with a save still waiting', () => {
  it('goes back to HA’s list when a second change fails too', async () => {
    const { hass, calls } = setup();
    const el = await editing(hass);
    await remove(el, '12:00');
    await remove(el, '22:00');
    expect(times(calls[1]!.list)).toEqual(['06:00']);
    calls[0]!.refuse();
    calls[1]!.refuse();
    await settle(el);
    expect(rows(el)).toEqual(['06:00', '12:00', '22:00']);
    expect(text(notice(el))).toBe(FAILED);
  });

  it('keeps a later change when an earlier one fails', async () => {
    const { hass, calls } = setup();
    const el = await editing(hass);
    await remove(el, '12:00');
    await remove(el, '22:00');
    calls[0]!.refuse();
    await settle(el);
    expect(rows(el)).toEqual(['06:00']);
    expect(text(notice(el))).toBe(FAILED);
    expect(root(el).activeElement).toBe(notice(el));
  });

  it('keeps the notice as HA takes a later change', async () => {
    const { hass, calls, send } = setup();
    const el = await editing(hass);
    await remove(el, '12:00');
    await remove(el, '22:00');
    calls[0]!.refuse();
    await settle(el);
    send(calls[1]!.list);
    await settle(el);
    expect(text(notice(el))).toBe(FAILED);
    calls[1]!.accept();
    await settle(el);
    expect(text(notice(el))).toBe(FAILED);
  });

  it.each<[string, string, unknown]>([
    ['cancelled', 'dialog-cancel', undefined],
    ['saved', 'dialog-save', { transition: NEW }],
    ['deleted from', 'dialog-delete', { at: '06:00' }],
  ])('tells of it once the form is %s', async (_how, name, detail) => {
    const { hass, calls } = setup();
    const el = await editing(hass);
    await remove(el, '12:00');
    await press(el, 'Edit', '06:00');
    const open = form(el);
    calls[0]!.refuse();
    await settle(el);
    expect(form(el)).toBe(open);
    expect(notice(el)).toBeNull();
    await fromForm(el, name, detail);
    expect(text(notice(el))).toBe(FAILED);
    expect(root(el).activeElement).toBe(notice(el));
  });

  // The form says it can't be saved, as its change has gone (#159).
  it('tells of it once a form that couldn’t be saved is cancelled', async () => {
    const { hass, calls, send } = setup();
    const el = await editing(hass);
    await remove(el, '22:00');
    await press(el, 'Edit', '12:00');
    calls[0]!.refuse();
    await settle(el);
    send([HOME[0]!, HOME[2]!]);
    await settle(el);
    await fromForm(el, 'dialog-save', { transition: NEW });
    expect(form(el)).not.toBeNull();
    expect(calls).toHaveLength(1);
    await fromForm(el, 'dialog-cancel');
    expect(text(notice(el))).toBe(FAILED);
    expect(root(el).activeElement).toBe(notice(el));
  });

  it('tells of it at once, and puts away a delete question', async () => {
    const { hass, calls } = setup();
    const el = await editing(hass);
    await remove(el, '12:00');
    await press(el, 'Delete', '22:00');
    calls[0]!.refuse();
    await settle(el);
    expect(question(el)).toBeNull();
    expect(rows(el)).toEqual(['06:00', '12:00', '22:00']);
    expect(text(notice(el))).toBe(FAILED);
    expect(root(el).activeElement).toBe(notice(el));
  });

  it('puts a delete question away with nothing to put back', async () => {
    const { hass, calls } = setup();
    const el = await editing(hass);
    await remove(el, '12:00');
    await remove(el, '22:00');
    await press(el, 'Delete', '06:00');
    calls[0]!.refuse();
    await settle(el);
    expect(rows(el)).toEqual(['06:00']);
    expect(question(el)).toBeNull();
    expect(root(el).activeElement).toBe(notice(el));
  });

  it('keeps a delete question up as the save is accepted', async () => {
    const { hass, calls } = setup();
    const el = await editing(hass);
    await remove(el, '12:00');
    await press(el, 'Delete', '22:00');
    calls[0]!.accept();
    await settle(el);
    expect(question(el)).not.toBeNull();
    expect(notice(el)).toBeNull();
  });

  it('moves focus to the notice, not the row, as a second form closes', async () => {
    const { hass, calls } = setup();
    const el = await editing(hass);
    await press(el, 'Edit', '12:00');
    await fromForm(el, 'dialog-save', { transition: NEW });
    await press(el, 'Edit', '06:00');
    calls[0]!.refuse();
    await settle(el);
    await fromForm(el, 'dialog-cancel');
    expect(text(notice(el))).toBe(FAILED);
    expect(root(el).activeElement).toBe(notice(el));
  });

  it('moves focus to the notice after Done', async () => {
    const { hass, calls } = setup();
    const el = await editing(hass);
    await remove(el, '12:00');
    await press(el, 'Done');
    calls[0]!.refuse();
    await settle(el);
    expect(text(notice(el))).toBe(FAILED);
    expect(root(el).activeElement).toBe(notice(el));
  });

  it('tells of a change added with a delete question up', async () => {
    const { hass, calls } = setup();
    const el = await editing(hass);
    await press(el, 'Delete', '22:00');
    await press(el, '+ Add a change');
    await fromForm(el, 'dialog-save', { transition: NEW });
    calls[0]!.refuse();
    await settle(el);
    expect(rows(el)).toEqual(['06:00', '12:00', '22:00']);
    expect(text(notice(el))).toBe(FAILED);
    expect(root(el).activeElement).toBe(notice(el));
  });
});

/** What has focus, as its row and its words. */
function focused(el: ComfortBandScheduleTab): string {
  const on = root(el).activeElement;
  const row = on?.closest('li.row');
  const at = row?.classList.contains('confirm') ? 'question' : (row?.getAttribute('data-at') ?? '');
  return `${at} ${on?.localName === 'li' ? 'row' : (text(on) ?? 'nothing')}`.trim();
}

// #153: what a save still waiting did to the next change.
describe('comfort-band-schedule-tab, focus after a delete', () => {
  it('goes to Add as the row goes, not once HA answers', async () => {
    const { hass, calls } = setup();
    const el = await editing(hass);
    await remove(el, '12:00');
    expect(focused(el)).toBe('+ Add a change');
    root(el).querySelector<HTMLElement>('li.row[data-at="06:00"]')!.focus();
    calls[0]!.accept();
    await settle(el);
    expect(focused(el)).toBe('06:00 row');
  });

  it('stays on the next question as HA accepts the first', async () => {
    const { hass, calls, send } = setup();
    const el = await editing(hass);
    await remove(el, '12:00');
    await press(el, 'Delete', '22:00');
    expect(focused(el)).toBe('question Cancel');
    send([HOME[0]!, HOME[2]!]);
    calls[0]!.accept();
    await settle(el);
    expect(focused(el)).toBe('question Cancel');
    // Its own answer still goes back to its row.
    await press(el, 'Cancel');
    expect(focused(el)).toBe('22:00 Delete');
  });
});

/** Moves the change at `from` to `to.at`, with `to`'s range. */
async function move(el: ComfortBandScheduleTab, from: string, to: Transition): Promise<void> {
  await press(el, 'Edit', from);
  await fromForm(el, 'dialog-save', { transition: to });
}

/** What can wait for HA, making a change at 09:00 that a form's opened on. */
const UNSAVED: Array<[string, (el: ComfortBandScheduleTab) => Promise<void>, Transition[]]> = [
  ['a move', (el) => move(el, '12:00', NEW), HOME],
  [
    'a move, then new temperatures',
    async (el) => {
      await move(el, '12:00', NEW);
      await move(el, '09:00', { ...NEW, low: 21 });
    },
    HOME,
  ],
  [
    'two moves',
    async (el) => {
      await move(el, '12:00', { ...NEW, at: '10:00' });
      await move(el, '10:00', NEW);
    },
    HOME,
  ],
  [
    'a move, then a delete elsewhere',
    async (el) => {
      await move(el, '12:00', NEW);
      await remove(el, '22:00');
    },
    HOME,
  ],
  [
    'a move onto another change',
    (el) => move(el, '12:00', NEW),
    [HOME[0]!, { at: '09:00', low: 15, high: 30 }, ...HOME.slice(1)],
  ],
  [
    'an added change',
    async (el) => {
      await press(el, '+ Add a change');
      await fromForm(el, 'dialog-save', { transition: NEW });
    },
    HOME,
  ],
];

describe.each(UNSAVED)(
  'comfort-band-schedule-tab, a form open on %s HA then refuses',
  (_what, change, list) => {
    // Saving it could add a second change beside the one put back, or write
    // over another.
    it('closes, with the schedule as it was and why above it', async () => {
      const { hass, calls } = setup(list);
      const el = await editing(hass);
      await change(el);
      await press(el, 'Edit', '09:00');
      expect(form(el)).not.toBeNull();
      const saves = calls.length;
      for (const call of calls) call.refuse();
      await settle(el);
      expect(form(el)).toBeNull();
      expect(rows(el)).toEqual(times(list));
      expect(text(notice(el))).toBe(FAILED);
      expect(root(el).activeElement).toBe(notice(el));
      expect(calls).toHaveLength(saves);
      // The list can still be changed.
      expect(root(el).querySelector('li.row button.danger')).not.toBeNull();
    });

    it('stays open if HA accepts it', async () => {
      const { hass, calls, send } = setup(list);
      const el = await editing(hass);
      await change(el);
      await press(el, 'Edit', '09:00');
      const open = form(el);
      // As HA does: its list, then its answer.
      for (const call of calls) {
        send(call.list.map((t) => ({ ...t })));
        call.accept();
      }
      await settle(el);
      expect(open).not.toBeNull();
      expect(form(el)).toBe(open);
    });
  },
);

describe('comfort-band-schedule-tab, a form open as an earlier save fails', () => {
  it.each<[string, (el: ComfortBandScheduleTab) => Promise<void>]>([
    ['a move', UNSAVED[0]![1]],
    ['a move that keeps its temperatures', (el) => move(el, '12:00', { ...HOME[1]!, at: '09:00' })],
    ['an added change', UNSAVED.at(-1)![1]],
  ])('closes on %s if HA has sent its list since, without it', async (_what, change) => {
    const { hass, calls, send } = setup();
    const el = await editing(hass);
    await change(el);
    await press(el, 'Edit', '09:00');
    send([...HOME]);
    await settle(el);
    expect(form(el)).not.toBeNull();
    calls[0]!.refuse();
    await settle(el);
    expect(form(el)).toBeNull();
    expect(rows(el)).toEqual(['06:00', '12:00', '22:00']);
    expect(text(notice(el))).toBe(FAILED);
  });

  // A later save had it, so the form stayed; HA's list since hasn't.
  it('closes on a move as a delete after it fails, if HA’s list hasn’t it', async () => {
    const { hass, calls, send } = setup();
    const el = await editing(hass);
    await move(el, '12:00', NEW);
    await remove(el, '22:00');
    await press(el, 'Edit', '09:00');
    calls[0]!.refuse();
    await settle(el);
    expect(form(el)).not.toBeNull();
    send([...HOME]);
    calls[1]!.refuse();
    await settle(el);
    expect(form(el)).toBeNull();
    expect(rows(el)).toEqual(['06:00', '12:00', '22:00']);
    expect(text(notice(el))).toBe(FAILED);
  });

  // HA sends the list before it answers the save, and the connection can go
  // in between.
  it('stays if HA has the change it’s on after all', async () => {
    const { hass, calls, send } = setup();
    const el = await editing(hass);
    await move(el, '12:00', NEW);
    await press(el, 'Edit', '09:00');
    send([HOME[0]!, { ...NEW }, HOME[2]!]);
    calls[0]!.refuse();
    await settle(el);
    expect(form(el)).not.toBeNull();
    await fromForm(el, 'dialog-save', { transition: { ...NEW, at: '10:00' } });
    expect(times(calls[1]!.list)).toEqual(['06:00', '10:00', '22:00']);
  });

  it.each<[string, (el: ComfortBandScheduleTab) => Promise<void>]>([
    ['saved again as it was', (el) => move(el, '12:00', { ...HOME[1]! })],
    [
      'moved and moved back',
      async (el) => {
        await move(el, '12:00', NEW);
        await move(el, '09:00', { ...HOME[1]! });
      },
    ],
  ])('stays on a change %s', async (_what, change) => {
    const { hass, calls } = setup();
    const el = await editing(hass);
    await change(el);
    await press(el, 'Edit', '12:00');
    for (const call of calls) call.refuse();
    await settle(el);
    expect(form(el)).not.toBeNull();
    await fromForm(el, 'dialog-save', { transition: NEW });
    expect(times(calls.at(-1)!.list)).toEqual(['06:00', '09:00', '22:00']);
  });

  it('closes on the first change in a schedule', async () => {
    const { hass, calls } = setup([]);
    const el = await editing(hass);
    await press(el, '+ Add a change');
    await fromForm(el, 'dialog-save', { transition: NEW });
    await press(el, 'Edit', '09:00');
    expect(form(el)).not.toBeNull();
    calls[0]!.refuse();
    await settle(el);
    expect(form(el)).toBeNull();
    expect(text(root(el).querySelector('.empty'))).toContain('No changes yet.');
    expect(text(notice(el))).toBe(FAILED);
  });

  it('stays on the only change there is', async () => {
    const { hass, calls } = setup([HOME[1]!]);
    const el = await editing(hass);
    await press(el, '+ Add a change');
    await fromForm(el, 'dialog-save', { transition: NEW });
    await press(el, 'Edit', '12:00');
    const open = form(el);
    calls[0]!.refuse();
    await settle(el);
    expect(open).not.toBeNull();
    expect(form(el)).toBe(open);
    await fromForm(el, 'dialog-cancel');
    expect(rows(el)).toEqual(['12:00']);
  });

  it('stays on the last of three', async () => {
    const { hass, calls } = setup();
    const el = await editing(hass);
    await remove(el, '06:00');
    await press(el, 'Edit', '22:00');
    const open = form(el);
    calls[0]!.refuse();
    await settle(el);
    expect(open).not.toBeNull();
    expect(form(el)).toBe(open);
    await fromForm(el, 'dialog-cancel');
    expect(rows(el)).toEqual(['06:00', '12:00', '22:00']);
  });

  it.each([
    ['higher low', 'low', 0.5],
    ['lower low', 'low', -0.5],
    ['higher high', 'high', 0.5],
    ['lower high', 'high', -0.5],
  ] as const)('closes if HA’s list has a %s for it', async (_what, end, by) => {
    const { hass, calls, send } = setup();
    const el = await editing(hass);
    await move(el, '12:00', NEW);
    await press(el, 'Edit', '09:00');
    send([HOME[0]!, { ...NEW, [end]: NEW[end] + by }, HOME[2]!]);
    calls[0]!.refuse();
    await settle(el);
    expect(form(el)).toBeNull();
  });

  it('stays if a later save still has the change it’s on', async () => {
    const { hass, calls } = setup();
    const el = await editing(hass);
    await move(el, '12:00', NEW);
    await remove(el, '22:00');
    await press(el, 'Edit', '09:00');
    calls[0]!.refuse();
    calls[1]!.accept();
    await settle(el);
    expect(form(el)).not.toBeNull();
    await fromForm(el, 'dialog-save', { transition: { ...NEW, at: '10:00' } });
    expect(times(calls[2]!.list)).toEqual(['06:00', '10:00']);
  });

  it.each([
    ['an edit’s', 'Edit', '06:00'],
    ['an added change’s', '+ Add a change', undefined],
  ])('keeps what’s typed in %s', async (_whose, label, at) => {
    const { hass, calls, send } = setup();
    const el = await editing(hass);
    await move(el, '12:00', NEW);
    await remove(el, '22:00');
    await press(el, label, at);
    const input = form(el)!.shadowRoot!.querySelector<HTMLInputElement>('input[name="at"]')!;
    input.value = '07:30';
    input.dispatchEvent(new Event('input'));
    // With a later save still waiting, then with the list put back.
    for (const call of calls) {
      call.refuse();
      await settle(el);
      expect(form(el)!.shadowRoot!.querySelector('input[name="at"]')).toBe(input);
      expect(input.value).toBe('07:30');
    }
    // And with HA's list, the same changes as new objects.
    send(HOME.map((t) => ({ ...t })));
    await settle(el);
    expect(input.isConnected).toBe(true);
    expect(input.value).toBe('07:30');
  });

  it('stays if it’s on another change, and HA has sent its list since', async () => {
    const { hass, calls, send } = setup();
    const el = await editing(hass);
    await move(el, '12:00', NEW);
    await press(el, 'Edit', '06:00');
    send(HOME.map((t) => ({ ...t })));
    await settle(el);
    calls[0]!.refuse();
    await settle(el);
    expect(form(el)).not.toBeNull();
    await fromForm(el, 'dialog-save', { transition: { ...HOME[0]!, at: '07:00' } });
    expect(times(calls[1]!.list)).toEqual(['07:00', '12:00', '22:00']);
  });

  it('leaves no delete question from before it', async () => {
    const { hass, calls } = setup();
    const el = await editing(hass);
    await remove(el, '12:00');
    await press(el, 'Delete', '22:00');
    await press(el, '+ Add a change');
    calls[0]!.refuse();
    await settle(el);
    await fromForm(el, 'dialog-cancel');
    expect(question(el)).toBeNull();
    expect(rows(el)).toEqual(['06:00', '12:00', '22:00']);
    expect(text(notice(el))).toBe(FAILED);
  });
});

// HA sends a save's list, then acts on it before it answers: another card's
// change can come in between.
describe('comfort-band-schedule-tab, a form open as an earlier save is accepted', () => {
  /** A form open on 12:00, with 22:00's delete sent back but not answered. */
  async function sentBack() {
    const { hass, calls, send } = setup();
    const el = await editing(hass);
    await remove(el, '22:00');
    await press(el, 'Edit', '12:00');
    const open = form(el);
    expect(open).not.toBeNull();
    send(calls[0]!.list);
    await settle(el);
    return { el, call: calls[0]!, send, open };
  }

  it.each<[string, Transition]>([
    ['given its change another range', { ...HOME[1]!, low: 20 }],
    ['moved its change', { ...HOME[1]!, at: '13:00' }],
  ])('stays, with another card having %s', async (_what, theirs) => {
    const { el, call, send, open } = await sentBack();
    send([HOME[0]!, theirs]);
    await settle(el);
    call.accept();
    await settle(el);
    expect(form(el)).toBe(open);
    await fromForm(el, 'dialog-cancel');
    expect(rows(el)).toEqual(['06:00', theirs.at]);
  });

  it('goes on saying that its change isn’t in the schedule (#159)', async () => {
    const { el, call, send, open } = await sentBack();
    send([HOME[0]!]);
    await settle(el);
    await fromForm(el, 'dialog-save', { transition: NEW });
    const why = () => text(open!.shadowRoot!.querySelector('.error'));
    expect(why()).toContain('This change isn’t in the schedule now.');
    call.accept();
    await settle(el);
    expect(form(el)).toBe(open);
    expect(why()).toContain('This change isn’t in the schedule now.');
  });
});

describe('comfort-band-schedule-tab, the notice after a refused save', () => {
  it('stays through Done and Edit schedule', async () => {
    const { hass, calls } = setup();
    const el = await editing(hass);
    await remove(el, '12:00');
    calls[0]!.refuse();
    await settle(el);
    for (const label of ['Done', 'Edit schedule']) {
      await press(el, label);
      expect(text(notice(el))).toBe(FAILED);
    }
  });
});

describe('comfort-band-schedule-tab with a schedule HA won’t load', () => {
  it('shows only why', async () => {
    const { hass } = setup();
    hass.connection.subscribeMessage = vi
      .fn()
      .mockRejectedValue({ code: 'not_found', message: 'Zone gym does not exist' });
    const el = await mount('comfort-band-schedule-tab', { hass, zone: 'gym' });
    await settle(el);
    expect(text(root(el).querySelector('[role="alert"]'))).toBe(
      'Failed to load schedule: Zone gym does not exist',
    );
    expect(notice(el)).toBeNull();
    expect(root(el).querySelector('comfort-band-schedule-chart, button, li.row')).toBeNull();
  });
});
