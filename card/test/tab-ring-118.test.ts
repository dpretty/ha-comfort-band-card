/**
 * #118: Safari draws a focus ring outside the element, and the dialog's tab
 * bar, which scrolls (`overflow-x: auto`), cut a tab's ring off at the top
 * and bottom and at the bar's ends. The card now draws its own ring inside
 * every tab, in the accent colour, as on its tiles and slider, in every
 * browser.
 *
 * jsdom has no layout or focus rings, so this pins the rules; the look was
 * checked in Chromium and WebKit.
 */

import { describe, expect, it } from 'vitest';
import '../src/modal.js';
import '../src/tile.js';
import { cssRules } from './_css.js';

const RING = 'nav button:focus-visible';

/** A rule's declarations, as [property, value] pairs. */
const decls = (body: string) =>
  body
    .split(';')
    .map((d) => d.split(/:(.*)/s).map((p) => p.trim()))
    .filter(([p]) => p)
    .map(([p, v]) => [p!, v ?? ''] as const);

/** The value of `prop` in a rule's declarations, or undefined. */
const value = (body: string, prop: string) => decls(body).find(([p]) => p === prop)?.[1];

/** A length in px; any other unit fails the test. */
const px = (v: string | undefined) => {
  expect(v).toMatch(/^-?\d+(\.\d+)?px$/);
  return parseFloat(v!);
};

describe('#118 the tabs’ focus ring', () => {
  // Read in each test, so CSS the helper can't parse fails a named test.
  const modal = () => cssRules('comfort-band-modal');
  const rule = (selector: string) => {
    const found = modal().filter((r) => r.at === '' && r.selector === selector);
    expect(found).toHaveLength(1);
    return found[0]!.body;
  };

  // Keyboard focus only (a tap shows none, as before), on every tab, not
  // only the one on show, and not inside a media query that a browser
  // might not match. Nothing in the dialog's own styles draws a ring for
  // a tap, and no other rule, whatever its selector, turns the ring off,
  // recolours or moves it: the only other outline is #87's, in forced
  // colours.
  it('is drawn for keyboard focus on every tab, in every browser', () => {
    expect(value(rule(RING), 'outline')).toBeDefined();
    for (const r of modal()) expect(r.selector).not.toMatch(/:focus(?!-visible)/);
    const outlined = modal().filter((r) => decls(r.body).some(([p]) => p.startsWith('outline')));
    expect(outlined.map((r) => [r.at, r.selector])).toEqual([
      ['', RING],
      ['@media (forced-colors: active)', "nav button[aria-selected='true']:focus-visible"],
    ]);
  });

  // Inside the tab, so the bar can't cut it off. Its outer edge meets the
  // underline's top, not over it; its inner edge stays in the padding,
  // off the words. Nothing else is drawn, coloured or moved.
  it('is drawn wholly inside the tab, between its edge and its words', () => {
    const ring = rule(RING);
    expect(decls(ring).map(([p]) => p)).toEqual(['outline', 'outline-offset']);
    const [width, style] = value(ring, 'outline')!.split(/\s+/);
    expect(style).toBe('solid');
    expect(px(width)).toBeGreaterThanOrEqual(2);
    const offset = px(value(ring, 'outline-offset'));
    const tab = rule('nav button');
    const underline = px(value(tab, 'border-bottom')!.split(/\s+/)[0]);
    expect(offset + px(width)).toBeLessThanOrEqual(-underline);
    const padding = value(tab, 'padding')!.split(/\s+/).map(px);
    expect(-offset).toBeLessThanOrEqual(Math.min(...padding));
  });

  // The accent colour, as the tab on show's underline and the tiles' ring.
  it("is in the accent colour, as the tab on show's underline and the tiles' ring", () => {
    const colour = value(rule(RING), 'outline')!.split(/\s+/).slice(2).join(' ');
    expect(colour).toBe(value(rule("nav button[aria-selected='true']"), 'border-bottom-color'));
    const tile = cssRules('comfort-band-tile').find((r) => r.selector === '.tile:focus-visible')!;
    expect(colour).toBe(value(tile.body, 'outline')!.split(/\s+/).slice(2).join(' '));
  });
});
