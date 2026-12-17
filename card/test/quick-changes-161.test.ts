import { afterEach, describe, expect, it, onTestFinished, vi } from 'vitest';
import '../src/tabs/schedule-tab.js';
import { ASK_AGAIN_MS } from '../src/follow.js';
import type { ComfortBandScheduleTab } from '../src/tabs/schedule-tab.js';
import type { ZoneEntities } from '../src/helpers.js';
import type { HassConnection, HomeAssistant, ProfileSchedule, Transition } from '../src/types.js';
import { mount, teardown } from './_fixture.js';

// HA sends its list after each save. With a later save still waiting, that
// list lacks it, and went on screen: the next save was built on it, and undid
// the one waiting (#161).

afterEach(() => teardown());

const HOME: Transition[] = [
  { at: '06:00', low: 19, high: 22 },
  { at: '12:00', low: 18, high: 24 },
  { at: '22:00', low: 17, high: 25 },
];
const OTHER: Transition[] = [{ at: '08:00', low: 20, high: 23 }];
const ELSEWHERE: Transition[] = [{ at: '09:00', low: 21, high: 23 }];

type Listener = (event: { schedule: ProfileSchedule | null }) => void;

const SELECT = 'select.comfort_band_profiles_active_profile';

/** HA with `home` as the active profile, or another. */
const withProfile = (hass: HomeAssistant, state: string): HomeAssistant => ({
  ...hass,
  states: {
    [SELECT]: {
      entity_id: SELECT,
      state,
      attributes: { options: ['home', 'away'], default_profile: 'home' },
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
      device_id: 'pm',
      translation_key: 'active_profile',
      platform: 'comfort_band',
      area_id: null,
      hidden: false,
      entity_category: null,
      name: null,
    },
  },
});

/** HA with HOME for one room and profile, and OTHER for the rest. `saved` has
 *  each list sent to it, and `answers` how to accept or refuse it. It sends a
 *  list, and answers, only as told, but for the first of each. With `follows`
 *  off it sends none after a save, and with `other` off it refuses to send
 *  OTHER, then doesn't answer. While it starts again, it doesn't know what's
 *  asked; once done, it sends each list only as told. */
function setup({ follows = true, other = true } = {}) {
  const saved: Transition[][] = [];
  const answers: { accept: () => void; refuse: () => void }[] = [];
  let listener: Listener;
  let asked = 0;
  const on: Record<string, () => void> = {};
  let starting = false;
  let started = false;
  const start = {
    again: () => {
      on.disconnected!();
      starting = true;
      on.ready!();
    },
    done: () => {
      starting = false;
      started = true;
    },
  };
  const send = (next: Transition[]) => {
    const list = next.map((t) => ({ ...t }));
    listener({ schedule: { baseline: list, current: list } });
  };
  const core: HomeAssistant = {
    states: {},
    devices: {},
    entities: {},
    connection: {
      addEventListener: (event, f) => void (on[event] = f),
      subscribeMessage: (async (
        callback: Listener,
        { zone, profile }: { zone: string; profile: string },
      ) => {
        listener = callback;
        const home = zone === 'gym' && profile === 'home';
        if (!home && !other) {
          if (asked++ > 0) return new Promise(() => {});
          throw { message: 'not now' };
        }
        if (starting) throw { code: 'unknown_command', message: 'Unknown command.' };
        if (!started) void Promise.resolve().then(() => send(home ? HOME : OTHER));
        return () => {};
      }) as unknown as HassConnection['subscribeMessage'],
    },
    callService: vi.fn((_domain: string, _service: string, data?: Record<string, unknown>) => {
      saved.push(data!.transitions as Transition[]);
      return new Promise<void>((accept, refuse) => {
        answers.push({ accept, refuse: () => refuse({ message: 'it said no' }) });
      });
    }) as unknown as HomeAssistant['callService'],
    callWS: vi.fn(),
    locale: { language: 'en-GB', time_format: '24' },
    config: { time_zone: 'UTC' },
  };
  /** HA takes save `n`: its list, then its answer, as the integration does. */
  const take = (n: number) => {
    if (follows) send(saved[n]!);
    answers[n]!.accept();
  };
  return { hass: withProfile(core, 'home'), saved, answers, send, take, start };
}

