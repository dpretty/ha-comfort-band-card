import { afterEach, describe, it, expect, vi } from 'vitest';
import '../src/tabs/profiles-tab.js';
import type { ComfortBandProfilesTab } from '../src/tabs/profiles-tab.js';
import type { HomeAssistant } from '../src/types.js';
import { cssRules } from './_css.js';
import { mount, stubConnection, teardown } from './_fixture.js';

// A profile's name can be 64 characters with no space to wrap at. Where the
// Advanced tab's Schedules section names one in a sentence, it ran off the
// side (#150).

afterEach(teardown);

const ACTIVE = 'A'.repeat(64);
const LONG = 'W'.repeat(64);
const TAKEN = 'T'.repeat(64);
const SELECT = 'select.comfort_band_profiles_active_profile';

async function tab(active = ACTIVE): Promise<ComfortBandProfilesTab> {
  const hass = {
    states: {
      [SELECT]: {
        entity_id: SELECT,
        state: active,
        attributes: { options: [ACTIVE, LONG, TAKEN], default_profile: ACTIVE, descriptions: {} },
        last_changed: '',
        last_updated: '',
      },
    },
    entities: {
      [SELECT]: {
        entity_id: SELECT,
        platform: 'comfort_band',
        device_id: 'dev-pm',
        translation_key: 'active_profile',
      },
    },
    devices: {
      'dev-pm': {
        id: 'dev-pm',
        identifiers: [['comfort_band', 'profile_manager']],
        name: 'Comfort Band Profiles',
        name_by_user: null,
        area_id: null,
      },
    },
    connection: stubConnection(),
    callService: vi.fn().mockResolvedValue(undefined),
    callWS: vi.fn().mockResolvedValue(undefined),
  } as unknown as HomeAssistant;
  return mount('comfort-band-profiles-tab', { hass });
}

/** Choose `item` from the long name's ⋮ menu. */
async function choose(el: ComfortBandProfilesTab, item: string): Promise<void> {
  el.shadowRoot!.querySelector<HTMLElement>(`li[data-profile="${LONG}"] .overflow`)!.click();
  await el.updateComplete;
  Array.from(el.shadowRoot!.querySelectorAll<HTMLElement>('.menu button'))
    .find((b) => b.textContent!.trim() === item)!
    .click();
  await el.updateComplete;
}

function form(el: ComfortBandProfilesTab) {
  return el.shadowRoot!.querySelector('profile-edit-dialog')!;
}

/** Save the form under a name that's taken. */
async function saveTaken(el: ComfortBandProfilesTab): Promise<void> {
  const root = form(el).shadowRoot!;
  const input = root.querySelector<HTMLInputElement>('input[name="name"]')!;
  input.value = TAKEN;
  input.dispatchEvent(new Event('input'));
  root.querySelector<HTMLElement>('.button.primary')!.click();
  await form(el).updateComplete;
}

/** What the styles say about where an element's text may break: its own
 *  rules and inline style, or, as `inherited`, what the elements around it,
 *  its hosts included, hand down. */
function wraps(node: Element, inherited = false): string[] {
  const props = inherited
    ? /^(overflow-wrap|word-wrap|word-break|white-space|text-wrap)/
    : /^(overflow-wrap|word-wrap|word-break|white-space|text-wrap|overflow)/;
  const root = node.getRootNode();
  const host = root instanceof ShadowRoot ? root.host : null;
  const rules = (tag: string, hits: (selector: string) => boolean) =>
    cssRules(tag).filter((r) => r.selector.split(/,\s*/).some(hits));
  const own = [
    ...(host ? rules(host.localName, (s) => !s.startsWith(':host') && node.matches(s)) : []),
    ...(node.shadowRoot ? rules(node.localName, (s) => s.startsWith(':host')) : []),
  ]
    .concat({ at: '', selector: '', body: node.getAttribute('style') ?? '' })
    .flatMap(({ at, body }) =>
      body
        .split(/;\s*/)
        .filter((d) => props.test(d))
        .map((d) => `${at} ${d}`.trim()),
    );
  const parent = inherited ? (node.parentElement ?? host) : null;
  return parent ? [...own, ...wraps(parent, true)] : own;
}

const PLACES: Array<[string, string, () => Promise<Element>]> = [
  [
    'adding one whose name is taken',
    `Profile ${TAKEN} already exists.`,
    async () => {
      const el = await tab();
      el.shadowRoot!.querySelector<HTMLElement>('.new-profile')!.click();
      await el.updateComplete;
      await saveTaken(el);
      return form(el).shadowRoot!.querySelector('.error')!;
    },
  ],
  [
    'renaming to a name that’s taken',
    `Profile ${TAKEN} already exists.`,
    async () => {
      const el = await tab();
      await choose(el, 'Rename');
      await saveTaken(el);
      return form(el).shadowRoot!.querySelector('.error')!;
    },
  ],
  [
    'cloning one',
    `Copying schedules from ${LONG}.`,
    async () => {
      const el = await tab();
      await choose(el, 'Clone');
      return form(el).shadowRoot!.querySelector('.source')!;
    },
  ],
  [
    'asking to delete one',
    `Delete ${LONG}?`,
    async () => {
      const el = await tab();
      await choose(el, 'Delete');
      return el.shadowRoot!.querySelector('.confirm-delete p')!;
    },
  ],
  [
    'asking to delete the active one',
    `Delete ${LONG}? This profile is active — deleting will switch to ${ACTIVE}.`,
    async () => {
      const el = await tab(LONG);
      await choose(el, 'Delete');
      return el.shadowRoot!.querySelector('.confirm-delete p')!;
    },
  ],
];

describe('a long profile name (#150)', () => {
  it.each(PLACES)('wraps when %s', async (_when, words, reach) => {
    const node = await reach();
    expect(node.textContent!.replace(/\s+/g, ' ').trim()).toBe(words);
    expect(wraps(node)).toEqual(['overflow-wrap: anywhere']);
    expect(wraps(node.parentElement ?? (node.getRootNode() as ShadowRoot).host, true)).toEqual([]);
    // The name inside takes it from there.
    for (const child of node.querySelectorAll('*')) expect(wraps(child)).toEqual([]);
  });
});
