import { vi } from 'vitest';

// uPlot can't draw in jsdom (no canvas). A test file swaps it for this
// stand-in, which records each plot made: its options, its data and its
// calls. As uPlot does, it puts its own element in the one it's given,
// and takes it out when destroyed. In the test file:
//
//   vi.mock('uplot', async () => ({ default: (await import('./_uplot.js')).StandIn }));
//
// and empty `plots` after each test.

export type Opts = {
  series: Array<{ label?: string; stroke?: string; show?: boolean }>;
  axes: Array<{ stroke?: string; grid?: { stroke?: string; show?: boolean } }>;
};
export type Plot = {
  opts: Opts;
  data: unknown;
  destroy: ReturnType<typeof vi.fn>;
  setData: ReturnType<typeof vi.fn>;
  setSeries: ReturnType<typeof vi.fn>;
  setSize: ReturnType<typeof vi.fn>;
  root: HTMLElement;
};

/** Every plot made, oldest first. */
export const plots: Plot[] = [];

export class StandIn {
  static pxRatio = 1;
  series: unknown[];
  setSize = vi.fn();
  setData = vi.fn();
  redraw = vi.fn();
  setSeries = vi.fn();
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
