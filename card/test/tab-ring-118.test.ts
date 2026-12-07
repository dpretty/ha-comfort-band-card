/**
 * #118: Safari draws a focus ring outside the element, and the dialog's tab
 * bar, which scrolls (`overflow-x: auto`), cut a tab's ring off at the top
 * and bottom and at the bar's ends. The card now draws its own ring inside
 * every tab, in the accent colour as its other rings, in every browser.
 *
 * jsdom has no layout or focus rings, so this pins the rules; real browsers
 * check the look (`.claude/test-page/ring118.mjs`).
 */

import { describe, expect, it } from 'vitest';
import '../src/modal.js';
import '../src/tile.js';
import { cssRules } from './_css.js';

const RING = 'nav button:focus-visible';

/** The value of `prop` in a rule's declarations, or undefined. */
const value = (body: string, prop: string) =>
  body
    .split(';')
    .map((d) => d.split(/:(.*)/s).map((p) => p.trim()))
    .find(([p]) => p === prop)?.[1];

describe('#118 the tabs’ focus ring', () => {
  // Read in each test, so CSS the helper can't parse fails a named test.
  const modal = () => cssRules('comfort-band-modal');
  const ring = () => {
    const found = modal().filter((r) => r.at === '' && r.selector === RING);
    expect(found).toHaveLength(1);
    return found[0]!.body;
  };

  // Keyboard focus only (a tap shows none, as before), on every tab, not
  // only the one on show, and not inside a media query that a browser
  // might not match.
  it('is drawn for keyboard focus on every tab, in every browser', () => {
    expect(ring()).toContain('outline:');
    for (const r of modal().filter((r) => r.selector.includes('nav button'))) {
      expect(r.selector).not.toMatch(/:focus(?!-visible)/);
      expect(r.body).not.toMatch(/outline(-style)?:\s*(none|0)\b/);
    }
  });

  // Inside the tab, so the bar can't cut it off: the offset takes it in by
  // at least its own width.
  it('is drawn wholly inside the tab', () => {
    const [width, style] = value(ring(), 'outline')!.split(/\s+/);
    expect(style).toBe('solid');
    const offset = parseFloat(value(ring(), 'outline-offset')!);
    expect(parseFloat(width!)).toBeGreaterThanOrEqual(2);
    expect(offset + parseFloat(width!)).toBeLessThanOrEqual(0);
  });

  // The accent colour, as the tab on show's underline and the tiles' ring.
  it("is in the accent colour, as the tab on show's underline and the tiles' ring", () => {
    const colour = value(ring(), 'outline')!.split(/\s+/).slice(2).join(' ');
    const onShow = modal().find(
      (r) => r.at === '' && r.selector === "nav button[aria-selected='true']",
    )!;
    expect(colour).toBe(value(onShow.body, 'border-bottom-color'));
    const tile = cssRules('comfort-band-tile').find((r) => r.selector === '.tile:focus-visible')!;
    expect(colour).toBe(value(tile.body, 'outline')!.split(/\s+/).slice(2).join(' '));
  });
});
