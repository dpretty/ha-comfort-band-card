import { afterEach, beforeEach, describe, it, expect, vi } from 'vitest';
import '../src/history-chart.js';
import '../src/tabs/profiles-tab.js';
import '../src/tabs/schedule-tab.js';
import '../src/tabs/settings-tab.js';
import type { ComfortBandProfilesTab } from '../src/tabs/profiles-tab.js';
import { refusalWords } from '../src/services.js';
import type { ZoneEntities } from '../src/helpers.js';
import type { HassConnection, HomeAssistant, ProfileSchedule } from '../src/types.js';
import { cssRules } from './_css.js';
import { mount, stubConnection, teardown } from './_fixture.js';

// Why HA refused something (#146). HA's websocket library doesn't reject with
// an `Error`: a refusal is a plain object, and a lost connection another one
// (or, before HA 2026.11, sometimes only a number).

vi.mock('uplot', async () => ({ default: (await import('./_uplot.js')).StandIn }));

beforeEach(() => {
  vi.stubGlobal(
    'ResizeObserver',
    class {
      observe() {}
      unobserve() {}
      disconnect() {}
    },
  );
});

afterEach(() => {
  teardown();
  vi.unstubAllGlobals();
});

const refused = (message: string) => ({ code: 'home_assistant_error', message });
const LOST = { type: 'result', success: false, error: { code: 3, message: 'Connection lost' } };

describe('refusalWords', () => {
  it.each<[string, unknown, string]>([
    ['a refusal', refused('Zone gym does not exist'), 'It failed: Zone gym does not exist'],
    ['a lost connection', LOST, 'It failed: Connection lost'],
    ['an Error', new Error('Pre-check failed'), 'It failed: Pre-check failed'],
    ['a refusal with no words', refused(''), 'It failed.'],
    ['a message that isn’t text', { message: { code: 3 } }, 'It failed.'],
    ['a lost connection with no words', { error: { code: 3 } }, 'It failed.'],
    ['an `error` that’s null', { error: null }, 'It failed.'],
    ['a lost connection’s code alone', 3, 'It failed: Connection lost'],
    ['another code alone', 4, 'It failed.'],
    ['a bare string', 'nope', 'It failed.'],
    ['null', null, 'It failed.'],
    ['nothing', undefined, 'It failed.'],
  ])('reads %s', (_what, err, words) => {
    expect(refusalWords('It failed', err)).toBe(words);
  });
});

const SELECT = 'select.comfort_band_profiles_active_profile';

