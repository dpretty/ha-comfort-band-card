import { afterEach, describe, it, expect, onTestFinished, vi } from 'vitest';
import '../src/history-chart.js';
import { mixColor } from '../src/history-chart.js';
import type { ComfortBandHistoryChart } from '../src/history-chart.js';
import type { HomeAssistant, HassConnection } from '../src/types.js';
import { captureSubscription, mount, pinNow, teardown } from './_fixture.js';

// A theme change with the History chart open (#100). The chart draws on a
// canvas, which keeps the colours it was given, so the chart must draw its
// plot again in the new theme's. uPlot can't draw here (no canvas), so a
// stand-in records each plot made: its options, its data, and its calls.

type Opts = {
  series: Array<{ label?: string; stroke?: string; show?: boolean }>;
  axes: Array<{ stroke?: string; grid?: { stroke?: string; show?: boolean } }>;
};
type Plot = {
  opts: Opts;
  data: unknown;
  destroy: ReturnType<typeof vi.fn>;
  setData: ReturnType<typeof vi.fn>;
  setSeries: ReturnType<typeof vi.fn>;
  setSize: ReturnType<typeof vi.fn>;
  root: HTMLElement;
};
const plots = vi.hoisted(() => [] as Plot[]);

vi.mock('uplot', () => {
  class StandIn {
    static pxRatio = 1;
    series: unknown[];
    setSize = vi.fn();
    setData = vi.fn();
    redraw = vi.fn();
    setSeries = vi.fn();
    // As uPlot, its own element in the one it's given, gone when destroyed.
    root = document.createElement('div');
    destroy = vi.fn(() => this.root.remove());
    constructor(
      public opts: Opts,
      public data: unknown,
      target: HTMLElement,
    ) {
      this.series = [{}, ...opts.series.slice(1)];
      target.append(this.root);
      plots.push(this as unknown as Plot);
    }
  }
  return { default: StandIn };
});

afterEach(() => {
  teardown();
  plots.length = 0;
});

const OVERLAYS = {
  roomEntity: 'sensor.gym_room_temperature',
  lowEntity: 'sensor.gym_effective_low',
  highEntity: 'sensor.gym_effective_high',
  actionEntity: 'sensor.gym_current_action',
  apparentEntity: 'sensor.gym_apparent_temperature',
  humidityEntity: 'sensor.gym_humidity',
};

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

/** Two themes: each variable the plot reads is a colour of its own in
 *  each, so a line or axis drawn from the wrong variable, or left in the
 *  old theme's, shows. */
const LIGHT: Record<string, string> = {
  '--cb-action-heating': '#aa0000',
  '--cb-action-cooling': '#0000aa',
  '--primary-color': '#00aa00',
  '--secondary-text-color': '#555555',
  '--divider-color': '#dddddd',
  '--primary-text-color': '#111111',
};
const DARK: Record<string, string> = {
  '--cb-action-heating': '#ff3300',
  '--cb-action-cooling': '#3366ff',
  '--primary-color': '#33cc33',
  '--secondary-text-color': '#999999',
  '--divider-color': '#444444',
  '--primary-text-color': '#eeeeee',
};

type Internals = {
  _resolveColor: (name: string, fallback: string) => string;
  _cursorIdx: number | null;
  _stripColors: { heating: string; cooling: string };
};
const internals = (el: ComfortBandHistoryChart) => el as unknown as Internals;

/** A chart with history drawn in `LIGHT`; `theme.now` is the theme the
 *  page has, which a test changes. */
async function drawn() {
  const sub = captureSubscription();
  const el = await mount('comfort-band-history-chart', {
    hass: makeHass(sub.connection),
    ...OVERLAYS,
  } as Partial<ComfortBandHistoryChart>);
  await new Promise((r) => setTimeout(r, 0));
  const theme = { now: LIGHT };
  internals(el)._resolveColor = (name) => theme.now[name]!;
  const now = pinNow();
  const emit = (room: string) =>
    sub.emit({
      states: {
        'sensor.gym_room_temperature': [
          { s: '20.0', lu: now - 7200 },
          { s: room, lu: now - 60 },
        ],
        'sensor.gym_effective_low': [{ s: '19.5', lu: now - 7200 }],
        'sensor.gym_effective_high': [{ s: '22.5', lu: now - 7200 }],
        'sensor.gym_apparent_temperature': [{ s: '21.9', lu: now - 7200 }],
        'sensor.gym_humidity': [{ s: '45', lu: now - 7200 }],
        'sensor.gym_current_action': [{ s: 'heating', lu: now - 7200 }],
      },
    });
  emit('21.3');
  await el.updateComplete;
  /** A new `hass`, as HA sends with a theme change (or any other). */
  const tick = async () => {
    el.hass = { ...el.hass! };
    await el.updateComplete;
  };
  return { el, sub, theme, emit, tick };
}

