import { afterEach, beforeEach, describe, it, expect, vi } from 'vitest';
import '../src/history-chart.js';
import '../src/tabs/schedule-tab.js';
import { ASK_AGAIN_MS } from '../src/follow.js';
import type { ComfortBandHistoryChart } from '../src/history-chart.js';
import type { ComfortBandScheduleTab } from '../src/tabs/schedule-tab.js';
import type { HassConnection, HomeAssistant } from '../src/types.js';
import { teardown } from './_fixture.js';
import { plots } from './_uplot.js';

// History and the Schedule tab while HA starts, and through a lost
// connection (#151). HA refuses what its integrations will answer until
// they've loaded. Its websocket library subscribes again by itself once the
// connection is back, but if HA then refuses what it had accepted, no one's
// told.

vi.mock('uplot', async () => ({ default: (await import('./_uplot.js')).StandIn }));

beforeEach(() => {
  vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout', 'Date'] });
  vi.setSystemTime(Date.UTC(2026, 10, 10, 12, 0, 10));
  vi.stubGlobal(
    'ResizeObserver',
    class {
      observe() {}
      unobserve() {}
      disconnect() {}
    },
  );
});

afterEach(() => {
  teardown();
  vi.useRealTimers();
  vi.unstubAllGlobals();
  plots.length = 0;
});

it('waits 5 seconds to ask again', () => {
  expect(ASK_AGAIN_MS).toBe(5000);
});

type Refusal = { code: string; message: string };
const UNKNOWN: Refusal = { code: 'unknown_command', message: 'Unknown command.' };
const GONE: Refusal = { code: 'zone_not_found', message: 'Zone gone' };

interface Asked {
  id: number;
  message: Record<string, unknown>;
  /** Sent by the library itself, not the card. */
  byItself: boolean;
  send: (event: unknown) => void;
  accept: () => void;
  refuse: (why: Refusal) => void;
}

/** A subscription, as the library keeps it. */
interface Kept {
  event: (event: never) => void;
  message: Record<string, unknown>;
  /** Whether the library subscribes again for it. */
  again: boolean;
  id: number;
  answered: boolean;
  closed: boolean;
  resolve: () => void;
  reject: (why: unknown) => void;
}

/**
 * HA's websocket connection, as its library keeps it. Its numbers start
 * over with each connection; after one is lost, it subscribes again for
 * every subscription that didn't say not to, and drops a refusal of that.
 *
 * `older`, as 9.7.1: what's asked for while down is never sent, nor what's
 * lost unanswered refused, and it closes a number without checking whose
 * it is. Otherwise, as 9.9.0: it's sent once back, it's refused, and it
 * checks. (What's closed while its own retry is unanswered is closed then.)
 */
class Line {
  connected = true;
  /** What HA answers with: nothing yet, a refusal, or a subscription. */
  answer: 'accept' | 'hold' | Refusal = 'accept';
  /** Every request sent, oldest first. */
  asked: Asked[] = [];
  /** The subscriptions HA holds. */
  open = new Map<number, Asked>();
  /** Numbers closed that weren't the card's to close. */
  strays: number[] = [];
  listeners = { ready: new Set<() => void>(), disconnected: new Set<() => void>() };
  private _next = 1;
  private _kept = new Set<Kept>();
  private _waiting: Array<() => void> = [];

  private _send(kept: Kept, byItself: boolean) {
    const id = ++this._next;
    const asked: Asked = {
      id,
      message: kept.message,
      byItself,
      send: (event) => kept.event(event as never),
      accept: () => {
        // Closed as it waited for this, the newer library closes it now.
        if (kept.closed && !this.older) return;
        this.open.set(id, asked);
        kept.id = id;
        kept.answered = true;
        kept.resolve();
      },
      refuse: (why) => {
        this._kept.delete(kept);
        kept.reject(why);
      },
    };
    this.asked.push(asked);
    if (this.answer === 'accept') asked.accept();
    else if (this.answer !== 'hold') asked.refuse(this.answer);
  }