/** HA with the profiles home and away, and home active. */
function makeHass(overrides: Partial<HomeAssistant> = {}): HomeAssistant {
  return {
    states: {
      [SELECT]: {
        entity_id: SELECT,
        state: 'home',
        attributes: { options: ['home', 'away'], default_profile: 'home', descriptions: {} },
        last_changed: '',
        last_updated: '',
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
    entities: {
      [SELECT]: {
        entity_id: SELECT,
        platform: 'comfort_band',
        device_id: 'dev-pm',
        area_id: null,
        hidden: false,
        entity_category: null,
        translation_key: 'active_profile',
        name: null,
      },
    },
    connection: stubConnection(),
    callService: vi.fn().mockResolvedValue(undefined),
    callWS: vi.fn(),
    locale: { language: 'en-GB', time_format: '24' },
    ...overrides,
  };
}

/** A connection that refuses every subscription. */
const refusing = (reason: unknown): HassConnection => ({
  subscribeMessage: vi.fn().mockRejectedValue(reason),
});

/** A connection that answers with a schedule of one change, at 06:00. */
const answering = (): HassConnection => ({
  subscribeMessage: (async (cb: (event: { schedule: ProfileSchedule }) => void) => {
    const list = [{ at: '06:00', low: 20, high: 23 }];
    void Promise.resolve().then(() => cb({ schedule: { baseline: list, current: list } }));
    return () => {};
  }) as unknown as HassConnection['subscribeMessage'],
});

async function settle(el: HTMLElement & { updateComplete: Promise<boolean> }) {
  for (let i = 0; i < 2; i++) {
    await el.updateComplete;
    await new Promise((r) => setTimeout(r, 0));
  }
  await el.updateComplete;
}

const press = async (
  el: HTMLElement & { updateComplete: Promise<boolean> },
  selector: string,
): Promise<void> => {
  el.shadowRoot!.querySelector<HTMLElement>(selector)!.click();
  await settle(el);
};

/** The message shown: the only one there. */
function message(el: HTMLElement, selector: string): HTMLElement {
  const found = el.shadowRoot!.querySelectorAll<HTMLElement>(selector);
  expect(found).toHaveLength(1);
  return found[0]!;
}

/** A call HA refuses for `reason`, on the Profiles tab: `go` gets there. */
async function refusedProfile(
  reason: unknown,
  go: (el: ComfortBandProfilesTab) => Promise<void>,
): Promise<HTMLElement> {
  const hass = makeHass({ callService: vi.fn().mockRejectedValue(reason) });
  const el = await mount('comfort-band-profiles-tab', { hass });
  await go(el);
  expect(hass.callService).toHaveBeenCalledOnce();
  return message(el, '[role="alert"]');
}

/** Picks `item` from the away profile's menu. */
async function pick(el: ComfortBandProfilesTab, item: string): Promise<void> {
  await press(el, 'li[data-profile="away"] .overflow');
  Array.from(el.shadowRoot!.querySelectorAll<HTMLButtonElement>('.menu button'))
    .find((b) => b.textContent!.trim() === item)!
    .click();
  await settle(el);
}

async function saveAs(el: ComfortBandProfilesTab, name: string): Promise<void> {
  el.shadowRoot!.querySelector('profile-edit-dialog')!.dispatchEvent(
    new CustomEvent('dialog-save', { detail: { name, description: '' } }),
  );
  await settle(el);
}

/** Each place that says why HA refused: the action there, refused for
 *  `reason`, giving the message shown; and what it says failed. */
const PLACES: Array<[string, (reason: unknown) => Promise<HTMLElement>, string]> = [
  [
    'loading the history',
    async (reason) => {
      const el = await mount('comfort-band-history-chart', {
        hass: makeHass({ connection: refusing(reason) }),
        roomEntity: 'sensor.gym_room_temperature',
      });
      await settle(el);
      return message(el, '.status');
    },
    'Failed to load history',
  ],
  [
    'loading a schedule',
    async (reason) => {
      const el = await mount('comfort-band-schedule-tab', {
        hass: makeHass({ connection: refusing(reason) }),
        zone: 'gym',
      });
      await settle(el);
      return message(el, '[role="alert"]');
    },
    'Failed to load schedule',
  ],
  [
    'saving a schedule',
    async (reason) => {
      const hass = makeHass({
        connection: answering(),
        callService: vi.fn().mockRejectedValue(reason),
      });
      const el = await mount('comfort-band-schedule-tab', { hass, zone: 'gym' });
      await settle(el);
      await press(el, '.list-toolbar button'); // Edit schedule
      await press(el, 'li.row button.danger');
      await press(el, 'li.row.confirm button.danger');
      expect(hass.callService).toHaveBeenCalledOnce();
      return message(el, '.profile-notice');
    },
    'Failed to save schedule',
  ],
  [
    'adding a profile',
    (reason) =>
      refusedProfile(reason, async (el) => {
        await press(el, '.new-profile');
        await saveAs(el, 'weekend');
      }),
    'Failed to save profile',
  ],
  [
    'cloning a profile',
    (reason) =>
      refusedProfile(reason, async (el) => {
        await pick(el, 'Clone');
        await saveAs(el, 'weekend');
      }),
    'Failed to save profile',
  ],
  [
    'renaming a profile',
    (reason) =>
      refusedProfile(reason, async (el) => {
        await pick(el, 'Rename');
        await saveAs(el, 'weekend');
      }),
    'Failed to save profile',
  ],
  [
    'deleting a profile',
    (reason) =>
      refusedProfile(reason, async (el) => {
        await pick(el, 'Delete');
        await press(el, '.confirm-actions .danger');
      }),
    'Failed to delete profile',
  ],
  [
    'changing a setting',
    async (reason) => {
      const id = 'switch.gym_fan_control_enabled';
      const hass = makeHass({ callService: vi.fn().mockRejectedValue(reason) });
      hass.states[id] = {
        entity_id: id,
        state: 'off',
        attributes: {},
        last_changed: '',
        last_updated: '',
      };
      const el = await mount('comfort-band-settings-tab', {
        hass,
        entities: { fanControlEnabled: id } as ZoneEntities,
        section: 'fan',
      });
      await press(el, 'button[role="switch"]');
      expect(hass.callService).toHaveBeenCalledOnce();
      return message(el, '[role="alert"]');
    },
    'That setting couldn’t be changed',
  ],
];

describe.each(PLACES)('%s, refused', (_place, refuse, failed) => {
  const shown = async (reason: unknown) => (await refuse(reason)).textContent!.trim();

  it('says what failed, and HA’s reason', async () => {
    expect(await shown(refused('Zone gym does not exist'))).toBe(
      `${failed}: Zone gym does not exist`,
    );
  });

  it('says the connection was lost', async () => {
    expect(await shown(LOST)).toBe(`${failed}: Connection lost`);
  });

  it('says only what failed when HA gives no reason', async () => {
    expect(await shown(refused(''))).toBe(`${failed}.`);
  });

  // An alert is the card's error box, with its icon (#160). The History
  // chart's words and the Schedule tab's notice are neither.
  it('is in the error box where it’s an alert', async () => {
    const node = await refuse(refused('it said no'));
    const alert = node.getAttribute('role') === 'alert';
    expect(node.matches('.error')).toBe(alert);
    expect(node.querySelectorAll('svg > circle, svg > path')).toHaveLength(alert ? 2 : 0);
  });

  // A reason can name a profile: up to 64 characters, with no space to wrap at.
  it('breaks a long name, at any width', async () => {
    const reason = `Validation error: Profile '${'W'.repeat(64)}' already exists`;
    const node = await refuse(refused(reason));
    expect(node.textContent).toContain(reason);
    const host = (node.getRootNode() as ShadowRoot).host;
    const own = Array.from(node.classList, (c) => `.${c}`);
    const wraps = cssRules(host.localName)
      .filter((r) => r.at === '')
      .flatMap((r) => r.selector.split(/,\s*/).map((selector) => ({ selector, body: r.body })))
      .filter((r) => own.some((c) => r.selector.endsWith(c)) && node.matches(r.selector))
      .flatMap((r) => r.body.split(/;\s*/))
      .filter((d) => /^(overflow-wrap|word-wrap|word-break|white-space)\b/.test(d));
    expect(wraps).toEqual(['overflow-wrap: anywhere']);
  });
});
