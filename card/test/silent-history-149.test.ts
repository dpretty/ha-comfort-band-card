import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import '../src/history-chart.js';
import { OVERDUE_MS, type ComfortBandHistoryChart } from '../src/history-chart.js';
import { ASK_AGAIN_MS } from '../src/follow.js';
import type { HassConnection, HomeAssistant } from '../src/types.js';
import { captureSubscription, mount, teardown } from './_fixture.js';
import { plots } from './_uplot.js';

// HA can accept the request for history and then fail: its library tells the
// card nothing, and the chart said "Loading…" for ever. Where HA had no
// history to send, which HA does say, it did until something changed (#149).

vi.mock('uplot', async () => ({ default: (await import('./_uplot.js')).StandIn }));

beforeEach(() => {
  vi.useFakeTimers();
});
afterEach(() => {
  teardown();
  vi.useRealTimers();
  plots.length = 0;
});

const ROOM = 'sensor.gym_room_temperature';
const NONE = 'No history available yet — check back after the first hour of data.';
const loading = (range: string) => `Loading ${range} of history…`;
const silent = (range: string) => `Home Assistant hasn’t sent ${range} of history yet.`;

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

const history = () => {
  const now = Date.now() / 1000;
  return {
    states: {
      [ROOM]: [
        { s: '20.0', lu: now - 7200 },
        { s: '21.3', lu: now - 60 },
      ],
    },
  };
};

async function asked(connection?: HassConnection) {
  const sub = captureSubscription();
  const el = await mount('comfort-band-history-chart', {
    hass: makeHass(connection ?? sub.connection),
    roomEntity: ROOM,
  } as Partial<ComfortBandHistoryChart>);
  await after(el, 0);
  return { el, sub };
}

/** `ms` later. */
async function after(el: ComfortBandHistoryChart, ms: number): Promise<void> {
  await vi.advanceTimersByTimeAsync(ms);
  await el.updateComplete;
}

async function pick(el: ComfortBandHistoryChart, range: string): Promise<void> {
  el.shadowRoot!.querySelector<HTMLElement>(`.ranges [aria-label="${range}"]`)!.click();
  await after(el, 0);
}

const all = (el: ComfortBandHistoryChart, selector: string) =>
  [...el.shadowRoot!.querySelectorAll(selector)].map((n) =>
    n.textContent!.replace(/\s+/g, ' ').trim(),
  );
const status = (el: ComfortBandHistoryChart) => all(el, '.status');
const readout = (el: ComfortBandHistoryChart) => all(el, '.readout')[0];

