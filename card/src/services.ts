/**
 * Typed wrappers around the `comfort_band.*` services.
 *
 * Mirrors `custom_components/comfort_band/services.yaml`. Each call returns
 * the promise from `hass.callService` so callers can `await` for the round-trip.
 */

import type { HomeAssistant, ProfileSchedule, Transition, UnsubscribeFunc } from './types.js';

const DOMAIN = 'comfort_band';

/** HA's websocket library's code for a lost connection. */
const CONNECTION_LOST = 3;

/**
 * What failed, then why in HA's words, if it gives any: "Failed to save
 * schedule: Connection lost". HA's reason alone can say too little
 * ("Unknown command."). Its library refuses with a plain `{ code, message }`,
 * not an `Error`. For a lost connection, those are one level down, in
 * `error`; before HA 2026.11, it could be the code alone.
 */
export function refusalWords(failed: string, err: unknown): string {
  if (err === CONNECTION_LOST) return `${failed}: Connection lost`;
  const refusal = err as { message?: unknown; error?: { message?: unknown } } | null | undefined;
  for (const reason of [refusal?.message, refusal?.error?.message]) {
    if (typeof reason === 'string' && reason) return `${failed}: ${reason}`;
  }
  return `${failed}.`;
}

/** For `follow()`, which subscribes again after a lost connection. */
export function subscribeSchedule(
  hass: HomeAssistant,
  args: { zone: string; profile: string },
  callback: (schedule: ProfileSchedule | null) => void,
): Promise<UnsubscribeFunc> {
  return hass.connection.subscribeMessage<{ schedule: ProfileSchedule | null }>(
    (event) => callback(event.schedule),
    { type: 'comfort_band/subscribe_schedule', ...args },
    { resubscribe: false },
  );
}

export function setSchedule(
  hass: HomeAssistant,
  args: { zone: string; profile: string; transitions: Transition[] },
): Promise<unknown> {
  return hass.callService(DOMAIN, 'set_schedule', { ...args });
}

export function addTransition(
  hass: HomeAssistant,
  args: { zone: string; profile: string; at: string; low: number; high: number },
): Promise<unknown> {
  return hass.callService(DOMAIN, 'add_transition', { ...args });
}

export function updateTransition(
  hass: HomeAssistant,
  args: { zone: string; profile: string; at: string; low: number; high: number },
): Promise<unknown> {
  return hass.callService(DOMAIN, 'update_transition', { ...args });
}

export function removeTransition(
  hass: HomeAssistant,
  args: { zone: string; profile: string; at: string },
): Promise<unknown> {
  return hass.callService(DOMAIN, 'remove_transition', { ...args });
}

/** `until` (integration v0.25.0+) is an ISO time, as an alternative to `hours`. */
export function startOverride(
  hass: HomeAssistant,
  args: { zone: string; low?: number; high?: number; hours?: number; until?: string },
): Promise<unknown> {
  const data: Record<string, unknown> = { zone: args.zone };
  if (args.low !== undefined) data.low = args.low;
  if (args.high !== undefined) data.high = args.high;
  if (args.hours !== undefined) data.hours = args.hours;
  if (args.until !== undefined) data.until = args.until;
  return hass.callService(DOMAIN, 'start_override', data);
}

/** Whether the integration ends an override at a given time (v0.25.0+):
 *  from the fields HA says `start_override` takes, since that release added
 *  no entity to tell it by. */
export function overrideUntilSupported(hass: HomeAssistant): boolean {
  return hass.services?.[DOMAIN]?.start_override?.fields?.until !== undefined;
}

/** `low` / `high` (integration v0.25.0+) set the manual band as it ends. */
export function cancelOverride(
  hass: HomeAssistant,
  args: { zone: string; low?: number; high?: number },
): Promise<unknown> {
  const data: Record<string, unknown> = { zone: args.zone };
  if (args.low !== undefined) data.low = args.low;
  if (args.high !== undefined) data.high = args.high;
  return hass.callService(DOMAIN, 'cancel_override', data);
}

/** Whether the integration ends an override at a given time and puts the
 *  band back as one ends (v0.25.0+), which Undo needs (#25): from the fields
 *  HA says its services take. */
export function overrideEndsSupported(hass: HomeAssistant): boolean {
  const cancel = hass.services?.[DOMAIN]?.cancel_override?.fields;
  return overrideUntilSupported(hass) && cancel?.low !== undefined && cancel?.high !== undefined;
}

export function setProfile(hass: HomeAssistant, args: { profile: string }): Promise<unknown> {
  return hass.callService(DOMAIN, 'set_profile', { ...args });
}

export function createProfile(
  hass: HomeAssistant,
  args: { name: string; description?: string },
): Promise<unknown> {
  const data: Record<string, unknown> = { name: args.name };
  if (args.description !== undefined) data.description = args.description;
  return hass.callService(DOMAIN, 'create_profile', data);
}

export function cloneProfile(
  hass: HomeAssistant,
  args: { source: string; target: string; description?: string },
): Promise<unknown> {
  const data: Record<string, unknown> = { source: args.source, target: args.target };
  if (args.description !== undefined) data.description = args.description;
  return hass.callService(DOMAIN, 'clone_profile', data);
}

export function renameProfile(
  hass: HomeAssistant,
  args: { old: string; new: string },
): Promise<unknown> {
  return hass.callService(DOMAIN, 'rename_profile', { old: args.old, new: args.new });
}

export function deleteProfile(hass: HomeAssistant, args: { name: string }): Promise<unknown> {
  return hass.callService(DOMAIN, 'delete_profile', { name: args.name });
}

/** Comfort-feedback labels accepted by `comfort_band.record_feedback`. */
export type FeedbackLabel = 'too_hot' | 'just_right' | 'too_cold';

export function recordFeedback(
  hass: HomeAssistant,
  args: { zone: string; label: FeedbackLabel },
): Promise<unknown> {
  return hass.callService(DOMAIN, 'record_feedback', { zone: args.zone, label: args.label });
}
