import { afterEach, beforeEach, describe, it, expect, vi } from 'vitest';
import '../src/history-chart.js';
import '../src/tabs/schedule-tab.js';
import type { ComfortBandHistoryChart } from '../src/history-chart.js';
import type { ComfortBandScheduleTab } from '../src/tabs/schedule-tab.js';
import type { HassConnection, HomeAssistant } from '../src/types.js';
import { captureSubscription, mount, teardown, type SubscriptionCapture } from './_fixture.js';
import { plots } from './_uplot.js';

// Taken off the page with an update waiting (#144). HA does this to a card
// whose `visibility` condition turns false: it gives the card the new
// `hass`, then removes it in the same task. Lit still runs the update, off
// the page, where nothing would ever close a subscription it opened.

vi.mock('uplot', async () => ({ default: (await import('./_uplot.js')).StandIn }));

/** The ResizeObservers still watching something. */
const watching = new Set<object>();

beforeEach(() => {
  vi.stubGlobal(
    'ResizeObserver',
    class {
      observe() {
        watching.add(this);
      }
      unobserve() {}
      disconnect() {
        watching.delete(this);
      }
    },
  );
});

afterEach(() => {
  teardown();
  vi.unstubAllGlobals();
  plots.length = 0;
  watching.clear();
});

const root = (el: HTMLElement) => el.shadowRoot!;
const words = (n: Node | null) => n?.textContent!.replace(/\s+/g, ' ').trim();
/** The messages of the subscriptions not let go. */
const open = (sub: SubscriptionCapture) =>
  sub.subscriptions.filter((s) => s.unsubscribe.mock.calls.length === 0).map((s) => s.message);

async function settle(el: ComfortBandHistoryChart | ComfortBandScheduleTab) {
  for (let i = 0; i < 2; i++) {
    await el.updateComplete;
    await new Promise((r) => setTimeout(r, 0));
  }
  await el.updateComplete;
}

describe('comfort-band-history-chart off the page (#144)', () => {
  const entities = (room: string) => ({
    roomEntity: `sensor.${room}_room_temperature`,
    lowEntity: `sensor.${room}_effective_low`,
    highEntity: `sensor.${room}_effective_high`,
    actionEntity: `sensor.${room}_current_action`,
  });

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

  function history(room: string, reading = '21.3') {
    const now = Date.now() / 1000;
    const e = entities(room);
    return {
      states: {
        [e.roomEntity]: [
          { s: '20.0', lu: now - 7200 },
          { s: reading, lu: now - 60 },
        ],
        [e.lowEntity]: [{ s: '19.5', lu: now - 7200 }],
        [e.highEntity]: [{ s: '22.5', lu: now - 7200 }],
        [e.actionEntity]: [{ s: 'heating', lu: now - 7200 }],
      },
    };
  }

  /** The gym's chart, with its history drawn. */
  async function drawn() {
    const sub = captureSubscription();
    const el = await mount('comfort-band-history-chart', {
      hass: makeHass(sub.connection),
      ...entities('gym'),
    } as Partial<ComfortBandHistoryChart>);
    await settle(el);
    sub.emit(history('gym'));
    await settle(el);
    expect(plots).toHaveLength(1);
    expect(open(sub)).toHaveLength(1);
    expect(watching.size).toBe(1);
    return { el, sub };
  }

  const UPDATES: Array<[string, (el: ComfortBandHistoryChart, sub: SubscriptionCapture) => void]> =
    [
      ['a new `hass`', (el) => (el.hass = { ...el.hass! })],
      ['a live update', (_el, sub) => sub.emit(history('gym', '21.9'))],
      ['another room', (el) => Object.assign(el, entities('study'))],
      [
        'a range picked',
        (el) =>
          root(el).querySelector<HTMLButtonElement>('.ranges button[aria-label="7 days"]')!.click(),
      ],
      ['a line hidden', (el) => root(el).querySelector<HTMLElement>('.legend .toggle')!.click()],
    ];

  it.each(UPDATES)('leaves nothing open, taken off with %s waiting', async (_name, change) => {
    const { el, sub } = await drawn();
    change(el, sub);
    expect(el.isUpdatePending).toBe(true);
    el.remove();
    await settle(el);
    expect(sub.callCount).toBe(1);
    expect(open(sub)).toEqual([]);
    expect(watching.size).toBe(0);
  });

  it('leaves nothing open when a new `hass` comes while it’s off the page', async () => {
    const { el, sub } = await drawn();
    el.remove();
    await settle(el);
    el.hass = { ...el.hass! };
    await settle(el);
    expect(sub.callCount).toBe(1);
    expect(open(sub)).toEqual([]);
  });

  it('subscribes once when put back, for the room it then has, and draws', async () => {
    const { el, sub } = await drawn();
    Object.assign(el, entities('study'));
    el.remove();
    await settle(el);
    document.body.append(el);
    await settle(el);
    expect(sub.callCount).toBe(2);
    expect(open(sub).map((m) => m.entity_ids)).toEqual([Object.values(entities('study'))]);
    expect(words(root(el).querySelector('.status'))).toBe('Loading 24 hours of history…');
    sub.emit(history('study', '18.4'));
    await settle(el);
    expect(root(el).querySelector('.status')).toBeNull();
    expect(words(root(el).querySelector('.readout'))).toContain('18.4');
    expect(watching.size).toBe(1);
  });

  it('keeps one subscription when moved in the page with a new `hass` waiting', async () => {
    const { el, sub } = await drawn();
    const holder = document.createElement('div');
    document.body.append(holder);
    el.hass = { ...el.hass! };
    holder.append(el);
    await settle(el);
    expect(open(sub)).toHaveLength(1);
  });

  it('subscribes only once on the page, taken off before its first update', async () => {
    const sub = captureSubscription();
    const el = document.createElement('comfort-band-history-chart');
    Object.assign(el, { hass: makeHass(sub.connection), ...entities('gym') });
    document.body.append(el);
    el.remove();
    await settle(el);
    expect(sub.callCount).toBe(0);
    document.body.append(el);
    await settle(el);
    expect(sub.callCount).toBe(1);
    expect(open(sub)).toHaveLength(1);
  });
});

