/**
 * #112: the Settings choices and the card editor's selects draw their own
 * drop-down arrow as two small gradients, with the browser's look turned
 * off (`appearance: none`). In forced colours (a Windows contrast theme)
 * Chromium drops the gradients, so the arrow went and nothing marked them
 * as drop-downs. There the browser now draws the select itself, arrow,
 * focus and disabled looks included, in the theme's colours (the owner's
 * choice). Outside forced colours nothing changes.
 *
 * jsdom has no forced colours or layout, so this pins the rules; the look
 * was checked in Chromium's forced-colours emulation.
 */

import { describe, expect, it } from 'vitest';
import '../src/tabs/settings-tab.js';
import '../src/card-editor.js';
import { cssRules } from './_css.js';

const FORCED = '@media (forced-colors: active)';
const NATIVE = '-webkit-appearance: auto; appearance: auto; background-image: none;';
const LOOK = ['appearance', '-webkit-appearance', 'background', 'background-image'];

/** The property names a rule's declarations set. */
const props = (body: string) =>
  body
    .split(';')
    .map((d) => d.split(':')[0]!.trim())
    .filter(Boolean);

for (const [tag, selector, names] of [
  ['comfort-band-settings-tab', '.choice', /\.choice\b/],
  ['comfort-band-card-editor', 'select', /(^|[\s,>+~])select\b/],
] as const) {
  describe(`#112 ${tag}'s ${selector} in forced colours`, () => {
    // Read in each test, so CSS the helper can't parse fails a named test.
    const rules = () => cssRules(tag);

    // The browser's look back and the card's arrow gone, so there's one
    // arrow there, the browser's, and none of the card's half-drawn.
    it("is the browser's own there, arrow and all", () => {
      expect(
        rules().filter((r) => r.at.includes('forced-colors') && names.test(r.selector)),
      ).toEqual([{ at: FORCED, selector, body: NATIVE }]);
    });

    // It comes after the rule that turns the look off, under the same
    // selector, so it wins; and no other rule naming it, in either
    // direction or any state, sets the look or a background image.
    it("wins over the card's look, in either direction and every state", () => {
      const all = rules();
      const base = all.findIndex((r) => r.at === '' && r.selector === selector);
      const forced = all.findIndex((r) => r.at === FORCED && r.selector === selector);
      expect(base).toBeGreaterThanOrEqual(0);
      expect(forced).toBeGreaterThan(base);
      const setting = all
        .filter((r) => names.test(r.selector) && props(r.body).some((p) => LOOK.includes(p)))
        .map((r) => [r.at, r.selector]);
      expect(setting).toEqual([
        ['', selector],
        [FORCED, selector],
      ]);
    });
  });
}
