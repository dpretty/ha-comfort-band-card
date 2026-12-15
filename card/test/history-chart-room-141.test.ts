import { afterEach, describe, it, expect, vi } from 'vitest';
import '../src/history-chart.js';
import type { ComfortBandHistoryChart } from '../src/history-chart.js';
import type { HomeAssistant, HassConnection } from '../src/types.js';
import { captureSubscription, mount, pinNow, teardown } from './_fixture.js';
import { plots } from './_uplot.js';

// Another room picked with History open (#141). The chart's host
// collapses under the loading message, and a plot left in it still shows
// below the message: the room before's chart under the new room's name.
// A range picked in the same room keeps its chart while it loads (#34).

vi.mock('uplot', async () => ({ default: (await import('./_uplot.js')).StandIn }));

afterEach(() => {
  teardown();
  plots.length = 0;
});

type Entities = {
  roomEntity: string;
  lowEntity: string;
  highEntity: string;
  actionEntity: string;
  apparentEntity: string;
  humidityEntity: string;
};
const entities = (room: string): Entities => ({
  roomEntity: `sensor.${room}_room_temperature`,
  lowEntity: `sensor.${room}_effective_low`,
  highEntity: `sensor.${room}_effective_high`,
  actionEntity: `sensor.${room}_current_action`,
  apparentEntity: `sensor.${room}_apparent_temperature`,
  humidityEntity: `sensor.${room}_humidity`,
});
// Two rooms with the same lines: feels like and humidity in each.
const GYM = entities('gym');
const STUDY = entities('study');

function makeHass(connection: HassConnection): HomeAssistant {
  return {
    states: {},
    devices: {},
    entities: {},
    connection,
    callService: vi.fn(),
    callWS: vi.fn(),
    locale: { language: 'en-GB', time_format: '24' },
  };
}

/** A room's history, its last room reading `room`. A line it doesn't have
 *  (its entity '') has none. */
function history(e: Entities, now: number, room: string) {
  const states = {
    [e.roomEntity]: [
      { s: '20.0', lu: now - 7200 },
      { s: room, lu: now - 60 },
    ],
    [e.lowEntity]: [{ s: '19.5', lu: now - 7200 }],
    [e.highEntity]: [{ s: '22.5', lu: now - 7200 }],
    [e.apparentEntity]: [{ s: '21.9', lu: now - 7200 }],
    [e.humidityEntity]: [{ s: '45', lu: now - 7200 }],
    [e.actionEntity]: [{ s: 'heating', lu: now - 7200 }],
  };
  return { states: Object.fromEntries(Object.entries(states).filter(([id]) => id)) };
}

/** The gym's chart, with its history drawn. */
async function drawn(gym = GYM) {
  const sub = captureSubscription();
  const el = await mount('comfort-band-history-chart', {
    hass: makeHass(sub.connection),
    ...gym,
  } as Partial<ComfortBandHistoryChart>);
  await new Promise((r) => setTimeout(r, 0));
  const now = pinNow();
  sub.emit(history(gym, now, '21.3'));
  await el.updateComplete;
  expect(plots).toHaveLength(1);
  return { el, sub, now };
}

const root = (el: ComfortBandHistoryChart) => el.shadowRoot!;
const host = (el: ComfortBandHistoryChart) => root(el).querySelector('.chart-host')!;
const words = (n: Element | null | undefined) => n?.textContent!.replace(/\s+/g, ' ').trim();
const readout = (el: ComfortBandHistoryChart) => words(root(el).querySelector('.readout'));
const status = (el: ComfortBandHistoryChart) => words(root(el).querySelector('.status'));

/** Gives the chart other entities, and waits for their subscription. */
async function moveTo(
  el: ComfortBandHistoryChart,
  props: Partial<Entities> & { hass?: HomeAssistant },
) {
  Object.assign(el, props);
  await el.updateComplete;
  await new Promise((r) => setTimeout(r, 0));
  await el.updateComplete;
}

async function pickWeek(el: ComfortBandHistoryChart) {
  root(el).querySelector<HTMLButtonElement>('.ranges button[aria-label="7 days"]')!.click();
  await el.updateComplete;
  await new Promise((r) => setTimeout(r, 0));
  await el.updateComplete;
}

/** The loading message, and nothing of the chart drawn before it. */
function onlyLoading(el: ComfortBandHistoryChart, range: string) {
  expect(status(el)).toBe(`Loading ${range} of history…`);
  expect(plots).toHaveLength(1);
  expect(plots[0]!.destroy).toHaveBeenCalledTimes(1);
  expect(host(el).children).toHaveLength(0);
  expect(host(el).classList.contains('idle')).toBe(true);
  expect(readout(el)).toBe('');
  expect(root(el).querySelector('.legend')).toBeNull();
}