describe('comfort-band-schedule-tab off the page (#144)', () => {
  const SELECT = 'select.comfort_band_profiles_active_profile';
  const select = (state: string) => ({
    entity_id: SELECT,
    state,
    attributes: { options: ['home', 'away'], default_profile: 'home' },
    last_changed: '',
    last_updated: '',
  });

  function makeHass(connection: HassConnection): HomeAssistant {
    return {
      states: { [SELECT]: select('home') },
      devices: {
        'dev-pm': {
          id: 'dev-pm',
          identifiers: [['comfort_band', 'profile_manager']],
          name: 'Comfort Band Profiles',
          name_by_user: null,
          area_id: null,
        },
      },
      entities: {
        [SELECT]: {
          entity_id: SELECT,
          platform: 'comfort_band',
          device_id: 'dev-pm',
          area_id: null,
          hidden: false,
          entity_category: null,
          translation_key: 'active_profile',
          name: null,
        },
      },
      connection,
      callService: vi.fn().mockResolvedValue(undefined),
      callWS: vi.fn(),
      locale: { language: 'en-GB', time_format: '24' },
      config: { time_zone: 'UTC' },
    };
  }

  const schedule = (at: string) => {
    const list = [{ at, low: 19, high: 22 }];
    return { schedule: { baseline: list, current: list } };
  };
  const ask = (zone: string, profile: string) => ({
    type: 'comfort_band/subscribe_schedule',
    zone,
    profile,
  });
  const become = (el: ComfortBandScheduleTab, profile: string) => {
    el.hass = { ...el.hass!, states: { ...el.hass!.states, [SELECT]: select(profile) } };
  };

  /** The gym's schedule for the home profile, shown. */
  async function shown() {
    const sub = captureSubscription();
    const el = await mount('comfort-band-schedule-tab', {
      hass: makeHass(sub.connection),
      zone: 'gym',
    });
    await settle(el);
    sub.emit(schedule('06:00'));
    await settle(el);
    expect(words(root(el))).toContain('06:00');
    expect(open(sub)).toEqual([ask('gym', 'home')]);
    return { el, sub };
  }

  const CHANGES: Array<[string, (el: ComfortBandScheduleTab) => void, string, string]> = [
    ['another profile', (el) => become(el, 'away'), 'gym', 'away'],
    ['another room', (el) => (el.zone = 'study'), 'study', 'home'],
  ];

  it.each(CHANGES)(
    'leaves nothing open, taken off with %s waiting, and shows its schedule when put back',
    async (_name, change, zone, profile) => {
      const { el, sub } = await shown();
      change(el);
      expect(el.isUpdatePending).toBe(true);
      el.remove();
      await settle(el);
      expect(sub.callCount).toBe(1);
      expect(open(sub)).toEqual([]);

      document.body.append(el);
      await settle(el);
      expect(sub.callCount).toBe(2);
      expect(open(sub)).toEqual([ask(zone, profile)]);
      sub.emit(schedule('07:30'));
      await settle(el);
      expect(words(root(el))).toContain('07:30');
      expect(words(root(el))).not.toContain('06:00');
    },
  );

  it('subscribes only once on the page, taken off before its first update', async () => {
    const sub = captureSubscription();
    const el = document.createElement('comfort-band-schedule-tab');
    Object.assign(el, { hass: makeHass(sub.connection), zone: 'gym' });
    document.body.append(el);
    el.remove();
    await settle(el);
    expect(sub.callCount).toBe(0);
    document.body.append(el);
    await settle(el);
    expect(open(sub)).toEqual([ask('gym', 'home')]);
    expect(sub.callCount).toBe(1);
  });
});
