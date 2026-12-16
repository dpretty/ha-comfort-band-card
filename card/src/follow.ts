import type { HassConnection, UnsubscribeFunc } from './types.js';

/** HA's code for a command it doesn't know. As it starts, it answers before
 *  every integration has loaded, so one it will know can be refused. */
const UNKNOWN_COMMAND = 'unknown_command';

/** How long until a command HA doesn't know yet is sent again. */
export const ASK_AGAIN_MS = 5000;

/**
 * Keeps a subscription open until it's stopped: it's asked for again each
 * time the connection is back, and while HA is still starting (#151).
 * Returns what stops it.
 *
 * HA's websocket library would ask again by itself once the connection is
 * back, but if HA then refuses what it had accepted, no one's told. So
 * `subscribe` turns that off (`resubscribe: false`).
 *
 * `refused` is told why, each time HA refuses. What HA doesn't know yet is
 * asked for again until it does, so `event` can follow a `refused`.
 */
export function follow<T>(
  connection: HassConnection,
  subscribe: (event: (event: T) => void) => Promise<UnsubscribeFunc>,
  on: { event: (event: T) => void; refused: (err: unknown) => void },
): UnsubscribeFunc {
  /** The request in force: none once its connection is lost, or on stopping. */
  let current: symbol | null = null;
  let unsubscribe: UnsubscribeFunc | null = null;
  let again: ReturnType<typeof setTimeout> | undefined;

  const ask = async (): Promise<void> => {
    // Asked while the connection is down, an older library never sends it.
    // `ready` asks.
    if (connection.connected === false) return;
    const mine = Symbol();
    current = mine;
    try {
      const unsub = await subscribe((event) => {
        if (current === mine) on.event(event);
      });
      if (current !== mine) {
        // Stopped before HA answered.
        unsub();
        return;
      }
      unsubscribe = unsub;
    } catch (err) {
      if (current !== mine) return;
      if ((err as { code?: unknown } | null | undefined)?.code === UNKNOWN_COMMAND) {
        again = setTimeout(ask, ASK_AGAIN_MS);
      }
      on.refused(err);
    }
  };

  const lost = () => {
    clearTimeout(again);
    current = null;
    // HA's end went with the connection. Called once there's another, an
    // older library would close whatever has the same number on that.
    unsubscribe = null;
  };
  const ready = () => void ask();

  connection.addEventListener?.('disconnected', lost);
  connection.addEventListener?.('ready', ready);
  void ask();

  return () => {
    connection.removeEventListener?.('disconnected', lost);
    connection.removeEventListener?.('ready', ready);
    clearTimeout(again);
    current = null;
    unsubscribe?.();
    unsubscribe = null;
  };
}