describe('HA sends no history (#149)', () => {
  it('waits 15 seconds, as the README says', () => {
    expect(OVERDUE_MS).toBe(15_000);
  });

  it('says so after a while, and not before', async () => {
    const { el } = await asked();
    await after(el, OVERDUE_MS - 1);
    expect(status(el)).toEqual([loading('24 hours')]);
    await after(el, 1);
    expect(status(el)).toEqual([silent('24 hours')]);
  });

  it('shows history that comes late', async () => {
    const { el, sub } = await asked();
    await after(el, OVERDUE_MS * 4);
    expect(sub.subscriptions).toHaveLength(1);
    expect(sub.subscriptions[0]!.unsubscribe).not.toHaveBeenCalled();
    sub.emit(history());
    await after(el, 0);
    expect(status(el)).toEqual([]);
    expect(readout(el)).toBe('Now · Room 21.3°');
    expect(plots).toHaveLength(1);
  });

  it('says so above the chart, for a range picked with one drawn', async () => {
    const { el, sub } = await asked();
    sub.emit(history());
    await pick(el, '7 days');
    expect(readout(el)).toBe(loading('7 days'));
    await after(el, OVERDUE_MS);
    expect(readout(el)).toBe(silent('7 days'));
    expect(status(el)).toEqual([]);
    sub.emit(history());
    await after(el, 0);
    expect(readout(el)).toBe('Now · Room 21.3°');
  });

  it('waits as long again for another range', async () => {
    const { el } = await asked();
    await after(el, OVERDUE_MS - 1);
    await pick(el, '6 hours');
    await after(el, OVERDUE_MS - 1);
    expect(status(el)).toEqual([loading('6 hours')]);
    await after(el, 1);
    expect(status(el)).toEqual([silent('6 hours')]);
    await pick(el, '7 days');
    expect(status(el)).toEqual([loading('7 days')]);
  });

  it('keeps HA’s reason where it refused', async () => {
    const sub = captureSubscription();
    const { el } = await asked({
      ...sub.connection,
      subscribeMessage: () => Promise.reject({ code: 'x', message: 'it said no' }),
    } as HassConnection);
    const reason = status(el);
    expect(reason).toEqual([expect.stringContaining('it said no')]);
    await after(el, OVERDUE_MS * 2);
    expect(status(el)).toEqual(reason);
    // Picked after that, a range is waited for as ever.
    el.hass = makeHass(sub.connection);
    await pick(el, '6 hours');
    expect(status(el)).toEqual([loading('6 hours')]);
  });

  it('says nothing once history has come, however long none follows', async () => {
    const { el, sub } = await asked();
    sub.emit(history());
    await after(el, OVERDUE_MS * 2);
    expect(status(el)).toEqual([]);
    expect(readout(el)).toBe('Now · Room 21.3°');
    await pick(el, '6 hours');
    expect(readout(el)).toBe(loading('6 hours'));
  });

  it('stops waiting off the page, and waits anew back on it', async () => {
    const { el } = await asked();
    await after(el, OVERDUE_MS - 1);
    const page = el.parentNode!;
    el.remove();
    expect(vi.getTimerCount()).toBe(0);
    await after(el, OVERDUE_MS);
    page.append(el);
    await after(el, OVERDUE_MS - 1);
    expect(status(el)).toEqual([loading('24 hours')]);
    await after(el, 1);
    expect(status(el)).toEqual([silent('24 hours')]);
  });

  // HA can give a card a new `hass` as it hides it (#144).
  it('doesn’t wait where it’s given a new hass off the page', async () => {
    const { el, sub } = await asked();
    el.remove();
    el.hass = makeHass(sub.connection);
    await after(el, 0);
    expect(vi.getTimerCount()).toBe(0);
  });
});

describe('HA has no history (#149)', () => {
  it('says there’s none as HA says so, and shows what comes', async () => {
    const { el, sub } = await asked();
    sub.emit({ states: {} });
    await after(el, 0);
    expect(status(el)).toEqual([NONE]);
    await after(el, OVERDUE_MS * 2);
    expect(status(el)).toEqual([NONE]);
    sub.emit(history());
    await after(el, 0);
    expect(status(el)).toEqual([]);
    expect(readout(el)).toBe('Now · Room 21.3°');
  });

  it('says so for a range picked with a chart drawn', async () => {
    const { el, sub } = await asked();
    sub.emit(history());
    await pick(el, '6 hours');
    sub.emit({ states: {} });
    await after(el, 0);
    expect(status(el)).toEqual([NONE]);
    expect(readout(el)).toBe('');
  });

  it('says only that, where HA refused before', async () => {
    const sub = captureSubscription();
    let asks = 0;
    const { el } = await asked({
      ...sub.connection,
      subscribeMessage: (...args: Parameters<HassConnection['subscribeMessage']>) =>
        asks++ === 0
          ? Promise.reject({ code: 'unknown_command', message: 'Unknown command.' })
          : sub.connection.subscribeMessage(...args),
    } as HassConnection);
    expect(status(el)).toEqual([expect.stringContaining('Unknown command.')]);
    await after(el, ASK_AGAIN_MS);
    sub.emit({ states: {} });
    await after(el, 0);
    expect(status(el)).toEqual([NONE]);
  });

  it('says so once the connection is back, in place of the chart', async () => {
    const heard = new Map<string, () => void>();
    const sub = captureSubscription();
    const { el } = await asked({
      ...sub.connection,
      addEventListener: (type: string, go: () => void) => heard.set(type, go),
      removeEventListener: () => {},
    } as unknown as HassConnection);
    sub.emit(history());
    await after(el, 0);
    expect(readout(el)).toBe('Now · Room 21.3°');
    heard.get('disconnected')!();
    heard.get('ready')!();
    await after(el, 0);
    expect(readout(el)).toBe('Now · Room 21.3°');
    sub.emit({ states: {} });
    await after(el, 0);
    expect(status(el)).toEqual([NONE]);
    expect(readout(el)).toBe('');
  });
});