/** The real one, whatever a test fakes. */
const realTimeout = setTimeout;

async function settle(el: ComfortBandScheduleTab): Promise<void> {
  for (let i = 0; i < 3; i++) {
    await el.updateComplete;
    await new Promise((r) => realTimeout(r, 0));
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
const field = (el: ComfortBandScheduleTab, name: string) =>
  form(el)!.shadowRoot!.querySelector<HTMLInputElement>(`input[name="${name}"]`)!;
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

async function type(el: ComfortBandScheduleTab, name: string, value: string): Promise<void> {
  const input = field(el, name);
  input.value = value;
  input.dispatchEvent(new Event('input'));
  await settle(el);
}

const shownRows = (el: ComfortBandScheduleTab) =>
  Array.from(el.shadowRoot!.querySelectorAll('li.row')).map(text);
const notice = (el: ComfortBandScheduleTab) =>
  text(el.shadowRoot!.querySelector('.profile-notice'));

async function remove(el: ComfortBandScheduleTab, at: string): Promise<void> {
  await press(el, row(el, at), 'Delete');
  await press(el, el.shadowRoot!.querySelector('li.row.confirm')!, 'Delete');
}

async function move(el: ComfortBandScheduleTab, from: string, to: string): Promise<void> {
  await press(el, row(el, from), 'Edit');
  await type(el, 'at', to);
  await inForm(el, 'Save');
}

describe('changes made quickly, one after another (#161)', () => {
  it('keeps each delete, with HA’s list for the first come before the third', async () => {
    const { hass, saved, take } = setup();
    const el = await editing(hass);
    await remove(el, '06:00');
    await remove(el, '22:00');
    take(0);
    await settle(el);
    expect(rows(el)).toEqual(['12:00']);

    await remove(el, '12:00');
    expect(saved.map(times)).toEqual([['12:00', '22:00'], ['12:00'], []]);
    take(1);
    await settle(el);
    expect(rows(el)).toEqual([]);
    take(2);
    await settle(el);
    expect(rows(el)).toEqual([]);
  });

  it('keeps them as a form is saved', async () => {
    const { hass, saved, take } = setup();
    const el = await editing(hass);
    await remove(el, '06:00');
    await remove(el, '22:00');
    await press(el, row(el, '12:00'), 'Edit');
    await type(el, 'at', '11:00');
    take(0);
    await settle(el);
    await inForm(el, 'Save');
    expect(times(saved[2])).toEqual(['11:00']);
  });

  it('keeps them as a change is added', async () => {
    const { hass, saved, take } = setup();
    const el = await editing(hass);
    await remove(el, '06:00');
    await move(el, '22:00', '21:00');
    take(0);
    await settle(el);
    await press(el, el.shadowRoot!, '+ Add a change');
    await type(el, 'at', '15:00');
    await inForm(el, 'Save');
    expect(times(saved[2])).toEqual(['12:00', '15:00', '21:00']);
  });

  it('keeps them as one is deleted from its form', async () => {
    const { hass, saved, take } = setup();
    const el = await editing(hass);
    await remove(el, '06:00');
    await remove(el, '22:00');
    take(0);
    await settle(el);
    await press(el, row(el, '12:00'), 'Edit');
    await inForm(el, 'Delete');
    expect(saved[2]).toEqual([]);
  });

  // At the same time, the second would replace the first.
  it('starts a second one added after the first', async () => {
    const { hass, take } = setup();
    const el = await editing(hass);
    await remove(el, '06:00');
    await press(el, el.shadowRoot!, '+ Add a change');
    expect(field(el, 'at').value).toBe('22:15');
    await type(el, 'low', '16.5');
    await type(el, 'high', '25.5');
    await inForm(el, 'Save');
    take(0);
    await settle(el);
    await press(el, el.shadowRoot!, '+ Add a change');
    expect(['at', 'low', 'high'].map((name) => field(el, name).value)).toEqual([
      '22:30',
      '16.5',
      '25.5',
    ]);
  });

  it('starts one after the last, as the newest save has it', async () => {
    const { hass } = setup();
    const el = await editing(hass);
    await remove(el, '06:00');
    await press(el, row(el, '22:00'), 'Edit');
    await type(el, 'at', '21:00');
    await type(el, 'low', '16.5');
    await type(el, 'high', '25.5');
    await inForm(el, 'Save');
    await press(el, el.shadowRoot!, '+ Add a change');
    expect(['at', 'low', 'high'].map((name) => field(el, name).value)).toEqual([
      '21:15',
      '16.5',
      '25.5',
    ]);
  });

  it('keeps what’s typed in one being added', async () => {
    const { hass, take } = setup();
    const el = await editing(hass);
    await remove(el, '06:00');
    await press(el, el.shadowRoot!, '+ Add a change');
    await type(el, 'at', '15:00');
    await type(el, 'low', '16.5');
    take(0);
    await settle(el);
    expect(field(el, 'at').value).toBe('15:00');
    expect(field(el, 'low').value).toBe('16.5');
  });

  it('keeps one that’s the same as before, over another card’s', async () => {
    const { hass, saved, send } = setup();
    const el = await editing(hass);
    await press(el, row(el, '12:00'), 'Edit');
    await inForm(el, 'Save');
    expect(saved).toEqual([HOME]);
    send(ELSEWHERE);
    await settle(el);
    await remove(el, '06:00');
    expect(times(saved.at(-1))).toEqual(['12:00', '22:00']);
  });

  // The second makes 12:00's range the same as the one before it.
  it('leaves the chart and the rows’ marks as they are', async () => {
    const { hass, take } = setup();
    const el = await editing(hass);
    await remove(el, '22:00');
    await press(el, row(el, '12:00'), 'Edit');
    await type(el, 'low', '19');
    await type(el, 'high', '22');
    await inForm(el, 'Save');
    const shown = shownRows(el);
    expect(shown[1]).toContain('Same as before');
    const chart = el.shadowRoot!.querySelector('comfort-band-schedule-chart')!;
    const drawn = chart.transitions;
    expect(times(drawn)).toEqual(['06:00', '12:00']);
    take(0);
    await settle(el);
    expect(shownRows(el)).toEqual(shown);
    expect(chart.transitions).toEqual(drawn);
  });

  it('leaves a delete question up, with focus on it', async () => {
    const { hass, take } = setup();
    const el = await editing(hass);
    await remove(el, '06:00');
    await move(el, '22:00', '21:00');
    await press(el, row(el, '21:00'), 'Delete');
    const focused = el.shadowRoot!.activeElement;
    expect(focused?.closest('li.row.confirm')).toBeTruthy();
    take(0);
    await settle(el);
    expect(el.shadowRoot!.activeElement).toBe(focused);
    expect(el.shadowRoot!.querySelector('li.row.confirm')).toBeTruthy();
  });

  it('marks the one in force', async () => {
    vi.useFakeTimers({ toFake: ['Date'], now: Date.UTC(2026, 9, 23, 12, 30) });
    onTestFinished(() => void vi.useRealTimers());
    const { hass } = setup();
    const OWN = 'select.gym_schedule_assignment';
    hass.states[OWN] = {
      ...hass.states[SELECT]!,
      entity_id: OWN,
      attributes: { schedule_id: null },
    };
    const el = await editing(hass);
    el.entities = { scheduleAssignment: OWN } as unknown as ZoneEntities;
    await settle(el);
    const chart = el.shadowRoot!.querySelector('comfort-band-schedule-chart')!;
    const marked = () =>
      Array.from(el.shadowRoot!.querySelectorAll('[aria-current]')).map((r) =>
        r.getAttribute('data-at'),
      );
    expect(marked()).toEqual(['12:00']);
    await remove(el, '22:00');
    await remove(el, '06:00');
    expect(marked()).toEqual(['12:00']);
    expect(chart.now).toBe(12 * 60 + 30);
    // With none left, the schedule isn't what's in force.
    await remove(el, '12:00');
    expect(chart.now).toBeNull();
  });

  it('shows HA’s list once it has the last of them', async () => {
    const { hass, send, take } = setup();
    const el = await editing(hass);
    await remove(el, '06:00');
    await remove(el, '22:00');
    take(0);
    take(1);
    await settle(el);
    send(HOME);
    await settle(el);
    expect(rows(el)).toEqual(['06:00', '12:00', '22:00']);
  });
});

// The first and third saves are the same list.
describe('a change made, put back and made again (#161)', () => {
  async function thrice(hass: HomeAssistant): Promise<ComfortBandScheduleTab> {
    const el = await editing(hass);
    await move(el, '12:00', '13:00');
    await move(el, '13:00', '12:00');
    await move(el, '12:00', '13:00');
    return el;
  }
  const PUT_BACK = ['06:00', '12:00', '22:00'];
  const MOVED = ['06:00', '13:00', '22:00'];

  it('stays as HA takes the first two', async () => {
    const { hass, saved, take } = setup();
    const el = await thrice(hass);
    expect(saved.map(times)).toEqual([MOVED, PUT_BACK, MOVED]);
    take(0);
    await settle(el);
    expect(rows(el)).toEqual(MOVED);
    take(1);
    await settle(el);
    expect(rows(el)).toEqual(MOVED);
  });

  it('stays as HA refuses the first', async () => {
    const { hass, answers } = setup();
    const el = await thrice(hass);
    answers[0]!.refuse();
    await settle(el);
    expect(rows(el)).toEqual(MOVED);
  });

  it('is put back as HA refuses the last', async () => {
    const { hass, answers } = setup();
    const el = await thrice(hass);
    answers[2]!.refuse();
    await settle(el);
    expect(rows(el)).toEqual(PUT_BACK);
  });
});

describe('a save refused with another waiting (#161)', () => {
  it('goes back to HA’s list for the one before, if that was accepted', async () => {
    const { hass, answers, take } = setup();
    const el = await editing(hass);
    await remove(el, '06:00');
    await remove(el, '22:00');
    take(0);
    answers[1]!.refuse();
    await settle(el);
    expect(rows(el)).toEqual(['12:00', '22:00']);
    expect(notice(el)).toBe('Failed to save schedule: it said no');
  });

  it('goes back to the one before, if that’s still waiting', async () => {
    const { hass, answers } = setup();
    const el = await editing(hass);
    await remove(el, '06:00');
    await remove(el, '22:00');
    answers[1]!.refuse();
    await settle(el);
    expect(rows(el)).toEqual(['12:00', '22:00']);
    answers[0]!.refuse();
    await settle(el);
    expect(rows(el)).toEqual(['06:00', '12:00', '22:00']);
  });

  it('closes a form open on the change it made', async () => {
    const { hass, answers } = setup();
    const el = await editing(hass);
    await remove(el, '06:00');
    await move(el, '22:00', '21:00');
    await press(el, row(el, '21:00'), 'Edit');
    answers[1]!.refuse();
    await settle(el);
    expect(form(el)).toBeNull();
    expect(rows(el)).toEqual(['12:00', '22:00']);
  });

  it('leaves a later one on screen', async () => {
    const { hass, answers, take } = setup();
    const el = await editing(hass);
    await remove(el, '06:00');
    await remove(el, '22:00');
    answers[0]!.refuse();
    await settle(el);
    expect(rows(el)).toEqual(['12:00']);
    take(1);
    await settle(el);
    expect(rows(el)).toEqual(['12:00']);
  });
});

describe('another card’s change, with a save waiting (#161)', () => {
  // HA acts on a list before it answers, which can take seconds.
  it('shows as soon as HA has sent the save back, answered or not', async () => {
    const { hass, saved, send } = setup();
    const el = await editing(hass);
    await remove(el, '06:00');
    await remove(el, '22:00');
    send(saved[1]!);
    send(ELSEWHERE);
    await settle(el);
    expect(rows(el)).toEqual(['09:00']);
    await move(el, '09:00', '10:00');
    expect(times(saved[2])).toEqual(['10:00']);
  });

  it('shows so for a schedule deleted whole', async () => {
    const { hass, saved, send } = setup();
    const el = await editing(hass);
    for (const { at } of HOME) await remove(el, at);
    expect(saved[2]).toEqual([]);
    send([]);
    send(ELSEWHERE);
    await settle(el);
    expect(rows(el)).toEqual(['09:00']);
  });

  it('shows once the last of two is refused, the first sent back', async () => {
    const { hass, answers, saved, send } = setup();
    const el = await editing(hass);
    await remove(el, '06:00');
    await remove(el, '22:00');
    send(saved[0]!);
    send(ELSEWHERE);
    await settle(el);
    expect(rows(el)).toEqual(['12:00']);
    answers[1]!.refuse();
    await settle(el);
    expect(rows(el)).toEqual(['09:00']);
  });

  it('shows so with the first answered too, and one temperature apart from it', async () => {
    const { hass, answers, saved, send } = setup();
    const el = await editing(hass);
    await remove(el, '06:00');
    await remove(el, '22:00');
    send(saved[0]!);
    const theirs = [{ ...HOME[1]!, low: 18.5 }, HOME[2]!];
    send(theirs);
    answers[0]!.accept();
    await settle(el);
    expect(rows(el)).toEqual(['12:00']);
    answers[1]!.refuse();
    await settle(el);
    const chart = el.shadowRoot!.querySelector('comfort-band-schedule-chart')!;
    expect(chart.transitions).toEqual(theirs);
  });

  it('shows once the save is refused', async () => {
    const { hass, answers, send } = setup();
    const el = await editing(hass);
    await remove(el, '06:00');
    send(ELSEWHERE);
    await settle(el);
    expect(rows(el)).toEqual(['12:00', '22:00']);
    answers[0]!.refuse();
    await settle(el);
    expect(rows(el)).toEqual(['09:00']);
  });
});

// Not taken for the save, so it's the answer that puts it on screen.
describe('a list from HA not quite the one waiting (#161)', () => {
  it.each<[string, Transition[]]>([
    ['time', [{ ...HOME[1]!, at: '12:15' }, HOME[2]!]],
    ['lowest', [{ ...HOME[1]!, low: 18.5 }, HOME[2]!]],
    ['highest', [HOME[1]!, { ...HOME[2]!, high: 24.5 }]],
    ['change after it', [...HOME.slice(1), { at: '23:00', low: 16, high: 26 }]],
  ])('shows once the save is accepted: another %s', async (_what, list) => {
    const { hass, answers, saved, send } = setup();
    const el = await editing(hass);
    await remove(el, '06:00');
    const shown = shownRows(el);
    send(list);
    await settle(el);
    expect(shownRows(el)).toEqual(shown);
    answers[0]!.accept();
    await settle(el);
    await remove(el, rows(el)[0]!);
    expect(saved[1]).toEqual(list.slice(1));
  });
});

// Behind a form, the tab asks for its list again as HA starts. The form is
// saved with that list on its way.
it('a change saved before HA sends the list it had refused shows with it (#161)', async () => {
  vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout'] });
  onTestFinished(() => void vi.useRealTimers());
  const { hass, send, start } = setup();
  const el = await editing(hass);
  await press(el, row(el, '12:00'), 'Edit');
  await type(el, 'at', '11:00');
  start.again();
  await settle(el);
  start.done();
  await vi.advanceTimersByTimeAsync(ASK_AGAIN_MS);
  await inForm(el, 'Save');
  const error = () => text(el.shadowRoot!.querySelector('.error'));
  expect(error()).toBe('Failed to load schedule: Unknown command.');
  send(HOME);
  await settle(el);
  expect(error()).toBeUndefined();
  expect(rows(el)).toEqual(['06:00', '11:00', '22:00']);
});

describe('with HA not sending its list (#161)', () => {
  it('keeps the notice as it accepts a later change', async () => {
    const { hass, answers } = setup({ follows: false });
    const el = await editing(hass);
    const notice = () => text(el.shadowRoot!.querySelector('.profile-notice'));
    await remove(el, '06:00');
    await remove(el, '22:00');
    answers[0]!.refuse();
    await settle(el);
    expect(notice()).toBe('Failed to save schedule: it said no');
    answers[1]!.accept();
    await settle(el);
    expect(notice()).toBe('Failed to save schedule: it said no');
  });

  it('goes by its answers', async () => {
    const { hass, answers, saved, take } = setup({ follows: false });
    const el = await editing(hass);
    await remove(el, '06:00');
    await remove(el, '22:00');
    take(0);
    await settle(el);
    expect(rows(el)).toEqual(['12:00']);
    await remove(el, '12:00');
    expect(saved[2]).toEqual([]);
    take(1);
    answers[2]!.refuse();
    await settle(el);
    expect(rows(el)).toEqual(['12:00']);
  });

  it('keeps a later save’s list as an earlier one is answered after it', async () => {
    const { hass, answers, take } = setup({ follows: false });
    const el = await editing(hass);
    await remove(el, '06:00');
    await remove(el, '22:00');
    take(1);
    answers[0]!.accept();
    await settle(el);
    expect(rows(el)).toEqual(['12:00']);
    await remove(el, '12:00');
    answers[2]!.refuse();
    await settle(el);
    expect(rows(el)).toEqual(['12:00']);
  });
});

describe.each<[string, (el: ComfortBandScheduleTab) => void]>([
  ['room', (el) => (el.zone = 'study')],
  ['profile', (el) => (el.hass = withProfile(el.hass!, 'away'))],
])('a save waiting as the tab goes to another %s (#161)', (_what, go) => {
  it.each(['accept', 'refuse'] as const)('leaves its list alone: %s', async (answer) => {
    const { hass, answers, saved } = setup();
    const el = await editing(hass);
    await remove(el, '06:00');
    go(el);
    await settle(el);
    expect(rows(el)).toEqual(['08:00']);
    answers[0]![answer]();
    await settle(el);
    expect(rows(el)).toEqual(['08:00']);
    await move(el, '08:00', '09:00');
    expect(times(saved[1])).toEqual(['09:00']);
    answers[1]!.refuse();
    await settle(el);
    expect(rows(el)).toEqual(['08:00']);
  });

  // Off the page and back, the tab shows the list it has until HA sends it.
  it('doesn’t bring the old list back, with the new one not to be had', async () => {
    const { hass, answers } = setup({ other: false });
    const el = await editing(hass);
    await remove(el, '06:00');
    go(el);
    await settle(el);
    answers[0]!.refuse();
    await settle(el);
    expect(rows(el)).toEqual([]);
    const page = el.parentElement!;
    el.remove();
    page.append(el);
    await settle(el);
    expect(rows(el)).toEqual([]);
    expect(text(el.shadowRoot!.querySelector('.loading'))).toBe('Loading schedule…');
  });
});
