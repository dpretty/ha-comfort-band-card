import { afterEach, beforeEach, describe, it, expect, vi } from 'vitest';
import '../src/history-chart.js';
import '../src/tabs/profiles-tab.js';
import '../src/tabs/schedule-tab.js';
import '../src/tabs/settings-tab.js';
import { refusalReason } from '../src/services.js';
import type { HassConnection, HomeAssistant, ProfileSchedule } from '../src/types.js';
import { cssRules } from './_css.js';
import { mount, stubConnection, teardown } from './_fixture.js';

// Why HA refused something (#146). HA's websocket library doesn't reject with
// an `Error`: a refusal is a plain object, and a lost connection another one.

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

describe('refusalReason', () => {
  it.each<[string, unknown, string]>([
    ['a refusal', refused('Zone gym does not exist'), 'Zone gym does not exist'],
    ['a lost connection', LOST, 'Connection lost'],
    ['an Error', new Error('Pre-check failed'), 'Pre-check failed'],
    ['a refusal with no words', refused(''), 'It didn’t work.'],
    ['a message that isn’t text', { message: { code: 3 } }, 'It didn’t work.'],
    ['a lost connection with no words', { error: { code: 3 } }, 'It didn’t work.'],
    ['an `error` that’s null', { error: null }, 'It didn’t work.'],
    ['a bare code', 3, 'It didn’t work.'],
    ['a bare string', 'nope', 'It didn’t work.'],
    ['null', null, 'It didn’t work.'],
    ['nothing', undefined, 'It didn’t work.'],
  ])('reads %s', (_what, err, words) => {
    expect(refusalReason(err, 'It didn’t work.')).toBe(words);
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

const words = (el: HTMLElement, selector: string) =>
  Array.from(el.shadowRoot!.querySelectorAll(selector)).map((n) => n.textContent!.trim());

/** Each place that says why HA refused: what to do there, refused for
 *  `reason`, giving the words shown; and its own words for no reason. */
const PLACES: Array<[string, (reason: unknown) => Promise<string[]>, string]> = [
  [
    'loading the history',
    async (reason) => {
      const el = await mount('comfort-band-history-chart', {
        hass: makeHass({ connection: refusing(reason) }),
        roomEntity: 'sensor.gym_room_temperature',
      });
      await settle(el);
      return words(el, '.status');
    },
    'Failed to load history.',
  ],
  [
    'loading a schedule',
    async (reason) => {
      const el = await mount('comfort-band-schedule-tab', {
        hass: makeHass({ connection: refusing(reason) }),
        zone: 'gym',
      });
      await settle(el);
      return words(el, '[role="alert"]');
    },
    'Failed to subscribe.',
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
      return words(el, '[role="alert"]');
    },
    'Failed to save schedule.',
  ],
  [
    'saving a profile',
    async (reason) => {
      const hass = makeHass({ callService: vi.fn().mockRejectedValue(reason) });
      const el = await mount('comfort-band-profiles-tab', { hass });
      await press(el, '.new-profile');
      el.shadowRoot!.querySelector('profile-edit-dialog')!.dispatchEvent(
        new CustomEvent('dialog-save', { detail: { name: 'weekend', description: '' } }),
      );
      await settle(el);
      expect(hass.callService).toHaveBeenCalledOnce();
      return words(el, '[role="alert"]');
    },
    'Failed to save profile.',
  ],
  [
    'deleting a profile',
    async (reason) => {
      const hass = makeHass({ callService: vi.fn().mockRejectedValue(reason) });
      const el = await mount('comfort-band-profiles-tab', { hass });
      await press(el, 'li[data-profile="away"] .overflow');
      const item = Array.from(
        el.shadowRoot!.querySelectorAll<HTMLButtonElement>('.menu button'),
      ).find((b) => b.textContent!.trim() === 'Delete')!;
      item.click();
      await settle(el);
      await press(el, '.confirm-actions .danger');
      expect(hass.callService).toHaveBeenCalledOnce();
      return words(el, '[role="alert"]');
    },
    'Failed to delete profile.',
  ],
];

describe.each(PLACES)('%s, refused', (_place, refuse, otherwise) => {
  it('shows HA’s reason', async () => {
    expect(await refuse(refused('Zone gym does not exist'))).toEqual(['Zone gym does not exist']);
  });

  it('says the connection was lost', async () => {
    expect(await refuse(LOST)).toEqual(['Connection lost']);
  });

  it('says it failed when HA gives no reason', async () => {
    expect(await refuse(refused(''))).toEqual([otherwise]);
  });
});

// HA's reason can name a profile: up to 64 characters, with no space to wrap at.
it.each([
  ['comfort-band-history-chart', '.status'],
  ['comfort-band-schedule-tab', '.error'],
  ['comfort-band-profiles-tab', '.error'],
  ['comfort-band-settings-tab', '.error'],
])('%s breaks a long name in a reason', (tag, message) => {
  const wraps = cssRules(tag)
    .filter((r) => r.selector.split(/,\s*/).includes(message))
    .flatMap((r) => r.body.split(/;\s*/))
    .filter((d) => /^(overflow-wrap|word-wrap|word-break|white-space)\b/.test(d));
  expect(wraps).toEqual(['overflow-wrap: anywhere']);
});
