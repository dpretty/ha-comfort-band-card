/**
 * #96: since #88 the Settings switches draw themselves in forced colours (a
 * Windows contrast theme), opted out of forcing, and their only hover cue
 * was the normal one, a brightness filter: an off switch's track barely
 * changed (not at all in a dark theme), and an on one darkened 8%. There,
 * hovered and not busy, a switch's edge takes the other state's colour: an
 * off switch's the selection colour (Highlight), an on switch's the button
 * text colour (ButtonText). No filter, so the colours stay the theme's;
 * only the 2 px inset edge changes, so nothing moves or changes size.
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

/** Classes, attributes and pseudo-classes in a compound selector, those in
 *  `:not()` included: its specificity for the four selectors used here,
 *  which have no IDs, element names, `:is()` or `:where()`. */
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

  it("edges an off switch in the selection colour and an on one in the button text's, with no filter", () => {
    expect(decls(find(FORCED, OFF).body)).toEqual([
      ['filter', 'none'],
      ['box-shadow', 'inset 0 0 0 2px Highlight'],
    ]);
    expect(decls(find(FORCED, ON).body)).toEqual([['box-shadow', 'inset 0 0 0 2px ButtonText']]);
  });

  // Each hover edge sits where the switch meets the page. In a colour many
  // themes make the page's own, or none, the on switch would only look 2 px
  // smaller on every side and the off one lose its outline: the page and
  // field colours, the selection colour's text, the button face (an off
  // switch's track) and the old names for them, and transparent.
  it("edges neither switch in the page's colour", () => {
    const PAGE =
      /\b(Canvas|Field|HighlightText|ButtonFace|Window|ButtonHighlight|ThreeDFace|ThreeDHighlight|ThreeDLightShadow|Background|AppWorkspace|InfoBackground|Menu|Scrollbar|transparent)\b/i;
    for (const selector of [OFF, ON]) {
      const edge = decls(find(FORCED, selector).body).find(([p]) => p === 'box-shadow')![1];
      expect(edge, selector).not.toMatch(PAGE);
    }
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
    expect(decls(off.body)).toContainEqual(['filter', 'none']);
    expect(specificity(ON)).toBeGreaterThan(specificity(".toggle[aria-checked='true']"));
    expect(specificity(ON)).toBeGreaterThan(specificity(OFF));
    expect(on.i).toBeGreaterThan(onFill.i);
  });

  // A busy switch (`aria-disabled`, a call going through) doesn't change,
  // as outside forced colours; and each hover edge is as wide as the off
  // switch's edge at rest, drawn inside, so nothing moves or changes size.
  it('leaves a busy switch alone and moves nothing', () => {
    for (const selector of [OFF, ON]) {
      expect(selector).toContain(":not([aria-disabled='true'])");
      for (const [p] of decls(find(FORCED, selector).body)) {
        expect(['filter', 'box-shadow']).toContain(p);
      }
    }
    const rest = decls(find(FORCED, '.toggle').body).find(([p]) => p === 'box-shadow')![1];
    for (const selector of [OFF, ON]) {
      const hover = decls(find(FORCED, selector).body).find(([p]) => p === 'box-shadow')![1];
      expect(hover.replace(/\S+$/, '')).toBe(rest.replace(/\S+$/, ''));
    }
  });
});
