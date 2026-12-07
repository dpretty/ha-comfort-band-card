/**
 * #112: the Settings choices and the card editor's selects draw their own
 * drop-down arrow as two small gradients, with the browser's look turned
 * off (`appearance: none`). In forced colours (a Windows contrast theme)
 * Chromium drops the gradients, so the arrow went and nothing marked them
 * as drop-downs. There the browser's look is now turned back on, so the
 * browser draws its own arrow, in the theme's colours; the card's border,
 * padding and focus ring stay (the owner's choice). Outside forced colours
 * nothing changes.
 *
 * jsdom has no forced colours or layout, so this pins the rules; the look
 * was checked in Chromium's forced-colours emulation.
 */

import { afterEach, describe, expect, it } from 'vitest';
import '../src/tabs/settings-tab.js';
import '../src/card-editor.js';
import type { ZoneEntities } from '../src/helpers.js';
import type { HomeAssistant } from '../src/types.js';
import { cssRules } from './_css.js';
import { mount, stubConnection, teardown } from './_fixture.js';

afterEach(teardown);

const FORCED = '@media (forced-colors: active)';
const NATIVE = '-webkit-appearance: auto; appearance: auto; background-image: none;';
const LOOK = ['appearance', '-webkit-appearance', 'background', 'background-image'];

/** The property names a rule's declarations set. */
const props = (body: string) =>
  body
    .split(';')
    .map((d) => d.split(':')[0]!.trim())
    .filter(Boolean);

/** A selector list's selectors (commas inside brackets kept). */
const selectors = (list: string) => {
  const out: string[] = [];
  let depth = 0;
  let cur = '';
  for (const ch of list) {
    if (ch === ',' && depth === 0) {
      out.push(cur.trim());
      cur = '';
      continue;
    }
    if (ch === '(' || ch === '[') depth++;
    if (ch === ')' || ch === ']') depth--;
    cur += ch;
  }
  return [...out, cur.trim()];
};

/** A selector as if its element were in any state and either direction,
 *  inside the shadow root (`:host` reaches everything there). */
const anyState = (selector: string) =>
  selector
    .replace(/:host(\([^)]*\))?/g, '')
    .replace(/:(dir|not)\([^)]*\)/g, '')
    .replace(
      /:(focus-visible|focus-within|focus|hover|active|disabled|enabled|checked|valid|invalid)\b/g,
      '',
    )
    .trim();

const hass = {
  states: Object.fromEntries(
    [
      ['switch.gym_fan_control_enabled', 'on', {}],
      ['select.gym_active_fan_mode', 'medium', { options: ['auto', 'low', 'medium', 'high'] }],
      ['select.gym_idle_fan_mode', 'unavailable', { options: [] }],
    ].map(([id, state, attributes]) => [
      id,
      { entity_id: id, state, attributes, last_changed: '', last_updated: '' },
    ]),
  ),
  devices: {
    'dev-0': {
      id: 'dev-0',
      identifiers: [['comfort_band', 'zone:gym']],
      name: 'gym',
      name_by_user: null,
      area_id: null,
    },
  },
  entities: {},
  connection: stubConnection(),
  callService: async () => undefined,
  callWS: async () => undefined,
} as unknown as HomeAssistant;

/** The component on a page, with its selects (an enabled and a disabled
 *  choice in the Settings tab's Fan section; the editor's two). */
const rendered = async (tag: string): Promise<Element[]> => {
  if (tag === 'comfort-band-settings-tab') {
    const entities = {
      fanControlEnabled: 'switch.gym_fan_control_enabled',
      activeFanMode: 'select.gym_active_fan_mode',
      idleFanMode: 'select.gym_idle_fan_mode',
      deviceId: 'dev-0',
      deviceName: 'gym',
    } as unknown as ZoneEntities;
    const el = await mount('comfort-band-settings-tab', { hass, entities, section: 'fan' });
    return [...el.shadowRoot!.querySelectorAll('select')];
  }
  const el = await mount('comfort-band-card-editor', { hass });
  el.setConfig({ type: 'custom:comfort-band-card', zone: 'gym' });
  await el.updateComplete;
  return [...el.shadowRoot!.querySelectorAll('select')];
};

for (const [tag, selector, names, count] of [
  ['comfort-band-settings-tab', '.choice', /\.choice\b/, 2],
  ['comfort-band-card-editor', 'select', /(^|[\s,>+~])select\b/, 2],
] as const) {
  describe(`#112 ${tag}'s ${selector} in forced colours`, () => {
    // Read in each test, so CSS the helper can't parse fails a named test.
    const rules = () => cssRules(tag);

    // The browser's look back and the card's arrow gone, so there's one
    // arrow there, the browser's, and none of the card's half-drawn.
    it("takes the browser's look back there, and its arrow", () => {
      expect(
        rules().filter((r) => r.at.includes('forced-colors') && names.test(r.selector)),
      ).toEqual([{ at: FORCED, selector, body: NATIVE }]);
    });

    // It comes after the rule that turns the look off, under the same
    // selector, so it wins.
    it('comes after the rule that turns the look off', () => {
      const all = rules();
      const base = all.findIndex((r) => r.at === '' && r.selector === selector);
      const forced = all.findIndex((r) => r.at === FORCED && r.selector === selector);
      expect(base).toBeGreaterThanOrEqual(0);
      expect(forced).toBeGreaterThan(base);
    });

    // No other rule reaching a select, under any selector, in any media,
    // direction or state, sets its look or a background image, so none
    // can turn the look back off or draw a second arrow. Each rule's
    // selectors are tried on the rendered selects with their states and
    // direction taken off. (An inline style isn't caught.)
    it('is the only rule but the base that sets the look of a select it reaches', async () => {
      const selects = await rendered(tag);
      expect(selects).toHaveLength(count);
      for (const s of selects) expect(s.matches(selector)).toBe(true);
      const reaching = rules()
        .filter((r) => props(r.body).some((p) => LOOK.includes(p)))
        .filter((r) =>
          selectors(r.selector)
            .map(anyState)
            .some((sel) => sel !== '' && selects.some((s) => s.matches(sel))),
        )
        .map((r) => [r.at, r.selector]);
      expect(reaching).toEqual([
        ['', selector],
        [FORCED, selector],
      ]);
    });
  });
}
