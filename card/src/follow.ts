import type { HassConnection, UnsubscribeFunc } from './types.js';

/** HA's code for a command it doesn't know. As it starts, it answers before
 *  every integration has loaded, so one it will know can be refused. */
const UNKNOWN_COMMAND = 'unknown_command';

/** How long until a command HA doesn't know yet is sent again. */
export const ASK_AGAIN_MS = 5000;

/** How many of those refusals in a row go untold, with something of HA's on
 *  screen already: about a minute's, for HA to start in. */
export const UNTOLD = 12;

/**
 * Keeps a subscription open until it's stopped, through a lost connection
 * and HA restarting (#151). Returns what stops it.
 *
 * HA's websocket library subscribes again by itself once it's back, but
 * tells no one if HA refuses. So `subscribe` turns that off
 * (`resubscribe: false`), and this asks afresh each time.
 *
 * `refused` is told why HA refused. What HA doesn't know yet is asked for
 * again until it does, so `event` can follow a `refused`.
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
  let untold = 0;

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
      untold = UNTOLD;
    } catch (err) {
      if (current !== mine) return;
      if ((err as { code?: unknown } | null | undefined)?.code === UNKNOWN_COMMAND) {
        again = setTimeout(ask, ASK_AGAIN_MS);
        if (untold > 0) {
          untold--;
          return;
        }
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
