/**
 * #96: since #88 the Settings switches draw themselves in forced colours (a
 * Windows contrast theme), opted out of forcing, and their only hover cue
 * was the normal one, a brightness filter: an off switch's track barely
 * changed (not at all in a dark theme), and an on one darkened 8%. There,
 * hovered and not busy, an off switch's edge now takes the selection colour
 * (Highlight), and an on switch gets a ring in that colour's text
 * (HighlightText) inside its fill, as #87's tab on show. No filter, so the
 * colours stay the theme's; only the ring changes, so nothing moves.
 *
 * jsdom has no forced colours, hover or layout, so this pins the rules; the
 * look was checked in Chromium's forced-colours emulation.
 */

import { describe, expect, it } from 'vitest';
import '../src/tabs/settings-tab.js';
import { cssRules } from './_css.js';

const FORCED = '@media (forced-colors: active)';
const OFF = ".toggle:hover:not([aria-disabled='true'])";
const ON = ".toggle[aria-checked='true']:hover:not([aria-disabled='true'])";

/** A rule's declarations, as [property, value] pairs. */
const decls = (body: string) =>
  body
    .split(';')
    .map((d) => d.split(/:(.*)/s).map((p) => p.trim()))
    .filter(([p]) => p)
    .map(([p, v]) => [p!, v ?? ''] as const);

/** Classes, attributes and pseudo-classes in a simple selector, those in
 *  `:not()` included: its specificity here, where there are no IDs. */
const specificity = (selector: string) =>
  (selector.match(/\.[\w-]+|\[[^\]]+\]|:(?!not\()[\w-]+/g) ?? []).length;

describe('#96 a Settings switch hovered in forced colours', () => {
  // Read in each test, so CSS the helper can't parse fails a named test.
  const rules = () => cssRules('comfort-band-settings-tab');
  const find = (at: string, selector: string) => {
    const all = rules();
    const i = all.findIndex((r) => r.at === at && r.selector === selector);
    expect(i, `${at} ${selector}`).toBeGreaterThanOrEqual(0);
    return { i, body: all[i]!.body };
  };

  it('edges an off switch in the selection colour and rings an on one inside, with no filter', () => {
    expect(decls(find(FORCED, OFF).body)).toEqual([
      ['filter', 'none'],
      ['box-shadow', 'inset 0 0 0 2px Highlight'],
    ]);
    expect(decls(find(FORCED, ON).body)).toEqual([['box-shadow', 'inset 0 0 0 2px HighlightText']]);
  });

  // Each wins where it should: the off one over the switch's forced edge
  // and the normal hover's filter, the on one over the on switch's
  // `box-shadow: none` and the off hover's edge.
  it("wins over the switch's own forced look and the normal hover", () => {
    const edge = find(FORCED, '.toggle');
    const onFill = find(FORCED, ".toggle[aria-checked='true']");
    const normal = find('', OFF);
    const off = find(FORCED, OFF);
    const on = find(FORCED, ON);
    expect(specificity(OFF)).toBeGreaterThan(specificity('.toggle'));
    expect(off.i).toBeGreaterThan(edge.i);
    expect(off.i).toBeGreaterThan(normal.i);
    expect(specificity(ON)).toBeGreaterThan(specificity(".toggle[aria-checked='true']"));
    expect(specificity(ON)).toBeGreaterThan(specificity(OFF));
    expect(on.i).toBeGreaterThan(onFill.i);
  });

  // A busy switch (`aria-disabled`, a call going through) doesn't change,
  // as outside forced colours; and the ring is as wide as the off edge it
  // replaces, drawn inside, so nothing moves or changes size.
  it('leaves a busy switch alone and moves nothing', () => {
    for (const selector of [OFF, ON]) {
      expect(selector).toContain(":not([aria-disabled='true'])");
      for (const [p] of decls(find(FORCED, selector).body)) {
        expect(['filter', 'box-shadow']).toContain(p);
      }
    }
    const rest = decls(find(FORCED, '.toggle').body).find(([p]) => p === 'box-shadow')![1];
    for (const selector of [OFF, ON]) {
      const ring = decls(find(FORCED, selector).body).find(([p]) => p === 'box-shadow')![1];
      expect(ring.replace(/\S+$/, '')).toBe(rest.replace(/\S+$/, ''));
    }
  });
});