  connection: HassConnection = {
    subscribeMessage: async (event, message, options) => {
      if (!this.older && !this.connected) await new Promise<void>((r) => this._waiting.push(r));
      let kept!: Kept;
      await new Promise<void>((resolve, reject) => {
        const again = options?.resubscribe !== false;
        kept = { event, message, again, id: 0, answered: false, closed: false, resolve, reject };
        if (!this.connected) return;
        this._kept.add(kept);
        this._send(kept, false);
      });
      return () => {
        // The older one forgets only what it closes: closed while down, it
        // subscribes again for it once back.
        if (this.older && !this.connected) return;
        kept.closed = true;
        const mine = this._kept.delete(kept);
        if (!this.connected || (!this.older && !mine)) return;
        if (!this.open.delete(kept.id)) this.strays.push(kept.id);
      };
    },
    addEventListener: (type, f) => void this.listeners[type].add(f),
    removeEventListener: (type, f) => void this.listeners[type].delete(f),
  };

  constructor(private older: boolean) {
    Object.defineProperty(this.connection, 'connected', { get: () => this.connected });
  }

  down() {
    this.connected = false;
    this.open.clear();
    this._next = 1;
    for (const kept of [...this._kept]) {
      if (kept.again) continue;
      this._kept.delete(kept);
      if (!this.older && !kept.answered) {
        const error = { code: 3, message: 'Connection lost' };
        kept.reject({ type: 'result', success: false, error });
      }
    }
    for (const f of [...this.listeners.disconnected]) f();
  }

  up(answer: Line['answer']) {
    this.answer = answer;
    this.connected = true;
    for (const kept of [...this._kept]) this._send(kept, true);
    for (const f of this._waiting.splice(0)) f();
    for (const f of [...this.listeners.ready]) f();
  }

  /** Sends something to all that HA holds. */
  send(event: unknown) {
    for (const asked of this.open.values()) asked.send(event);
  }
  get last(): Asked {
    return this.asked[this.asked.length - 1];
  }
  get listening(): number {
    return this.listeners.ready.size + this.listeners.disconnected.size;
  }
}