describe('comfort-band-history-chart: another room, or other lines (#141)', () => {
  it('shows nothing of the room before’s chart while the new room’s history loads', async () => {
    const { el } = await drawn();
    await moveTo(el, STUDY);
    onlyLoading(el, '24 hours');
  });

  it.each(Object.keys(GYM) as Array<keyof Entities>)(
    'does the same when the %s alone changes',
    async (key) => {
      const { el } = await drawn();
      await moveTo(el, { [key]: STUDY[key] });
      onlyLoading(el, '24 hours');
    },
  );

  it.each(Object.keys(GYM) as Array<keyof Entities>)(
    'shows the loading message when the %s alone changes while a range loads',
    async (key) => {
      const { el } = await drawn();
      await pickWeek(el);
      expect(readout(el)).toBe('Loading 7 days of history…');
      await moveTo(el, { [key]: STUDY[key] });
      onlyLoading(el, '7 days');
    },
  );

  // The same room, its humidity or feels-like sensor set up or removed. A
  // plot kept would be given data for other lines than it has.
  describe.each([
    { key: 'apparentEntity', label: 'Apparent' },
    { key: 'humidityEntity', label: 'Humidity' },
  ] as const)('with the $key alone', ({ key, label }) => {
    it.each([
      { change: 'set up', range: '24 hours' },
      { change: 'set up', range: '7 days' },
      { change: 'removed', range: '24 hours' },
      { change: 'removed', range: '7 days' },
    ])('$change, with $range picked, draws the lines it then has', async (c) => {
      const without = { ...GYM, [key]: '' };
      const [before, after] = c.change === 'set up' ? [without, GYM] : [GYM, without];
      const { el, sub, now } = await drawn(before);
      if (c.range === '7 days') await pickWeek(el);
      await moveTo(el, { [key]: after[key] });
      onlyLoading(el, c.range);
      expect(sub.subscriptions.at(-1)!.message.entity_ids).toEqual(
        Object.values(after).filter(Boolean),
      );
      sub.emit(history(after, now, '21.5'));
      await el.updateComplete;
      expect(plots).toHaveLength(2);
      const { opts, data } = plots[1]!;
      expect(opts.series.some((s) => s.label === label)).toBe(c.change === 'set up');
      expect((data as unknown[]).length).toBe(opts.series.length);
      expect([...host(el).children]).toEqual([plots[1]!.root]);
    });
  });

  it('shows the loading message before HA answers the new room’s request', async () => {
    const { el, sub } = await drawn();
    sub.subscribeMessage.mockImplementationOnce(() => new Promise(() => {}));
    await moveTo(el, STUDY);
    onlyLoading(el, '24 hours');
  });

  it('draws the new room’s history in a plot of its own', async () => {
    const { el, sub, now } = await drawn();
    await moveTo(el, STUDY);
    sub.emit(history(STUDY, now, '18.4'));
    await el.updateComplete;
    expect(plots).toHaveLength(2);
    expect([...host(el).children]).toEqual([plots[1]!.root]);
    expect(status(el)).toBeUndefined();
    expect(readout(el)).toMatch(/^Now · Room 18.4°/);
  });

  it('makes no plot while the new room’s history loads', async () => {
    const { el, sub, now } = await drawn();
    const gyms = sub.subscriptions[0]!;
    await moveTo(el, STUDY);
    // A new hass, as with a theme change (#100), and a late event from
    // the gym's subscription.
    el.hass = { ...el.hass! };
    await el.updateComplete;
    gyms.callback(history(GYM, now, '21.4'));
    await el.updateComplete;
    onlyLoading(el, '24 hours');
  });

  it('keeps a line hidden in the legend hidden in the new room’s plot', async () => {
    const { el, sub, now } = await drawn();
    Array.from(root(el).querySelectorAll<HTMLElement>('.legend .toggle'))
      .find((t) => t.textContent!.includes('Humidity'))!
      .click();
    await el.updateComplete;
    await moveTo(el, STUDY);
    sub.emit(history(STUDY, now, '18.4'));
    await el.updateComplete;
    const shown = Object.fromEntries(plots[1]!.opts.series.slice(1).map((s) => [s.label, s.show]));
    expect(shown).toEqual({
      Room: true,
      'Low band': true,
      'High band': true,
      Apparent: true,
      Humidity: false,
    });
  });

  it('shows nothing of the room before’s chart for another room picked while a range loads', async () => {
    const { el } = await drawn();
    await pickWeek(el);
    expect(readout(el)).toBe('Loading 7 days of history…');
    // With a new hass in the same update.
    await moveTo(el, { ...STUDY, hass: { ...el.hass! } });
    onlyLoading(el, '7 days');
  });

  // A range pick and another room in the same update: another room's.
  it('shows nothing of the room before’s chart for another room and a range picked together', async () => {
    const { el } = await drawn();
    root(el).querySelector<HTMLButtonElement>('.ranges button[aria-label="7 days"]')!.click();
    await moveTo(el, STUDY);
    onlyLoading(el, '7 days');
  });

  // As #34 chose: the chart stays, and the readout says it's loading.
  it('keeps the chart while another range loads in the same room', async () => {
    const { el, sub, now } = await drawn();
    await pickWeek(el);
    expect(readout(el)).toBe('Loading 7 days of history…');
    expect(status(el)).toBeUndefined();
    expect(plots[0]!.destroy).not.toHaveBeenCalled();
    expect([...host(el).children]).toEqual([plots[0]!.root]);
    sub.emit(history(GYM, now, '21.5'));
    await el.updateComplete;
    expect(plots).toHaveLength(1);
    expect(plots[0]!.setData).toHaveBeenCalledTimes(1);
    expect(readout(el)).toMatch(/^Now · Room 21.5°/);
  });
});
