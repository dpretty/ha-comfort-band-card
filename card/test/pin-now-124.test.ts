/**
 * #124: the history chart tests took their own whole-second "now" and
 * expected the chart, which takes its own when it draws, to end there. A
 * second ticking over between the two reads failed them. `pinNow` (in
 * `_fixture.ts`) stops the clock at the last millisecond of the current
 * second for the rest of a test, so every read in it, the chart's
 * included, falls in the same second.
 */

import { describe, expect, it, vi } from 'vitest';
import { pinNow } from './_fixture.js';
import chartTests from './history-chart.test.ts?raw';
import chart34Tests from './history-chart-34.test.ts?raw';

let pinnedAbove = false;

describe('#124 pinNow', () => {
  it('stops the clock in the current second, and every other timer still runs', async () => {
    const before = Date.now();
    const now = pinNow();
    pinnedAbove = true;
    expect(Number.isInteger(now)).toBe(true);
    expect(now * 1000).toBeLessThanOrEqual(before + 1000);
    expect(now * 1000).toBeGreaterThan(before - 1000);
    // Its last millisecond: rounding up gives the next second.
    expect(Date.now()).toBe(now * 1000 + 999);
    expect(Math.floor(Date.now() / 1000)).toBe(now);
    expect(Math.round(Date.now() / 1000)).toBe(now + 1);
    // Real timers, past a real tick of the clock: each fires, and the
    // clock the code reads hasn't moved; performance.now still runs.
    const t0 = performance.now();
    await new Promise((r) => setTimeout(r, 30));
    await new Promise((r) => {
      const id = setInterval(() => {
        clearInterval(id);
        r(undefined);
      }, 5);
    });
    await new Promise((r) => queueMicrotask(() => r(undefined)));
    // Node's, which the DOM types here don't declare.
    const { setImmediate } = globalThis as unknown as { setImmediate(f: () => void): void };
    await new Promise((r) => setImmediate(() => r(undefined)));
    await new Promise((r) => requestAnimationFrame(() => r(undefined)));
    expect(performance.now()).toBeGreaterThan(t0 + 20);
    expect(Date.now()).toBe(now * 1000 + 999);
    expect(new Date().getTime()).toBe(now * 1000 + 999);
  });

  // The second it stops in is the current one, not the next.
  it('stops the clock in the current second, its last millisecond', () => {
    const read = vi.spyOn(Date, 'now').mockReturnValue(1_763_640_000_250);
    try {
      expect(pinNow()).toBe(1_763_640_000);
    } finally {
      read.mockRestore();
    }
    expect(Date.now()).toBe(1_763_640_000_999);
  });

  // Fake timers already on leave `Date` real, so it says so.
  it('refuses with fake timers already on', () => {
    vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout'] });
    try {
      expect(() => pinNow()).toThrow(/fake timers are already on/);
    } finally {
      vi.useRealTimers();
    }
  });

  // Real-clock reads are what failed: the chart's tests take their "now"
  // from pinNow. The only reads of the real clock left are the range
  // tests' elapsed time since the subscription's start (`Date.now() -`),
  // which a second's tick can't break. This reads the source: a read
  // through another name for the clock isn't caught.
  it('leaves no history chart test reading the real clock but for elapsed time', () => {
    const READ =
      /Date\.now\b|new Date\s*(?:\(\s*\)|(?!\s*\())|\bDate\(\s*\)|performance\.(?:now|timeOrigin)|getRealSystemTime/g;
    for (const [name, source] of [
      ['history-chart.test.ts', chartTests],
      ['history-chart-34.test.ts', chart34Tests],
    ] as const) {
      expect(source, name).toContain('pinNow()');
      const reads = [...source.matchAll(READ)]
        .filter((m) => !/^Date\.now\(\)\s*-\s*\w/.test(source.slice(m.index)))
        .map((m) => source.slice(m.index).split('\n')[0]);
      expect(reads, name).toEqual([]);
    }
  });

  // After the tests above, in order: the real clock is back.
  it('gives the real clock back when the test ends', async () => {
    expect(pinnedAbove, 'run with the first test').toBe(true);
    expect(vi.isFakeTimers()).toBe(false);
    const a = Date.now();
    await new Promise((r) => setTimeout(r, 30));
    expect(Date.now()).toBeGreaterThan(a);
  });
});