/** Each line's colour and each axis's, as the plot was made with them. */
function colours(plot: Plot) {
  return {
    lines: Object.fromEntries(plot.opts.series.slice(1).map((s) => [s.label, s.stroke])),
    axes: plot.opts.axes.map((a) => [a.stroke, a.grid?.stroke ?? null]),
  };
}

const IN = (t: Record<string, string>) => ({
  lines: {
    Room: t['--primary-color'],
    'Low band': t['--cb-action-heating'],
    'High band': t['--cb-action-cooling'],
    Apparent: t['--primary-color'],
    Humidity: t['--secondary-text-color'],
  },
  axes: [
    [t['--secondary-text-color'], t['--divider-color']],
    [t['--secondary-text-color'], t['--divider-color']],
    [t['--secondary-text-color'], null],
  ],
});

const root = (el: ComfortBandHistoryChart) => el.shadowRoot!;
const swatch = (el: ComfortBandHistoryChart, name: string) =>
  Array.from(root(el).querySelectorAll('.legend > span'))
    .find((s) => s.textContent!.includes(name))!
    .querySelector<HTMLElement>('.swatch')!;
const readout = (el: ComfortBandHistoryChart) =>
  root(el).querySelector('.readout')!.textContent!.replace(/\s+/g, ' ').trim();

