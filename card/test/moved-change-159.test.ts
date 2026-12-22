import { afterEach, describe, expect, it, vi } from 'vitest';
import '../src/tabs/schedule-tab.js';
import type { ComfortBandScheduleTab } from '../src/tabs/schedule-tab.js';
import type { HassConnection, HomeAssistant, ProfileSchedule, Transition } from '../src/types.js';
import { mount, teardown } from './_fixture.js';

// With a form open on a change, another card can move or delete that change.
// Saving the form then added a second one (#159).

afterEach(() => teardown());

const HOME: Transition[] = [
  { at: '06:00', low: 19, high: 22 },
  { at: '12:00', low: 18, high: 24 },
  { at: '22:00', low: 17, high: 25 },
];
const GONE =
  'This change isn’t in the schedule now. It may have been moved or deleted somewhere else. Cancel to see the schedule.';

type Listener = (event: { schedule: ProfileSchedule | null }) => void;

/** HA with one room's schedule. `saved` has each list sent to it; it answers
 *  none, and sends a list only as told. */
function setup() {
  const saved: Transition[][] = [];
  let listener: Listener;
  const send = (next: Transition[] | null) => {
    const list = next?.map((t) => ({ ...t }));
    listener({ schedule: list ? { baseline: list, current: list } : null });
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
    callService: vi.fn((_domain: string, _service: string, data?: Record<string, unknown>) => {
      saved.push(data!.transitions as Transition[]);
      return new Promise<void>(() => {});
    }) as unknown as HomeAssistant['callService'],
    callWS: vi.fn(),
    locale: { language: 'en-GB', time_format: '24' },
    config: { time_zone: 'UTC' },
  };
  return { hass, saved, send };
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
const error = (el: ComfortBandScheduleTab) => form(el)!.shadowRoot!.querySelector('.error');
const field = (el: ComfortBandScheduleTab, name: string) =>
  form(el)!.shadowRoot!.querySelector<HTMLInputElement>(`input[name="${name}"]`)!;
const row = (el: ComfortBandScheduleTab, at: string) =>
  el.shadowRoot!.querySelector(`li.row[data-at="${at}"]`)!;
const button = (within: ParentNode, label: string) =>
  Array.from(within.querySelectorAll<HTMLButtonElement>('button')).find((b) => text(b) === label)!;
const rows = (el: ComfortBandScheduleTab) =>
  Array.from(el.shadowRoot!.querySelectorAll('li.row')).map((r) => r.getAttribute('data-at'));
const times = (list: Transition[] | undefined) => list?.map((t) => t.at);

async function press(el: ComfortBandScheduleTab, within: ParentNode, label: string) {
  button(within, label).click();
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

const MOVED = [HOME[0]!, { ...HOME[1]!, at: '13:00' }, HOME[2]!];
const DELETED = [HOME[0]!, HOME[2]!];

describe('a form on a change that another card has moved or deleted (#159)', () => {
  describe.each<[string, Transition[] | null, string[]]>([
    ['moved', MOVED, ['06:00', '13:00', '22:00']],
    ['deleted', DELETED, ['06:00', '22:00']],
    ['deleted with the whole schedule', null, []],
  ])('%s', (_what, list, left) => {
    it.each(['Save', 'Delete'])('writes nothing on %s, and says why', async (label) => {
      const { hass, saved, send } = setup();
      const el = await editing(hass);
      await press(el, row(el, '12:00'), 'Edit');
      await type(el, 'at', '11:00');
      await type(el, 'low', '19.5');
      await type(el, 'high', '25.5');
      send(list);
      await settle(el);
      expect(error(el)).toBeNull();

      const pressed = button(form(el)!.shadowRoot!, label);
      pressed.focus();
      await inForm(el, label);
      expect(saved).toEqual([]);
      expect(text(error(el))).toBe(GONE);
      expect(error(el)!.getAttribute('role')).toBe('alert');
      expect(form(el)!.shadowRoot!.activeElement).toBe(pressed);
      // What was typed is kept, to make again.
      expect(field(el, 'at').value).toBe('11:00');
      expect(field(el, 'low').value).toBe('19.5');
      expect(field(el, 'high').value).toBe('25.5');

      await inForm(el, 'Cancel');
      expect(form(el)).toBeNull();
      expect(rows(el)).toEqual(left);
      expect(el.shadowRoot!.querySelector('.profile-notice')).toBeNull();
      expect(saved).toEqual([]);
    });
  });

  it.each<[string, string, string]>([
    ['only a temperature', 'low', '19.5'],
    ['the time it was moved to', 'at', '13:00'],
  ])('writes nothing with %s typed, however often it’s saved', async (_what, name, value) => {
    const { hass, saved, send } = setup();
    const el = await editing(hass);
    await press(el, row(el, '12:00'), 'Edit');
    await type(el, name, value);
    send(MOVED);
    await settle(el);
    for (let i = 0; i < 3; i++) {
      await inForm(el, 'Save');
      expect(saved).toEqual([]);
      expect(text(error(el))).toBe(GONE);
    }
  });

  it('leaves focus on Add once it’s cancelled, its row gone', async () => {
    const { hass, send } = setup();
    const el = await editing(hass);
    await press(el, row(el, '12:00'), 'Edit');
    send(MOVED);
    await settle(el);
    await inForm(el, 'Save');
    await inForm(el, 'Cancel');
    expect(text(el.shadowRoot!.activeElement)).toBe('+ Add a change');
  });

  describe('once it’s back', () => {
    async function back() {
      const ha = setup();
      const el = await editing(ha.hass);
      await press(el, row(el, '12:00'), 'Edit');
      await type(el, 'at', '11:00');
      ha.send(MOVED);
      await settle(el);
      await inForm(el, 'Save');
      ha.send(HOME);
      await settle(el);
      expect(text(error(el))).toBe(GONE);
      return { el, saved: ha.saved };
    }

    it('can be deleted', async () => {
      const { el, saved } = await back();
      await inForm(el, 'Delete');
      expect(form(el)).toBeNull();
      expect(saved).toEqual([DELETED]);
    });

    it('can be saved', async () => {
      const { el, saved } = await back();
      await inForm(el, 'Save');
      expect(form(el)).toBeNull();
      expect(saved).toEqual([[HOME[0], { ...HOME[1], at: '11:00' }, HOME[2]]]);
    });

    it('takes focus back on Cancel', async () => {
      const { el } = await back();
      await inForm(el, 'Cancel');
      expect(el.shadowRoot!.activeElement).toBe(button(row(el, '12:00'), 'Edit'));
    });
  });

  it('deletes a change that another card has given another range', async () => {
    const { hass, saved, send } = setup();
    const el = await editing(hass);
    await press(el, row(el, '12:00'), 'Edit');
    send([HOME[0]!, { at: '12:00', low: 20, high: 21 }, HOME[2]!]);
    await settle(el);
    await inForm(el, 'Delete');
    expect(form(el)).toBeNull();
    expect(saved).toEqual([[HOME[0], HOME[2]]]);
  });

  // Its time is the same, so there's one to replace.
  it('saves over a change that another card has given another range', async () => {
    const { hass, saved, send } = setup();
    const el = await editing(hass);
    await press(el, row(el, '12:00'), 'Edit');
    await type(el, 'at', '11:00');
    send([HOME[0]!, { at: '12:00', low: 20, high: 21 }, HOME[2]!]);
    await settle(el);
    await inForm(el, 'Save');
    expect(saved).toEqual([[HOME[0], { at: '11:00', low: 18, high: 24 }, HOME[2]]]);
  });

  it('saves one on another change', async () => {
    const { hass, saved, send } = setup();
    const el = await editing(hass);
    await press(el, row(el, '22:00'), 'Edit');
    await type(el, 'at', '21:00');
    send(MOVED);
    await settle(el);
    await inForm(el, 'Save');
    expect(times(saved[0])).toEqual(['06:00', '13:00', '21:00']);
  });

  it('adds a change, whatever has gone', async () => {
    const { hass, saved, send } = setup();
    const el = await editing(hass);
    await press(el, el.shadowRoot!, '+ Add a change');
    await type(el, 'at', '11:00');
    send(null);
    await settle(el);
    await inForm(el, 'Save');
    expect(times(saved[0])).toEqual(['11:00']);
  });
});

describe('a form on a change still being saved (#159)', () => {
  // HA's list for the delete comes first, without the move made after it.
  it('stays, and saves over it', async () => {
    const { hass, saved, send } = setup();
    const el = await editing(hass);
    await press(el, row(el, '22:00'), 'Delete');
    await press(el, el.shadowRoot!.querySelector('li.row.confirm')!, 'Delete');
    await press(el, row(el, '12:00'), 'Edit');
    await type(el, 'at', '09:00');
    await inForm(el, 'Save');
    expect(saved.map(times)).toEqual([
      ['06:00', '12:00'],
      ['06:00', '09:00'],
    ]);

    await press(el, row(el, '09:00'), 'Edit');
    await type(el, 'at', '10:00');
    send(saved[0]!);
    await settle(el);
    expect(field(el, 'at').value).toBe('10:00');
    await inForm(el, 'Save');
    expect(form(el)).toBeNull();
    expect(times(saved[2])).toEqual(['06:00', '10:00']);
  });
});
