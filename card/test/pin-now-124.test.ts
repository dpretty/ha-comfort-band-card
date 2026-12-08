/**
 * #124: the history chart tests took their own whole-second "now" and
 * expected the chart, which takes its own when it draws, to end there. A
 * second ticking over between the two reads failed them. `pinNow` (in
 * `_fixture.ts`) stops the clock at a whole second for the rest of a test,
 * so every read in it, the chart's included, gets the same "now".
 */

import { describe, expect, it, vi } from 'vitest';
import { pinNow } from './_fixture.js';
import chartTests from './history-chart.test.ts?raw';
import chart34Tests from './history-chart-34.test.ts?raw';

describe('#124 pinNow', () => {
  it('stops the clock at a whole second, and timers still run', async () => {
    const before = Date.now();
    const now = pinNow();
    expect(Number.isInteger(now)).toBe(true);
    expect(now * 1000).toBeLessThanOrEqual(before + 1000);
    expect(now * 1000).toBeGreaterThan(before - 1000);
    expect(Date.now()).toBe(now * 1000);
    // A real timer, past a real tick of the clock: it fires, and the clock
    // the code reads hasn't moved.
    await new Promise((r) => setTimeout(r, 30));
    expect(Date.now()).toBe(now * 1000);
    expect(new Date().getTime()).toBe(now * 1000);
    expect(Math.floor(Date.now() / 1000)).toBe(now);
  });

  // The second it stops at is the current one, not the next.
  it('stops the clock at the current second, part of it dropped', () => {
    const read = vi.spyOn(Date, 'now').mockReturnValue(1_763_640_000_900);
    try {
      expect(pinNow()).toBe(1_763_640_000);
    } finally {
      read.mockRestore();
    }
    expect(Date.now()).toBe(1_763_640_000_000);
  });

  // Seconds read from the real clock are what failed: the chart's tests
  // take their "now" from pinNow, or from a fixed date.
  it('leaves no history chart test taking its now in seconds from the real clock', () => {
    for (const [name, source] of [
      ['history-chart.test.ts', chartTests],
      ['history-chart-34.test.ts', chart34Tests],
    ] as const) {
      expect(source, name).toContain('pinNow()');
      expect(source, name).not.toMatch(/(Date\.now\(\)|new Date\(\)(\.getTime\(\))?)\s*\/\s*1000/);
      for (const [, value] of source.matchAll(/\b(?:const|let|var)\s+now\s*=\s*([^;]+);/g)) {
        expect(value, name).not.toMatch(/Date\.now\(|new Date\(\)|performance\.now\(/);
      }
    }
  });

  // Runs after the tests above, in order: the real clock is back.
  it('gives the real clock back when the test ends', async () => {
    expect(vi.isFakeTimers()).toBe(false);
    const a = Date.now();
    await new Promise((r) => setTimeout(r, 30));
    expect(Date.now()).toBeGreaterThan(a);
  });
});