describe('comfort-band-history-chart after a theme change (#100)', () => {
  it('draws the plot again in the new theme’s colours, with the same data', async () => {
    const { el, theme, tick } = await drawn();
    expect(plots).toHaveLength(1);
    expect(colours(plots[0]!)).toEqual(IN(LIGHT));
    theme.now = DARK;
    await tick();
    expect(plots).toHaveLength(2);
    expect(plots[0]!.destroy).toHaveBeenCalledTimes(1);
    expect(colours(plots[1]!)).toEqual(IN(DARK));
    expect(plots[1]!.data).toBe(plots[0]!.data);
    // The chart shows the new plot alone.
    expect([...root(el).querySelector('.chart-host')!.children]).toEqual([plots[1]!.root]);
    // The new plot's colours are noted: the next hass keeps it.
    await tick();
    expect(plots).toHaveLength(2);
    expect(plots[1]!.destroy).not.toHaveBeenCalled();
  });

  it.each(Object.keys(LIGHT))('draws it again when %s alone changes', async (name) => {
    const { theme, tick } = await drawn();
    theme.now = { ...LIGHT, [name]: '#123456' };
    await tick();
    expect(plots).toHaveLength(2);
  });

  it('keeps the plot it has, and the point pointed at, when the colours are the same', async () => {
    const { el, tick } = await drawn();
    internals(el)._cursorIdx = 0;
    await el.updateComplete;
    const pointed = readout(el);
    expect(pointed).not.toMatch(/^Now/);
    await tick();
    await tick();
    expect(plots).toHaveLength(1);
    expect(plots[0]!.destroy).not.toHaveBeenCalled();
    expect(readout(el)).toBe(pointed);
  });

  it('draws the plot again in the new colours while another range loads', async () => {
    const { el, theme, tick, emit } = await drawn();
    root(el).querySelector<HTMLButtonElement>('.ranges button[aria-label="7 days"]')!.click();
    await el.updateComplete;
    await new Promise((r) => setTimeout(r, 0));
    // The plot stays while the range loads.
    expect(readout(el)).toBe('Loading 7 days of history…');
    expect(plots).toHaveLength(1);
    theme.now = DARK;
    await tick();
    expect(plots).toHaveLength(2);
    expect(colours(plots[1]!)).toEqual(IN(DARK));
    expect(readout(el)).toBe('Loading 7 days of history…');
    // The range's history, in the same colours, goes to that plot.
    emit('21.8');
    await el.updateComplete;
    expect(plots).toHaveLength(2);
    expect(plots[1]!.setData).toHaveBeenCalledTimes(1);
  });

  it('gives the strip and its legend swatches the new theme’s colours', async () => {
    const { el, theme, tick } = await drawn();
    const light = {
      heating: mixColor(LIGHT['--cb-action-heating']!, LIGHT['--primary-text-color']!, 0.3),
      cooling: mixColor(LIGHT['--cb-action-cooling']!, LIGHT['--primary-text-color']!, 0.3),
    };
    expect(internals(el)._stripColors).toEqual(light);
    theme.now = DARK;
    await tick();
    const dark = {
      heating: mixColor(DARK['--cb-action-heating']!, DARK['--primary-text-color']!, 0.3),
      cooling: mixColor(DARK['--cb-action-cooling']!, DARK['--primary-text-color']!, 0.3),
    };
    expect(internals(el)._stripColors).toEqual(dark);
    expect(swatch(el, 'Heating').style.background).toBe(dark.heating);
    expect(swatch(el, 'Cooling').style.background).toBe(dark.cooling);
  });

  it('draws the plot again in the new colours when history comes first', async () => {
    const { el, theme, emit } = await drawn();
    internals(el)._cursorIdx = 0;
    await el.updateComplete;
    theme.now = DARK;
    emit('21.8');
    await el.updateComplete;
    expect(plots).toHaveLength(2);
    expect(plots[0]!.setData).not.toHaveBeenCalled();
    expect(plots[0]!.destroy).toHaveBeenCalledTimes(1);
    expect(colours(plots[1]!)).toEqual(IN(DARK));
    // The new plot points at no point: now's values, the new ones.
    expect(readout(el)).toMatch(/^Now · Room 21.8°/);
  });

  it('reads the theme again only with a new hass or new history, not as the pointer moves', async () => {
    const { el } = await drawn();
    const read = vi.spyOn(internals(el), '_resolveColor');
    for (const idx of [0, 1, 0, null]) {
      internals(el)._cursorIdx = idx;
      await el.updateComplete;
    }
    expect(read).not.toHaveBeenCalled();
  });

  it('gives an update its data on the plot it has, in the same colours', async () => {
    const { el, emit } = await drawn();
    emit('21.8');
    await el.updateComplete;
    expect(plots).toHaveLength(1);
    expect(plots[0]!.setData).toHaveBeenCalledTimes(1);
  });

  it('keeps a line hidden in the legend hidden', async () => {
    const { el, theme, tick } = await drawn();
    const toggle = Array.from(root(el).querySelectorAll<HTMLElement>('.legend .toggle')).find((t) =>
      t.textContent!.includes('Humidity'),
    )!;
    toggle.click();
    await el.updateComplete;
    theme.now = DARK;
    await tick();
    const shown = Object.fromEntries(plots[1]!.opts.series.slice(1).map((s) => [s.label, s.show]));
    expect(shown).toEqual({
      Room: true,
      'Low band': true,
      'High band': true,
      Apparent: true,
      Humidity: false,
    });
  });

  it('keeps following the chart’s width with the plot drawn again', async () => {
    class Watcher {
      static all: Watcher[] = [];
      targets: Element[] = [];
      connected = true;
      constructor(public callback: (entries: Array<{ contentRect: { width: number } }>) => void) {
        Watcher.all.push(this);
      }
      observe(target: Element) {
        this.targets.push(target);
      }
      unobserve() {}
      disconnect() {
        this.connected = false;
      }
    }
    vi.stubGlobal('ResizeObserver', Watcher);
    onTestFinished(() => {
      vi.unstubAllGlobals();
    });
    const { el, theme, tick } = await drawn();
    theme.now = DARK;
    await tick();
    expect(plots).toHaveLength(2);
    // One observer is left, on the chart's host, and a resize reaches the
    // new plot.
    const live = Watcher.all.filter((w) => w.connected);
    expect(live).toHaveLength(1);
    expect(live[0]!.targets).toEqual([root(el).querySelector('.chart-host')]);
    live[0]!.callback([{ contentRect: { width: 500 } }]);
    expect(plots[1]!.setSize).toHaveBeenCalledWith({ width: 500, height: 260 });
    expect(plots[0]!.setSize).not.toHaveBeenCalledWith({ width: 500, height: 260 });
  });

  // Another room with other lines (no feels-like or humidity): the plot
  // goes, and none is made from the old room's data, whose arrays don't
  // fit the new lines, until the new room's history comes.
  async function anotherRoom(together: boolean) {
    const { el, theme, emit, tick } = await drawn();
    theme.now = DARK;
    if (together) {
      el.hass = { ...el.hass! };
    }
    el.apparentEntity = '';
    el.humidityEntity = '';
    await el.updateComplete;
    if (!together) await tick();
    await new Promise((r) => setTimeout(r, 0));
    expect(plots).toHaveLength(1);
    expect(plots[0]!.destroy).toHaveBeenCalledTimes(1);
    emit('21.5');
    await el.updateComplete;
    expect(plots).toHaveLength(2);
    for (const p of plots) expect((p.data as unknown[]).length).toBe(p.opts.series.length);
    expect(colours(plots[1]!).lines).toEqual({
      Room: DARK['--primary-color'],
      'Low band': DARK['--cb-action-heating'],
      'High band': DARK['--cb-action-cooling'],
    });
  }

  it('makes no plot for another room’s lines from the old data, the theme changing as it loads', async () => {
    await anotherRoom(false);
  });

  it('makes no plot for another room’s lines from the old data, the theme changing with it', async () => {
    await anotherRoom(true);
  });

  it('gives now’s values, the new plot pointing at no point', async () => {
    const { el, theme, tick } = await drawn();
    internals(el)._cursorIdx = 0;
    await el.updateComplete;
    expect(readout(el)).not.toMatch(/^Now/);
    theme.now = DARK;
    await tick();
    expect(readout(el)).toMatch(/^Now · Room 21.3°/);
  });
});
