/**
 * TypeScript types for the Comfort Band card.
 *
 * Two groups of types:
 *   1. Minimal Home Assistant frontend shapes — only what the card uses.
 *   2. Comfort Band domain types mirroring `storage.py` and `services.yaml`.
 */

// ---------- Home Assistant ----------

export interface HassEntityAttributes {
  friendly_name?: string;
  unit_of_measurement?: string;
  device_class?: string;
  options?: string[];
  [key: string]: unknown;
}

export interface HassEntity {
  entity_id: string;
  state: string;
  attributes: HassEntityAttributes;
  last_changed: string;
  last_updated: string;
}

/**
 * Mirrors HA's `EntityRegistryDisplayEntry` — the **lite** registry shape
 * that the frontend exposes via `hass.entities`. NB: `unique_id` is NOT
 * here (omitted from the lite payload by HA), so entity matching has to
 * go through `translation_key` + `device_id` + `platform`.
 */
export interface EntityRegistryEntry {
  entity_id: string;
  platform: string;
  device_id: string | null;
  area_id: string | null;
  hidden: boolean;
  entity_category: 'config' | 'diagnostic' | null;
  translation_key: string | null;
  name: string | null;
}

export interface DeviceRegistryEntry {
  id: string;
  identifiers: Array<[string, string]>;
  name: string | null;
  name_by_user: string | null;
  area_id: string | null;
}

/** Subset of HA's area-registry entry exposed via `hass.areas`. */
export interface AreaRegistryEntry {
  area_id: string;
  name: string;
}

export type UnsubscribeFunc = () => void;

/** The parts the card uses of HA's websocket connection. All but
 *  `subscribeMessage` are optional in test fixtures. */
export interface HassConnection {
  readonly connected?: boolean;
  subscribeMessage<T>(
    callback: (event: T) => void,
    msg: { type: string } & Record<string, unknown>,
    options?: { resubscribe?: boolean },
  ): Promise<UnsubscribeFunc>;
  addEventListener?(type: 'ready' | 'disconnected', callback: () => void): void;
  removeEventListener?(type: 'ready' | 'disconnected', callback: () => void): void;
}

export interface HomeAssistant {
  states: Record<string, HassEntity>;
  entities: Record<string, EntityRegistryEntry>;
  devices: Record<string, DeviceRegistryEntry>;
  /** Optional: older frontends (and minimal test fixtures) omit it. */
  areas?: Record<string, AreaRegistryEntry>;
  /** The user's language and 12/24-hour preference; optional in test fixtures. */
  locale?: { language: string; time_format?: 'language' | 'system' | '12' | '24' };
  /** HA's configuration; its time zone is the one schedules run in. */
  config?: { time_zone?: string };
  /** HA's own formatting of a state, with its display precision and unit
   *  (HA 2023.9+); optional in test fixtures and older frontends. */
  formatEntityState?: (stateObj: HassEntity, state?: string) => string;
  /** The services HA describes, by domain, each with the fields it takes;
   *  optional in test fixtures. */
  services?: Record<string, Record<string, { fields?: Record<string, unknown> }>>;
  connection: HassConnection;
  callService(
    domain: string,
    service: string,
    serviceData?: Record<string, unknown>,
  ): Promise<unknown>;
  callWS<T = unknown>(msg: { type: string } & Record<string, unknown>): Promise<T>;
}

// ---------- Comfort Band domain ----------

/** Mirrors `StoredTransition` in storage.py. */
export interface Transition {
  /** "HH:MM" 24-hour clock. */
  at: string;
  low: number;
  high: number;
}

/** Mirrors `StoredProfileSchedule` in storage.py. */
export interface ProfileSchedule {
  baseline: Transition[];
  current: Transition[];
}

/** Mirrors `StoredZone` in storage.py. */
export interface StoredZone {
  zone_name: string;
  schedules: Record<string, ProfileSchedule>;
  manual_low: number;
  manual_high: number;
  override_hours: number;
  override_until: string | null;
  deadband_below: number;
  deadband_above: number;
  min_cycle_minutes: number;
  enabled: boolean;
  last_action_at: string | null;
  last_action: string | null;
}

/** Values of `sensor.{zone}_current_action`. Mirrors const.py ACTION_*. */
export type ComfortBandAction = 'heating' | 'cooling' | 'idle' | 'unknown';

/** Identifies which edge of a band a control affects. Used by both
 *  `<dual-handle-slider>` and `<comfort-band-schedule-chart>`. */
export type BandHandle = 'low' | 'high';

// ---------- Card config ----------

/** Visual variant of the card. `tile` is the default full-size tile;
 *  `mini` is a small chip for floorplan overlays: the temperature, with an
 *  icon in front for anything notable. */
export type ComfortBandCardVariant = 'tile' | 'mini';

export interface ComfortBandCardConfig {
  type: string;
  zone: string;
  /** Display name for the room. Defaults to the zone device's area, then
   *  the device's own name. */
  name?: string;
  /** Compact mode locks the tile (no expand-on-tap). */
  compact?: boolean;
  /** Visual variant. Defaults to `tile`. */
  variant?: ComfortBandCardVariant;
}
