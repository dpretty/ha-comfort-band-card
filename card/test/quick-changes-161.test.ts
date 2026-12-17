import { afterEach, describe, expect, it, vi } from 'vitest';
import '../src/tabs/schedule-tab.js';
import type { ComfortBandScheduleTab } from '../src/tabs/schedule-tab.js';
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
const STUDY: Transition[] = [{ at: '08:00', low: 20, high: 23 }];

type Listener = (event: { schedule: ProfileSchedule | null }) => void;

/** HA with two rooms' schedules. `saved` has each list sent to it, and
 *  `answers` how to accept or refuse it. It sends a list, and answers, only
 *  as told, but for the first of each room's. With `follows` off it sends
 *  none after a save, and with `study` off it refuses to send that room's,
 *  then doesn't answer. */
function setup({ follows = true, study = true } = {}) {
  const saved: Transition[][] = [];
  const answers: { accept: () => void; refuse: () => void }[] = [];
  let listener: Listener;
  let asked = 0;
  const send = (next: Transition[]) => {
    const list = next.map((t) => ({ ...t }));
    listener({ schedule: { baseline: list, current: list } });
  };
  const hass: HomeAssistant = {
    states: {},
    devices: {},
    entities: {},
    connection: {
      subscribeMessage: (async (callback: Listener, { zone }: { zone: string }) => {
        listener = callback;
        if (zone === 'study' && !study) {
          if (asked++ > 0) return new Promise(() => {});
          throw { message: 'not now' };
        }
        void Promise.resolve().then(() => send(zone === 'study' ? STUDY : HOME));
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
  return { hass, saved, answers, send, take };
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
  const ELSEWHERE = [{ at: '09:00', low: 21, high: 23 }];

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

  // Not quite the list sent: another card's, or HA's own version of it.
  it.each<[string, Transition[]]>([
    ['a time', [{ ...HOME[1]!, at: '12:15' }, HOME[2]!]],
    ['a lowest', [{ ...HOME[1]!, low: 18.5 }, HOME[2]!]],
    ['a highest', [HOME[1]!, { ...HOME[2]!, high: 24.5 }]],
    ['a change more', [...HOME.slice(1), { at: '23:00', low: 16, high: 26 }]],
  ])('shows once the save is accepted: %s', async (_what, list) => {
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

describe('with HA not sending its list (#161)', () => {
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
  });
});

describe('a save waiting as the tab goes to another room (#161)', () => {
  it.each(['accept', 'refuse'] as const)('leaves that room’s list alone: %s', async (answer) => {
    const { hass, answers, saved } = setup();
    const el = await editing(hass);
    await remove(el, '06:00');
    el.zone = 'study';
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
  it('doesn’t bring the old room’s list back, with the new one not to be had', async () => {
    const { hass, answers } = setup({ study: false });
    const el = await editing(hass);
    await remove(el, '06:00');
    el.zone = 'study';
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