const SELECT = 'select.comfort_band_profiles_active_profile';
function makeHass(connection: HassConnection): HomeAssistant {
  return {
    states: {
      [SELECT]: {
        entity_id: SELECT,
        state: 'home',
        attributes: { options: ['home', 'away'], default_profile: 'home' },
        last_changed: '',
        last_updated: '',
      },
    },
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

type El = ComfortBandHistoryChart | ComfortBandScheduleTab;
const words = (el: Element) => el.shadowRoot!.textContent!.replace(/\s+/g, ' ');

/** Lets promises and updates run, with the clock moved on by `ms`. */
async function settle(el: El, ms = 0) {
  await vi.advanceTimersByTimeAsync(ms);
  for (let i = 0; i < 3; i++) {
    await el.updateComplete;
    await vi.advanceTimersByTimeAsync(0);
  }
}

const gym = (room = 'gym') => ({
  roomEntity: `sensor.${room}_room_temperature`,
  lowEntity: `sensor.${room}_effective_low`,
  highEntity: `sensor.${room}_effective_high`,
  actionEntity: `sensor.${room}_current_action`,
});

/** What each shows, and how it's told from HA. `value` picks one of two. */
const KINDS = [
  {
    name: 'comfort-band-history-chart',
    make: (hass: HomeAssistant): El =>
      Object.assign(document.createElement('comfort-band-history-chart'), { hass, ...gym() }),
    event: (value: 0 | 1) => {
      const now = Date.now() / 1000;
      return {
        states: {
          'sensor.gym_room_temperature': [{ s: ['21.3', '18.4'][value], lu: now - 60 }],
          'sensor.gym_effective_low': [{ s: '19.5', lu: now - 60 }],
          'sensor.gym_effective_high': [{ s: '22.5', lu: now - 60 }],
        },
      };
    },
    shows: (el: El) => ['21.3', '18.4'].findIndex((s) => words(el).includes(s)),
    loading: 'Loading 24 hours of history…',
    failed: 'Failed to load history: ',
    other: (el: El) => void Object.assign(el, gym('study')),
  },
  {
    name: 'comfort-band-schedule-tab',
    make: (hass: HomeAssistant): El =>
      Object.assign(document.createElement('comfort-band-schedule-tab'), { hass, zone: 'gym' }),
    event: (value: 0 | 1) => {
      const list = [{ at: ['06:15', '07:45'][value], low: 19, high: 22 }];
      return { schedule: { baseline: list, current: list } };
    },
    shows: (el: El) => ['06:15', '07:45'].findIndex((s) => words(el).includes(s)),
    loading: 'Loading schedule…',
    failed: 'Failed to load schedule: ',
    other: (el: El) => void Object.assign(el, { zone: 'study' }),
  },
];

const BOTH = KINDS.flatMap((kind) =>
  [false, true].map(
    (older) => [`${kind.name}, ${older ? 'older' : 'newer'} library`, kind, older] as const,
  ),
);

describe.each(BOTH)('%s: through a lost connection (#151)', (_title, kind, older) => {
  /** On the page, with HA answering as told. */
  async function mount(answer: Line['answer'] = 'accept') {
    const line = new Line(older);
    line.answer = answer;
    const el = kind.make(makeHass(line.connection));
    document.body.append(el);
    await settle(el);
    return { el, line };
  }
  /** The same, showing the first value. */
  async function shown() {
    const { el, line } = await mount();
    line.send(kind.event(0));
    await settle(el);
    expect(kind.shows(el)).toBe(0);
    return { el, line };
  }

  it('follows HA once it’s back, with one subscription', async () => {
    const { el, line } = await shown();
    line.down();
    await settle(el, 3000);
    expect(kind.shows(el)).toBe(0);
    line.up('accept');
    await settle(el);
    expect(line.open.size).toBe(1);
    expect(line.asked.filter((a) => a.byItself)).toEqual([]);
    expect(kind.shows(el)).toBe(0);
    line.send(kind.event(1));
    await settle(el);
    expect(kind.shows(el)).toBe(1);
  });

  it('says why while HA starts, and follows it once it can', async () => {
    const { el, line } = await shown();
    line.down();
    line.up(UNKNOWN);
    await settle(el);
    expect(words(el)).toContain(`${kind.failed}Unknown command.`);
    expect(kind.shows(el)).toBe(-1);
    expect(line.asked).toHaveLength(2);
    await settle(el, ASK_AGAIN_MS - 1);
    expect(line.asked).toHaveLength(2);
    await settle(el, 1);
    expect(line.asked).toHaveLength(3);
    expect(words(el)).toContain(`${kind.failed}Unknown command.`);

    line.answer = 'accept';
    await settle(el, ASK_AGAIN_MS);
    expect(line.asked).toHaveLength(4);
    expect(line.open.size).toBe(1);
    line.send(kind.event(1));
    await settle(el);
    expect(kind.shows(el)).toBe(1);
    expect(words(el)).not.toContain(kind.failed);
    // It asks no more.
    await settle(el, 10 * ASK_AGAIN_MS);
    expect(line.asked).toHaveLength(4);
  });

  it('asks for as long as HA doesn’t know, then says if HA refuses for good', async () => {
    const { el, line } = await mount(UNKNOWN);
    for (let i = 0; i < 100; i++) await settle(el, ASK_AGAIN_MS);
    expect(line.asked).toHaveLength(101);
    line.answer = GONE;
    await settle(el, ASK_AGAIN_MS);
    expect(words(el)).toContain(`${kind.failed}Zone gone`);
    expect(words(el)).not.toContain('Unknown command.');
    await settle(el, 10 * ASK_AGAIN_MS);
    expect(line.asked).toHaveLength(102);
  });

  it('says at once why HA refused for good, and asks again when it’s next back', async () => {
    const { el, line } = await shown();
    line.down();
    line.up(GONE);
    await settle(el);
    expect(words(el)).toContain(`${kind.failed}Zone gone`);
    await settle(el, 10 * ASK_AGAIN_MS);
    expect(line.asked).toHaveLength(2);

    line.down();
    line.up('accept');
    await settle(el);
    expect(line.asked).toHaveLength(3);
    line.send(kind.event(1));
    await settle(el);
    expect(kind.shows(el)).toBe(1);
    expect(words(el)).not.toContain(kind.failed);
  });

  it('opened while HA starts: says why there’s nothing, then loads', async () => {
    const { el, line } = await mount(UNKNOWN);
    expect(words(el)).toContain(`${kind.failed}Unknown command.`);
    line.answer = 'accept';
    await settle(el, ASK_AGAIN_MS);
    expect(line.asked).toHaveLength(2);
    line.send(kind.event(0));
    await settle(el);
    expect(kind.shows(el)).toBe(0);
    expect(words(el)).not.toContain(kind.failed);
    expect(words(el)).not.toContain(kind.loading);
  });

  it('opened with the connection down: asks once, when it’s back', async () => {
    const line = new Line(older);
    line.down();
    const el = kind.make(makeHass(line.connection));
    document.body.append(el);
    await settle(el);
    expect(words(el)).toContain(kind.loading);
    line.up('accept');
    await settle(el);
    expect(line.asked).toHaveLength(1);
    expect(line.open.size).toBe(1);
    line.send(kind.event(0));
    await settle(el);
    expect(kind.shows(el)).toBe(0);
  });

  it('asks afresh when the connection goes before HA answers', async () => {
    const { el, line } = await mount('hold');
    expect(line.asked).toHaveLength(1);
    line.down();
    await settle(el);
    expect(words(el)).toContain(kind.loading);
    expect(words(el)).not.toContain(kind.failed);
    line.up('accept');
    await settle(el);
    expect(line.asked).toHaveLength(2);
    expect(line.open.size).toBe(1);
    line.send(kind.event(0));
    await settle(el);
    expect(kind.shows(el)).toBe(0);
  });

  it('doesn’t ask while the connection is down, nor twice once it’s back', async () => {
    const { el, line } = await shown();
    line.down();
    line.up(UNKNOWN);
    await settle(el, 2000);
    expect(line.asked).toHaveLength(2);
    line.down();
    await settle(el, 2 * ASK_AGAIN_MS);
    line.up(UNKNOWN);
    await settle(el, 1000);
    expect(line.asked).toHaveLength(3);
    // Down and back before it would have asked again.
    line.down();
    await settle(el, 1000);
    line.up('hold');
    await settle(el, 2 * ASK_AGAIN_MS);
    expect(line.asked).toHaveLength(4);
  });

  it.each([
    ['for good', GONE],
    ['while it starts', UNKNOWN],
  ])('drops a refusal, %s, of what it no longer asks for', async (_when, why) => {
    const { el, line } = await mount('hold');
    const first = line.last;
    kind.other(el);
    await settle(el);
    expect(line.asked).toHaveLength(2);
    first.refuse(why);
    await settle(el);
    expect(words(el)).not.toContain(kind.failed);
    expect(words(el)).toContain(kind.loading);
    await settle(el, 3 * ASK_AGAIN_MS);
    expect(line.asked).toHaveLength(2);
  });

  it('says it failed when HA gives no reason', async () => {
    const { el, line } = await mount('hold');
    line.last.refuse(undefined as never);
    await settle(el);
    expect(words(el)).toContain(`${kind.failed.slice(0, -2)}.`);
  });

  it('is refused, then asks for another room once only', async () => {
    const { el, line } = await shown();
    line.down();
    line.up(UNKNOWN);
    await settle(el);
    line.answer = 'accept';
    kind.other(el);
    await settle(el);
    // Not the last room's reason.
    expect(words(el)).toContain(kind.loading);
    expect(words(el)).not.toContain(kind.failed);
    await settle(el, 3 * ASK_AGAIN_MS);
    expect(line.asked).toHaveLength(3);
    expect(line.open.size).toBe(1);
    expect(JSON.stringify(line.last.message)).toContain('study');
  });

  it('closes what it opened, and nothing else’s, once it’s been back', async () => {
    const { el, line } = await shown();
    line.down();
    line.up(UNKNOWN);
    await settle(el);
    // The number its first subscription had is another's now.
    el.remove();
    expect(line.strays).toEqual([]);

    const again = await shown();
    again.line.down();
    again.line.up('accept');
    await settle(again.el);
    expect(again.line.open.size).toBe(1);
    again.el.remove();
    expect(again.line.open.size).toBe(0);
    expect(again.line.strays).toEqual([]);
  });

  describe('off the page', () => {
    it.each([
      ['followed', 'accept' as const],
      ['waiting to ask again', UNKNOWN],
      ['not answered', 'hold' as const],
    ])('asks for nothing and leaves nothing open, taken off %s', async (_when, answer) => {
      const { el, line } = await shown();
      line.down();
      line.up(answer);
      await settle(el);
      expect(line.asked).toHaveLength(2);
      const last = line.last;
      el.remove();
      if (answer === 'hold') last.accept();
      await settle(el, 3 * ASK_AGAIN_MS);
      expect(line.open.size).toBe(0);
      expect(line.listening).toBe(0);
      line.down();
      line.up('accept');
      await settle(el, 3 * ASK_AGAIN_MS);
      expect(line.asked).toHaveLength(2);
    });

    it('taken off while down: asks once put back, and once only', async () => {
      const { el, line } = await shown();
      line.down();
      el.remove();
      line.up('accept');
      await settle(el);
      expect(line.asked).toHaveLength(1);
      document.body.append(el);
      await settle(el);
      expect(line.asked).toHaveLength(2);
      expect(line.open.size).toBe(1);
    });
  });
});

describe('comfort-band-history-chart', () => {
  it('asks for the hours up to now once it’s back, and doesn’t add them to the old ones', async () => {
    const line = new Line(false);
    const el = KINDS[0].make(makeHass(line.connection));
    document.body.append(el);
    await settle(el);
    const start = () => Date.parse(line.last.message.start_time as string);
    const first = start();
    expect(first).toBe(Date.now() - 24 * 3600_000);
    line.send(KINDS[0].event(0));
    await settle(el);
    const plot = plots[0];
    const points = (data: unknown) =>
      (data as Array<Array<number | null>>)[1].filter((v) => v !== null);
    expect(points(plot.data)).toContain(21.3);

    line.down();
    await settle(el, 3600_000);
    line.up('accept');
    await settle(el);
    expect(start()).toBe(first + 3600_000);
    // The chart stays, and takes the new history alone.
    expect(plot.destroy).not.toHaveBeenCalled();
    line.send(KINDS[0].event(1));
    await settle(el);
    expect(plots).toHaveLength(1);
    const now = points(plot.setData.mock.calls.at(-1)![0]);
    expect(now).toContain(18.4);
    expect(now).not.toContain(21.3);
  });

  it('takes the chart away when it says why', async () => {
    const line = new Line(false);
    const el = KINDS[0].make(makeHass(line.connection));
    document.body.append(el);
    await settle(el);
    line.send(KINDS[0].event(0));
    await settle(el);
    expect(plots[0].root.isConnected).toBe(true);
    line.down();
    line.up(GONE);
    await settle(el);
    expect(words(el)).toContain('Failed to load history: Zone gone');
    expect(plots[0].root.isConnected).toBe(false);
  });

  it('shows only the reason when a chart with no history yet is then refused', async () => {
    const line = new Line(false);
    const el = KINDS[0].make(makeHass(line.connection));
    document.body.append(el);
    await settle(el);
    line.send({ states: { 'sensor.gym_room_temperature': [{ s: 'unknown', lu: 1 }] } });
    await settle(el);
    expect(words(el)).toContain('No history available yet');
    line.down();
    line.up(GONE);
    await settle(el);
    expect(words(el)).toContain('Failed to load history: Zone gone');
    expect(words(el)).not.toContain('No history available yet');
  });
});

describe('comfort-band-schedule-tab', () => {
  /** A form open on the first list, with 10:30 typed. */
  async function typing() {
    const line = new Line(false);
    const el = KINDS[1].make(makeHass(line.connection)) as ComfortBandScheduleTab;
    document.body.append(el);
    await settle(el);
    line.send(KINDS[1].event(0));
    await settle(el);
    const button = (name: string) =>
      [...el.shadowRoot!.querySelectorAll('button')].find((b) => b.textContent!.includes(name))!;
    button('Edit schedule').click();
    await settle(el);
    button('Add a change').click();
    await settle(el);
    const form = el.shadowRoot!.querySelector('transition-edit-dialog')!;
    const at = form.shadowRoot!.querySelector<HTMLInputElement>('input[name="at"]')!;
    at.value = '10:30';
    at.dispatchEvent(new Event('input', { bubbles: true }));
    const save = async () => {
      form.shadowRoot!.querySelector<HTMLButtonElement>('button.primary')!.click();
      await settle(el);
      const sent = vi.mocked(el.hass!.callService).mock.calls[0][2] as {
        transitions: Array<{ at: string }>;
      };
      return sent.transitions.map((t) => t.at);
    };
    return { el, line, form, at, save };
  }

  it('keeps an open form, and what’s typed in it, as HA starts', async () => {
    const { el, line, form, at, save } = await typing();
    line.down();
    line.up(UNKNOWN);
    await settle(el);
    line.answer = 'accept';
    await settle(el, ASK_AGAIN_MS);
    line.send(KINDS[1].event(1));
    await settle(el);
    expect(el.shadowRoot!.querySelector('transition-edit-dialog')).toBe(form);
    expect(at.isConnected).toBe(true);
    expect(at.value).toBe('10:30');

    // To the list HA has now.
    expect(await save()).toEqual(['07:45', '10:30']);
  });

  it('keeps the list for a form saved while HA refuses to send it', async () => {
    const { el, line, save } = await typing();
    line.down();
    line.up(GONE);
    await settle(el);
    expect(await save()).toEqual(['06:15', '10:30']);
    expect(words(el)).toContain('Failed to load schedule: Zone gone');
  });
});
