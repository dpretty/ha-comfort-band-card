/**
 * `<comfort-band-schedule-tab>` — Schedule tab content.
 *
 * **v0.9.0**: list-first editor. The chart (`<comfort-band-schedule-chart>`)
 * is now a read-only visualization. The list below it is the primary
 * editor: each row has explicit Edit + Delete buttons, plus an "Add a
 * change" button in the toolbar above the list. A row's Delete asks for
 * inline confirmation (no more long-press surprise from v0.8.x).
 *
 * **#33**: above the chart, the range in force now, from the integration's
 * entities; **#47**: why it differs from the schedule's, where an entity
 * shows it, and the schedule's next change. While this list is the one in
 * force (the active profile's, not empty, and not while the room follows a
 * shared schedule), a now marker on the chart and its current change marked
 * "Current". A change that repeats the range before it is marked "Same as
 * before". The list reads first: Add, Edit and Delete sit behind "Edit
 * schedule".
 *
 * Workflow:
 *   1. On mount, open a `comfort_band/subscribe_schedule` subscription for
 *      the active (zone, profile). The backend sends the current state
 *      immediately, then one event per future change — from any source.
 *   2. Render the read-only chart visualization + the list, read-only
 *      until "Edit schedule" (and again after "Done").
 *   3. In edit mode: user clicks Add → dialog (inline) seeded with sensible
 *      defaults. User clicks Edit or taps a row → dialog seeded with that
 *      row. User clicks Delete → inline confirm row replaces the normal row.
 *   4. All edits persist via `comfort_band.set_schedule` (full schedule
 *      replacement — atomic and simpler than per-transition mutations).
 *      The subscription delivers the echo, so two cards on different
 *      dashboards stay in sync without polling.
 *
 * The list is one room's and one profile's. A change of the active profile
 * (#46), or of the tab's `zone` (#49, the card's config edited while it's
 * open), puts it away and loads the other's; a change being made to it is
 * dropped, and said so.
 */

import { LitElement, html, css, nothing } from 'lit';
import type { PropertyValues } from 'lit';
import { repeat } from 'lit/directives/repeat.js';
import { customElement, property, state } from 'lit/decorators.js';
import '../schedule-chart.js';
import '../transition-edit-dialog.js';
import type { TransitionEditDialog } from '../transition-edit-dialog.js';
import {
  findActiveProfileEntity,
  profileManagerExists,
  profileSelectReadable,
  type ZoneEntities,
} from '../helpers.js';
import {
  currentIndex,
  minutesOfDay,
  nextChangeLineParts,
  nowLineParts,
  type LinePart,
  ownScheduleInForce,
  sameAsBefore,
  sharedScheduleName,
} from '../schedule-now.js';
import { parseTime } from '../schedule-chart.js';
import { follow } from '../follow.js';
import { refusalWords, setSchedule, subscribeSchedule } from '../services.js';
import { bandText, degrees, formatClock } from '../now-status.js';
import type { HomeAssistant, ProfileSchedule, Transition, UnsubscribeFunc } from '../types.js';
import { tokens } from '../styles.js';
import { readRoom } from '../room-status.js';

/** Compare transitions by `at` numerically (minutes-since-midnight) so a
 *  non-zero-padded `at` ever produced by an external integration sorts
 *  correctly — `"9:00"` would rank after `"10:00"` under localeCompare. */
function compareTransitions(a: Transition, b: Transition): number {
  return parseTime(a.at) - parseTime(b.at);
}

function sameList(a: Transition[], b: Transition[]): boolean {
  return (
    a.length === b.length &&
    a.every((t, i) => t.at === b[i]!.at && t.low === b[i]!.low && t.high === b[i]!.high)
  );
}

const SLOT_MINUTES = 15;
const DAY_MINUTES = 24 * 60;

/** Pick the first unoccupied 15-min slot after the latest existing transition,
 *  wrapping past midnight if needed; falls back to 06:00 for an empty schedule.
 *  Ensures the Add dialog never opens with a default `at` that collides with
 *  an existing transition (the save handler would otherwise reject it). */
function nextDefaultTime(transitions: Transition[]): string {
  if (transitions.length === 0) return '06:00';
  const taken = new Set(transitions.map((t) => parseTime(t.at)));
  const latest = Math.max(...taken);
  // Try slots starting one step after the latest, wrapping at midnight.
  // 96 slots in a day → bounded loop, guaranteed termination.
  for (let i = 1; i <= DAY_MINUTES / SLOT_MINUTES; i++) {
    const mins = (latest + i * SLOT_MINUTES) % DAY_MINUTES;
    if (!taken.has(mins)) return formatHHMM(mins);
  }
  // Schedule is full of every 15-min slot (96 entries). Vanishingly unlikely
  // but degrade gracefully — the dialog's validator will reject the duplicate.
  return formatHHMM((latest + SLOT_MINUTES) % DAY_MINUTES);
}

function formatHHMM(mins: number): string {
  const h = Math.floor(mins / 60);
  const m = mins % 60;
  return `${h.toString().padStart(2, '0')}:${m.toString().padStart(2, '0')}`;
}

type Mode = 'list' | 'add' | 'edit';

@customElement('comfort-band-schedule-tab')
export class ComfortBandScheduleTab extends LitElement {
  @property({ attribute: false }) public hass?: HomeAssistant;
  @property({ type: String }) public zone = '';
  /** The zone's entities, for what's in force now. */
  @property({ attribute: false }) public entities?: ZoneEntities;
  /** Whether the list shows its Add, Edit and Delete. */
  @state() private _editingList = false;
  /** The time "now" is shown for: moved on with each update from HA, and
   *  at each minute. */
  @state() private _now = Date.now();
  private _clock: ReturnType<typeof setTimeout> | null = null;
  /** Whether a schedule sets this room's range, as last read: kept while
   *  it can't be (HA leaves the attribute out while the sensor is
   *  unavailable, as on a reload of the integration), so the next change's
   *  place stays (#47 review). Null until read for the room shown. */
  private _scheduled: boolean | null = null;
  /** Which button takes focus once the list's mode has changed. */
  private _focusAfterMode: 'add' | 'edit' | null = null;

  @state() private _profile = '';
  /** The profile the list shown is for: none ('') while a change of
   *  profile (#46) or room (#49) loads the new list. */
  @state() private _listProfile = '';
  /** The room the list shown is for: none ('') while a change of room loads
   *  the new one's list (#49). */
  @state() private _listZone = '';
  /** Why a change wasn't saved: the active profile (#46), or the tab's room
   *  (#49), changed while it was being made, or its save failed (#148).
   *  Cleared when the next change starts, or the profile or room changes
   *  again. */
  @state() private _profileNotice: string | null = null;
  /** Whether the notice takes focus once it's on screen. */
  private _focusNotice = false;
  /** What had focus on the tab as this update began. */
  private _focused: HTMLElement | null = null;
  @state() private _transitions: Transition[] = [];
  /** The list HA holds, as far as the card knows: the last it sent, or has
   *  accepted from here since. Put back when a save fails. */
  private _held: Transition[] = [];
  /** The tab's saves that HA hasn't sent back or answered, oldest first. Its
   *  list for one lacks those after it, so the newest stays on screen until
   *  then, and the next save is built on it (#161). */
  private _sent: Transition[][] = [];
  /** How many times HA has sent the list. */
  private _heard = 0;
  @state() private _loading = false;
  /** Why the schedule couldn't be loaded, shown in its place. */
  @state() private _error: string | null = null;
  @state() private _mode: Mode = 'list';
  @state() private _editing: Transition | null = null;
  /** `at` of the row currently showing the inline delete-confirm UI. Cleared
   *  by Cancel, by Confirm (before the write), by Done, by a form opening,
   *  by a change of profile or room (`_dropChange`), by a failed save, or
   *  automatically in `willUpdate` when a remote write echoes back without
   *  the targeted row. */
  @state() private _confirmingDeleteAt: string | null = null;
  /** The Add form's starting values, built once when Add is pressed. The
   *  form starts over whenever it's given a new object, so one built on each
   *  render would undo what's typed at each update from HA and at each
   *  minute (#33 review). Plain, not @state: set it BEFORE `_mode = 'add'`,
   *  which renders. */
  private _adding: Transition | null = null;
  /** Re-query-by-key trigger descriptor — restored on dismiss so keyboard
   *  users don't get yanked to body. Storing a *descriptor* (rather than a
   *  DOM reference) survives the row's DOM being recreated by the
   *  list re-render after a save / cancel — a DOM ref would be disconnected
   *  by then and `focus()` would silently no-op. */
  private _focusTrigger:
    | { kind: 'add' }
    | { kind: 'row'; at: string; button?: 'edit' | 'delete' }
    | null = null;
  /** What stops following HA's schedule, while it's followed. */
  private _unsub?: UnsubscribeFunc;

  public static override styles = [
    tokens,
    css`
      :host {
        display: block;
        padding: var(--cb-gap-md);
      }
      .header {
        display: flex;
        align-items: baseline;
        justify-content: space-between;
        margin-bottom: var(--cb-gap-sm);
      }
      .profile-label {
        font-size: 13px;
        color: var(--cb-text-secondary);
        overflow-wrap: anywhere;
      }
      .loading,
      .error {
        text-align: center;
        padding: var(--cb-gap-lg);
        color: var(--cb-text-secondary);
        font-size: 13px;
      }
      .error {
        color: var(--error-color, #b71c1c);
        /* HA's reason can hold a long name (#146). */
        overflow-wrap: anywhere;
      }
      .list-toolbar {
        display: flex;
        justify-content: flex-end;
        margin: var(--cb-gap-md) 0 var(--cb-gap-sm);
      }
      .list {
        list-style: none;
        padding: 0;
        margin: 0;
        display: flex;
        flex-direction: column;
        gap: 4px;
      }
      .row {
        display: flex;
        /* A row with its tags and buttons wraps on a phone rather than
           widening the dialog. */
        flex-wrap: wrap;
        align-items: center;
        gap: var(--cb-gap-sm);
        font-size: 13px;
        padding: 8px 8px;
        border-radius: 6px;
        /* Explicit color — without this, .list li inherits the host's
           ambient color which in HA dark theme can resolve dark-on-dark.
           The v0.8.x bug. */
        color: var(--cb-text-primary);
        cursor: pointer;
      }
      .row:hover,
      .row:focus-visible {
        background: var(--cb-track-bg);
        outline: none;
      }
      .row:focus-visible {
        outline: 2px solid var(--cb-accent, var(--primary-color, #03a9f4));
        outline-offset: 1px;
      }
      .row .at {
        font-variant-numeric: tabular-nums;
        font-weight: 500;
        color: var(--cb-text-primary);
        min-width: 48px;
      }
      .row .band {
        color: var(--cb-text-secondary);
        flex: 1;
        white-space: nowrap;
      }
      .row .actions {
        display: flex;
        gap: 4px;
        margin-inline-start: auto;
      }
      .row.confirm {
        background: var(--cb-track-bg);
        cursor: default;
      }
      .row.confirm .confirm-text {
        flex: 1;
        color: var(--cb-text-primary);
      }
      /* Buttons — copied from transition-edit-dialog.ts conventions so the
         list buttons match the dialog buttons visually. */
      .button {
        font: inherit;
        font-size: 13px;
        padding: 6px 12px;
        /* WCAG 2.5.5: 44×44 minimum touch target on action buttons. */
        min-height: 44px;
        border-radius: var(--cb-radius-pill);
        border: 1px solid transparent;
        cursor: pointer;
      }
      .button:focus-visible {
        outline: 2px solid var(--cb-accent, var(--primary-color, #03a9f4));
        outline-offset: 1px;
      }
      .button.primary {
        background: var(--primary-color, #03a9f4);
        color: var(--text-primary-color, #ffffff);
      }
      .button.secondary {
        background: transparent;
        border-color: var(--divider-color, #cccccc);
        color: var(--cb-text-primary);
      }
      .button.danger {
        background: transparent;
        color: var(--error-color, #b71c1c);
        border-color: var(--divider-color, #cccccc);
      }
      /* Each two lines' height, whether its words take one or two, so a
         reason coming or going, or a time changing, as HA updates doesn't
         move the chart and list below (#47; as the Now tab's status, #55).
         Its own line height, so two lines are exactly that in any engine. */
      .now-line,
      .next-change {
        line-height: 1.35;
        min-height: 2.7em;
      }
      .now-line {
        font-size: 14px;
        color: var(--cb-text-primary);
      }
      /* A time or a range kept on one line (#66). */
      .whole {
        white-space: nowrap;
      }
      .next-change {
        font-size: 13px;
        color: var(--cb-text-secondary);
      }
      .profile-notice {
        margin-bottom: var(--cb-gap-sm);
        /* A profile's name can be long and unbroken. */
        overflow-wrap: anywhere;
        padding: var(--cb-gap-sm);
        border-radius: 6px;
        background: var(--cb-track-bg);
        color: var(--cb-text-primary);
        font-size: 13px;
        line-height: 1.35;
      }
      .shared-note {
        margin-top: 4px;
        font-size: 12px;
        line-height: 1.35;
        color: var(--cb-text-secondary);
      }
      .list-toolbar {
        gap: var(--cb-gap-sm);
      }
      /* Read first: rows aren't buttons until "Edit schedule". */
      .row.read {
        cursor: default;
      }
      .row.read:not(.current):hover {
        background: none;
      }
      .row.current {
        box-shadow: inset 3px 0 0 var(--cb-accent, var(--primary-color, #03a9f4));
        background: var(--cb-track-bg);
      }
      /* The bar at the row's start, in right-to-left too (#109). */
      .row.current:dir(rtl) {
        box-shadow: inset -3px 0 0 var(--cb-accent, var(--primary-color, #03a9f4));
      }
      /* On the highlight, secondary text would be too faint. */
      .row.current .band,
      .row.current .tag {
        color: var(--cb-text-primary);
      }
      .tag {
        flex: none;
        padding: 2px 8px;
        border-radius: var(--cb-radius-pill);
        border: 1px solid var(--divider-color, #cccccc);
        font-size: 11px;
        color: var(--cb-text-secondary);
      }
      .tag.current {
        border-color: var(--cb-accent, var(--primary-color, #03a9f4));
        color: var(--cb-text-primary);
      }
      .empty {
        text-align: center;
        padding: var(--cb-gap-lg);
        color: var(--cb-text-secondary);
        font-size: 13px;
      }
    `,
  ];

  protected override willUpdate(changed: PropertyValues<this>): void {
    this._focused = (this.shadowRoot?.activeElement as HTMLElement | null | undefined) ?? null;
    if (changed.has('hass')) this._now = Date.now();
    if (changed.has('zone')) this._scheduled = null;
    if (this.hass && this.entities) {
      const scheduled = readRoom(this.hass, this.entities).scheduled;
      if (scheduled !== null) this._scheduled = scheduled;
    }
    // A new change starting puts the last one's notice away.
    const m = changed as Map<PropertyKey, unknown>;
    if (
      (m.has('_mode') && this._mode !== 'list') ||
      (m.has('_confirmingDeleteAt') && this._confirmingDeleteAt !== null)
    ) {
      this._profileNotice = null;
    }
    if (changed.has('hass') && this.hass && this._profile === '') {
      this._profile = readActiveProfile(this.hass) ?? 'home';
      this._subscribe();
    }
    // Auto-clear the inline delete-confirm if a remote write removed the
    // targeted row out from under us. Without this guard, Confirm would
    // attempt to write `next = _transitions.filter(...)` against a list that
    // already excluded the target → no-op write (mostly harmless) but the
    // confirm UI stays visible against a row that no longer exists.
    //
    // `changed.has(...)` is cast against `keyof this` because Lit's
    // PropertyValues<this> doesn't include private `_`-prefixed fields in
    // the public `keyof` set; the cast is the documented escape hatch.
    if (
      (changed as Map<PropertyKey, unknown>).has('_transitions') &&
      this._confirmingDeleteAt !== null &&
      !this._transitions.some((t) => t.at === this._confirmingDeleteAt)
    ) {
      this._confirmingDeleteAt = null;
    }
  }

  protected override updated(changed: PropertyValues<this>): void {
    const next = changed.has('hass') && this.hass ? readActiveProfile(this.hass) : null;
    const newProfile = next && next !== this._profile ? next : null;
    // The tab's first room isn't a change of room (#49).
    const newRoom = changed.has('zone') && changed.get('zone') !== undefined;
    if (newProfile || newRoom) {
      // What the notice said was about the list before.
      this._profileNotice = null;
      // A change being made is to the list on screen, the old profile's or
      // room's: saving it would write that list to this one (#46, #49).
      if (this._mode !== 'list' || this._confirmingDeleteAt !== null) {
        this._dropChange(newRoom ? ROOM_CHANGED : notSaved(this._listProfile, newProfile!));
      }
      if (newProfile) this._profile = newProfile;
      // Nor is the old list left on screen to start a change on: the tab
      // shows the new one's loading instead (#46 review).
      this._transitions = [];
      this._held = [];
      this._sent = [];
      this._listProfile = '';
      this._listZone = '';
      this._resubscribe();
    }
    if (this._focusNotice) {
      const notice = this.shadowRoot?.querySelector<HTMLElement>('.profile-notice');
      if (notice) {
        this._focusNotice = false;
        notice.focus();
      }
    }
    // When the inline confirm appears, focus the Cancel button (safe
    // default per WCAG / HIG conventions for destructive actions). Doing
    // this in `updated()` ensures the new DOM is attached before we focus.
    if (
      (changed as Map<PropertyKey, unknown>).has('_confirmingDeleteAt') &&
      this._confirmingDeleteAt !== null
    ) {
      const cancel = this.shadowRoot?.querySelector<HTMLButtonElement>(
        'li.row.confirm .button.secondary',
      );
      cancel?.focus();
    }
    // The button pressed is gone once the mode changes: focus goes to the
    // one in its place.
    if (this._focusAfterMode) {
      const which = this._focusAfterMode;
      this._focusAfterMode = null;
      this.shadowRoot
        ?.querySelector<HTMLButtonElement>(
          which === 'add' ? '.list-toolbar .button.primary' : '.list-toolbar .button.secondary',
        )
        ?.focus();
    }
    // Focus lost as the list was drawn goes back (#158). It doesn't scroll
    // there: the user can have scrolled on, and another card changed the list.
    const was = this._focused;
    if (was && !this.shadowRoot?.activeElement) {
      if (was.isConnected) {
        // Its row was moved, as another card moved a change past it.
        was.focus({ preventScroll: true });
      } else {
        // Its change has gone: to Add, as when it's deleted here, unless
        // `_restoreFocus`, which comes first, has sent focus elsewhere.
        void this.updateComplete.then(() => {
          if (this.shadowRoot?.activeElement) return;
          this.shadowRoot
            ?.querySelector<HTMLElement>('.list-toolbar button.primary')
            ?.focus({ preventScroll: true });
        });
      }
    }
  }

  private _onEditSchedule = () => {
    this._editingList = true;
    this._focusAfterMode = 'add';
  };

  private _onDoneEditing = () => {
    this._editingList = false;
    this._confirmingDeleteAt = null;
    this._focusAfterMode = 'edit';
  };

  public override connectedCallback(): void {
    super.connectedCallback();
    // "Now" moves on with the clock too, at each minute.
    this._now = Date.now();
    this._tick();
    // Re-subscribe after a DOM detach/reattach (e.g. switching dashboard
    // tabs). `willUpdate`'s `_profile === ''` guard doesn't fire here
    // because `_profile` is already set from the prior mount. On the very
    // first mount this is a no-op: `_profile` is still the empty string
    // (falsy), so willUpdate owns the initial subscribe.
    if (this.hass && this.zone && this._profile && !this._unsub) {
      this._subscribe();
    }
  }

  /** Moves "now" on at the next minute, and again at each after it. */
  private _tick(): void {
    this._clock = setTimeout(
      () => {
        this._now = Date.now();
        this._tick();
      },
      60_000 - (Date.now() % 60_000),
    );
  }

  public override disconnectedCallback(): void {
    if (this._clock !== null) clearTimeout(this._clock);
    this._clock = null;
    this._unsubscribe();
    super.disconnectedCallback();
  }

  private _subscribe(): void {
    const hass = this.hass;
    if (!hass || !this.zone || !this._profile) {
      // Defensive: a misconfigured or torn-down element should never sit
      // in the "Loading…" state. Callers always check these conditions
      // before us, so this branch is unreachable in practice.
      this._loading = false;
      return;
    }
    // Off the page, Lit still runs an update: one waiting as the tab left,
    // or one for a `hass` given since. HA can do either as it hides a card
    // (#144). Nothing would close a subscription opened now. Back on the
    // page, `connectedCallback` subscribes.
    if (!this.isConnected) return;
    const zone = this.zone;
    const profile = this._profile;
    // Only show the loading state when we have nothing to display: back on
    // the page, the data stays so the tab doesn't flash empty. A change of
    // profile or room has emptied it already, so the new one loads (#46,
    // #49).
    if (this._transitions.length === 0) this._loading = true;
    this._error = null;
    this._unsub = follow<ProfileSchedule | null>(
      hass.connection,
      (event) => subscribeSchedule(hass, { zone, profile }, event),
      {
        event: (schedule) => {
          this._listZone = zone;
          this._listProfile = profile;
          // Sort defensively — the backend normalises and sorts on every
          // write, but the WS payload type is `Transition[]` with no order
          // guarantee, and the list view below renders straight from this
          // array.
          this._held = schedule?.baseline ? [...schedule.baseline].sort(compareTransitions) : [];
          this._heard++;
          // One of the tab's own saves, back from HA: done, and any before
          // it. HA can take seconds more to answer, as it acts on the list
          // first, and another card's change is to show in that time.
          const i = this._sent.findIndex((sent) => sameList(sent, this._held));
          this._sent = this._sent.slice(i + 1);
          this._show();
          this._error = null;
          this._loading = false;
        },
        refused: (err) => {
          this._error = refusalWords('Failed to load schedule', err);
          this._loading = false;
        },
      },
    );
  }

  private _unsubscribe(): void {
    this._unsub?.();
    this._unsub = undefined;
  }

  private _resubscribe(): void {
    this._unsubscribe();
    this._subscribe();
  }

  // ----- list interaction handlers -----

  private _onAddClicked = () => {
    this._confirmingDeleteAt = null;
    this._focusTrigger = { kind: 'add' };
    this._adding = {
      at: nextDefaultTime(this._transitions),
      low: defaultLow(this._transitions),
      high: defaultHigh(this._transitions),
    };
    this._editing = null;
    this._mode = 'add';
  };

  private _openEdit(transition: Transition, source: 'row' | 'edit'): void {
    // A delete question up goes, as it does for another row's: left behind
    // the form, it would have nowhere to send focus back to (#158).
    this._confirmingDeleteAt = null;
    this._focusTrigger = {
      kind: 'row',
      at: transition.at,
      button: source === 'edit' ? 'edit' : undefined,
    };
    this._editing = transition;
    this._mode = 'edit';
  }

  private _onRowClicked = (transition: Transition) => (_event: Event) => {
    // Buttons inside the row stop propagation themselves; this fires only
    // when the row body (the span columns) is clicked.
    this._openEdit(transition, 'row');
  };

  private _onRowKeydown = (transition: Transition) => (event: KeyboardEvent) => {
    // Only handle keydown events that originated on the row itself — not on
    // an in-row button. Without this guard, pressing Enter on the focused
    // Delete button would bubble to the row's keydown listener, fire
    // `preventDefault()` first, and suppress the button's synthetic click
    // (so Delete would open the Edit dialog instead of the confirm).
    if (event.target !== event.currentTarget) return;
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      this._openEdit(transition, 'row');
      return;
    }
    if (event.key === 'Delete' || event.key === 'Backspace') {
      event.preventDefault();
      this._focusTrigger = { kind: 'row', at: transition.at };
      this._confirmingDeleteAt = transition.at;
    }
  };

  private _onEditClicked = (transition: Transition) => (event: Event) => {
    event.stopPropagation();
    this._openEdit(transition, 'edit');
  };

  private _onDeleteClicked = (transition: Transition) => (event: Event) => {
    event.stopPropagation();
    this._focusTrigger = { kind: 'row', at: transition.at, button: 'delete' };
    this._confirmingDeleteAt = transition.at;
  };

  private _onCancelDelete = (event: Event) => {
    event.stopPropagation();
    this._confirmingDeleteAt = null;
    // Defer focus restore until the re-render replaces the confirm row
    // with the regular row (which carries the `data-at` attribute we
    // query in `_restoreFocus`).
    this.updateComplete.then(() => this._restoreFocus());
  };

  private _onConfirmDelete = async (event: Event): Promise<void> => {
    event.stopPropagation();
    const at = this._confirmingDeleteAt;
    if (!at || !this.hass) return;
    this._confirmingDeleteAt = null;
    const next = this._transitions.filter((t) => t.at !== at);
    // As the row goes, not once HA answers: by then another question can be
    // up, with focus on its Cancel (#153).
    this.updateComplete.then(() => this._restoreFocus());
    await this._writeSchedule(next);
  };

  private _onConfirmKeydown = (event: KeyboardEvent) => {
    if (event.key === 'Escape') {
      event.preventDefault();
      this._confirmingDeleteAt = null;
      this.updateComplete.then(() => this._restoreFocus());
    }
  };

  // ----- dialog handlers -----

  /** Whether the change the form is on has gone from the list, as another
   *  card has moved or deleted it, say. Saving the form would add a second
   *  one (#159). The form stays, with what's typed, and says so. Another
   *  change that has since taken its time can't be told from it. */
  private _gone(event: Event): boolean {
    const on = this._editing;
    if (!on || this._transitions.some((t) => t.at === on.at)) return false;
    (event.target as TransitionEditDialog).refuse(GONE);
    return true;
  }

  private _onDialogSave = async (event: CustomEvent<{ transition: Transition }>): Promise<void> => {
    if (this._gone(event)) return;
    const incoming = event.detail.transition;
    const next: Transition[] = [];
    if (this._mode === 'edit' && this._editing) {
      // Replace by old `at` (so a time edit moves the transition cleanly).
      const oldAt = this._editing.at;
      for (const t of this._transitions) {
        if (t.at === oldAt) continue;
        if (t.at === incoming.at) continue; // collision: drop the existing one at the new time
        next.push(t);
      }
      next.push(incoming);
    } else {
      // Add new — drop any existing transition at the same time.
      for (const t of this._transitions) {
        if (t.at !== incoming.at) next.push(t);
      }
      next.push(incoming);
    }
    next.sort(compareTransitions);
    // Closed before the write, not after: a change of profile or room while
    // it's on its way mustn't be told as one that wasn't saved.
    this._exitDialogMode();
    await this._writeSchedule(next);
  };

  private _onDialogDelete = async (event: CustomEvent<{ at: string }>): Promise<void> => {
    if (this._gone(event)) return;
    const next = this._transitions.filter((t) => t.at !== event.detail.at);
    this._exitDialogMode();
    await this._writeSchedule(next);
  };

  private _onDialogCancel = () => {
    this._exitDialogMode();
  };

  /** Closes the form or the delete confirm without writing, and says why
   *  with `notice`: the active profile, or the room, changed while the
   *  change was being made. */
  private _dropChange(notice: string): void {
    this._profileNotice = notice;
    this._mode = 'list';
    this._editing = null;
    this._adding = null;
    this._confirmingDeleteAt = null;
    this._focusTrigger = null;
    this._focusNotice = true;
  }

  private _exitDialogMode(): void {
    this._mode = 'list';
    this._editing = null;
    this._adding = null;
    // Defer focus restore so the dialog's DOM is gone before we try to focus
    // the trigger — focusing a not-yet-attached element silently no-ops.
    this.updateComplete.then(() => this._restoreFocus());
  }

  private _restoreFocus(): void {
    const trigger = this._focusTrigger;
    this._focusTrigger = null;
    if (!trigger) return;
    const root = this.shadowRoot;
    if (!root) return;
    let target: HTMLElement | null = null;
    if (trigger.kind === 'add') {
      target = root.querySelector<HTMLElement>('.list-toolbar button.primary');
    } else {
      // `:` inside a quoted attribute-selector value is a literal; no escape
      // needed. `HH:MM` strings contain only digits and `:`, both of which
      // are safe in this context.
      const row = root.querySelector<HTMLElement>(`li.row[data-at="${trigger.at}"]`);
      if (row && trigger.button === 'edit') {
        target = row.querySelector<HTMLElement>('button.secondary');
      } else if (row && trigger.button === 'delete') {
        target = row.querySelector<HTMLElement>('button.danger');
      } else {
        target = row;
      }
    }
    // Fall back to the Add button when the originating row was deleted —
    // keeps focus visible somewhere sensible rather than dropping to body.
    target = target ?? root.querySelector<HTMLElement>('.list-toolbar button.primary');
    target?.focus();
  }

  /** Puts the newest save still waiting on screen, or with none, HA's list. */
  private _show(): void {
    this._transitions = this._sent[this._sent.length - 1] ?? this._held;
  }

  private async _writeSchedule(transitions: Transition[]): Promise<void> {
    if (!this.hass) return;
    // The list is written whole, so only to the room and profile it came
    // from. A change of either empties the list, so this shouldn't come
    // about: it's the backstop (#46, #49).
    if (this._listZone !== this.zone || this._listProfile !== this._profile) {
      this._profileNotice =
        this._listZone !== this.zone ? ROOM_CHANGED : notSaved(this._listProfile, this._profile);
      this._focusTrigger = null;
      this._focusNotice = true;
      return;
    }
    // Apply the optimistic update BEFORE the await so a rapidly-fired
    // second call reads the post-write state rather than the stale
    // pre-write snapshot. It stays until the subscription echoes it, or
    // HA answers.
    this._sent = [...this._sent, transitions];
    this._show();
    const heard = this._heard;
    try {
      await setSchedule(this.hass, {
        zone: this.zone,
        profile: this._profile,
        transitions,
      });
      // Not there: HA has sent it back, or accepted a later one, which has
      // this one's change in it, or the tab has gone to another profile or
      // room.
      const i = this._sent.indexOf(transitions);
      if (i < 0) return;
      this._sent = this._sent.slice(i + 1);
      // HA sends the list after each save, but not while it refuses to let
      // the tab follow it (#151).
      if (this._heard === heard) this._held = transitions;
      this._show();
    } catch (err) {
      // A later save stays on screen, or an earlier one if it's still
      // waiting. With neither, HA's list goes back, not the one before this
      // change, which can hold an earlier change that failed too (#148).
      this._sent = this._sent.filter((t) => t !== transitions);
      this._show();
      // A form open on a change that's no longer in the list closes. Moved
      // from 12:00 to 09:00, say, the change is back at 12:00, and the form
      // has nothing to save over (#153).
      const on = this._editing;
      const listed = this._transitions.some(
        (t) => t.at === on?.at && t.low === on.low && t.high === on.high,
      );
      if (on && !listed) {
        this._mode = 'list';
        this._editing = null;
      }
      this._profileNotice = refusalWords('Failed to save schedule', err);
      // The rows may have moved under a delete question still up.
      this._confirmingDeleteAt = null;
      this._focusTrigger = null;
      this._focusNotice = true;
      // Told in the same words as the last, with nothing else changed, it
      // would take focus only at the tab's next update (#158).
      this.requestUpdate();
    }
  }

  protected override render() {
    if (!this.hass) return nothing;

    if (this._mode === 'add' || this._mode === 'edit') {
      const seed = this._mode === 'edit' ? this._editing : this._adding;
      return html`
        <transition-edit-dialog
          .transition=${seed}
          .isNew=${this._mode === 'add'}
          @dialog-save=${this._onDialogSave}
          @dialog-cancel=${this._onDialogCancel}
          @dialog-delete=${this._onDialogDelete}
        ></transition-edit-dialog>
      `;
    }

    const inForce = this._listInForce();
    return html`
      ${this._renderHeader()}
      ${this._profileNotice
        ? html`<div class="profile-notice" role="status" tabindex="-1">${this._profileNotice}</div>`
        : nothing}
      ${this._renderNow()}
      ${this._loading
        ? html`<div class="loading">Loading schedule…</div>`
        : this._error
          ? html`<div class="error" role="alert">${this._error}</div>`
          : html`
              <comfort-band-schedule-chart
                .transitions=${this._transitions}
                .now=${inForce ? minutesOfDay(this._now, this.hass) : null}
              ></comfort-band-schedule-chart>
              <div class="list-toolbar">
                ${this._editingList
                  ? html`<button class="button primary" @click=${this._onAddClicked}>
                        + Add a change
                      </button>
                      <button class="button secondary" @click=${this._onDoneEditing}>Done</button>`
                  : html`<button class="button secondary" @click=${this._onEditSchedule}>
                      Edit schedule
                    </button>`}
              </div>
              ${this._renderList(inForce)}
            `}
    `;
  }

  /**
   * Which profile's schedule this is, named as typed, where profiles are set
   * up: the profile the list on screen is for, so nothing while one loads
   * (#46). Where the profile select can't be read when the tab opens, that's
   * the profile the tab falls back to; if it can't be read later, it's the
   * last one read.
   * Not "the room follows it": with no schedule of its own in the active
   * profile, a room follows the default profile's.
   */
  private _renderHeader() {
    if (!this.hass || !this._listProfile || !profileManagerExists(this.hass)) return nothing;
    return html`<div class="header">
      <span class="profile-label">Schedule: ${this._listProfile}</span>
    </div>`;
  }

  /**
   * Whether this list is the one in force: the room's own schedule (not a
   * shared one) for the active profile, with changes in it (without, the
   * room follows the default profile's schedule, or its own range). Where
   * the profile select can't be read, the list shown may not be the active
   * profile's, so it's only taken as in force without a profile manager at
   * all. While a change of profile or room loads the new list, there's
   * none on screen.
   */
  private _listInForce(): boolean {
    if (!this.hass || !this.entities || this._transitions.length === 0) return false;
    if (ownScheduleInForce(this.hass, this.entities) !== true) return false;
    const entity = findActiveProfileEntity(this.hass);
    const state = entity ? this.hass.states[entity] : undefined;
    if (profileSelectReadable(state)) return state!.state === this._listProfile;
    return !profileManagerExists(this.hass);
  }

  /** The range in force now, from the integration's entities, and why it
   *  differs from the schedule's where that can be told; the schedule's
   *  next change, where a schedule sets the range (its place kept while its
   *  words, or whether a schedule sets the range, can't be read); and
   *  whether the room follows a shared schedule. */
  private _renderNow() {
    if (!this.hass || !this.entities) return nothing;
    const line = nowLineParts(this.hass, this.entities, this._now);
    const scheduled = this._scheduled === true;
    const next = scheduled ? nextChangeLineParts(this.hass, this.entities, this._now) : null;
    const following = ownScheduleInForce(this.hass, this.entities) === false;
    const shared = sharedScheduleName(this.hass, this.entities);
    return html`
      <div class="now-line">${line ? wholeParts(line) : nothing}</div>
      ${scheduled
        ? html`<div class="next-change">${next ? wholeParts(next) : nothing}</div>`
        : nothing}
      ${following
        ? html`<div class="shared-note">
            This room follows ${shared ? `“${shared}”, a shared schedule` : 'a shared schedule'}.
            The changes below are this room’s own, not the ones in force.
          </div>`
        : nothing}
    `;
  }

  private _renderList(inForce: boolean) {
    if (this._transitions.length === 0) {
      return html`<div class="empty">
        ${this._editingList
          ? 'No changes yet. Use “Add a change” to create one.'
          : 'No changes yet.'}
      </div>`;
    }
    // Only this list's own change is marked, and only while it's in force.
    const current = inForce
      ? currentIndex(this._transitions, minutesOfDay(this._now, this.hass))
      : null;
    const same = sameAsBefore(this._transitions);
    return html`
      <ul class="list" role="list">
        ${repeat(
          this._transitions,
          // By its time, so a change keeps its own row, and focus with it,
          // as others come and go (#158).
          (t) => t.at,
          (t, i) =>
            this._confirmingDeleteAt === t.at
              ? this._renderConfirmRow(t)
              : this._editingList
                ? this._renderRow(t, i === current, same[i])
                : this._renderReadRow(t, i === current, same[i]),
        )}
      </ul>
    `;
  }

  private _tags(current: boolean, same: boolean) {
    return html`${current ? html`<span class="tag current">Current</span>` : nothing}
    ${same ? html`<span class="tag same">Same as before</span>` : nothing}`;
  }

  private _renderReadRow(t: Transition, current: boolean, same: boolean) {
    return html`
      <li
        class="row read ${current ? 'current' : ''}"
        role="listitem"
        data-at=${t.at}
        aria-current=${current ? 'true' : nothing}
      >
        <span class="at">${formatClock(t.at, this.hass)}</span>
        <span class="band">${bandText(t)}</span>
        ${this._tags(current, same)}
      </li>
    `;
  }

  private _renderRow(t: Transition, current: boolean, same: boolean) {
    const at = formatClock(t.at, this.hass);
    const ariaLabel = [
      `Edit the ${at} change, ${degrees(t.low)} to ${degrees(t.high)} degrees`,
      current ? 'current' : '',
      same ? 'same as before' : '',
    ]
      .filter(Boolean)
      .join(', ');
    return html`
      <li
        class="row ${current ? 'current' : ''}"
        role="listitem"
        tabindex="0"
        data-at=${t.at}
        aria-label=${ariaLabel}
        aria-current=${current ? 'true' : nothing}
        @click=${this._onRowClicked(t)}
        @keydown=${this._onRowKeydown(t)}
      >
        <span class="at">${at}</span>
        <span class="band">${bandText(t)}</span>
        ${this._tags(current, same)}
        <span class="actions">
          <button
            class="button secondary"
            aria-label="Edit the ${at} change"
            @click=${this._onEditClicked(t)}
          >
            Edit
          </button>
          <button
            class="button danger"
            aria-label="Delete the ${at} change"
            @click=${this._onDeleteClicked(t)}
          >
            Delete
          </button>
        </span>
      </li>
    `;
  }

  private _renderConfirmRow(t: Transition) {
    const question = `Delete the ${formatClock(t.at, this.hass)} change?`;
    return html`
      <li
        class="row confirm"
        role="alertdialog"
        aria-label=${question}
        @keydown=${this._onConfirmKeydown}
      >
        <span class="confirm-text">${question}</span>
        <span class="actions">
          <button class="button secondary" @click=${this._onCancelDelete}>Cancel</button>
          <button class="button danger" @click=${this._onConfirmDelete}>Delete</button>
        </span>
      </li>
    `;
  }
}

/** A line's parts, those to keep whole in a span that doesn't wrap (#66).
 *  The words are the line's, unchanged. Between two whole parts, a `<wbr>`
 *  lets the line break: the second starts with its space (" → 18–22°"),
 *  which a break there leaves out. */
function wholeParts(parts: LinePart[]) {
  return parts.map((p, i) =>
    typeof p === 'string'
      ? p
      : typeof parts[i - 1] === 'object'
        ? html`<wbr /><span class="whole">${p.whole}</span>`
        : html`<span class="whole">${p.whole}</span>`,
  );
}

/** The active profile's name, or null without a profile manager or while
 *  its select can't be read: its own "unavailable" and "unknown" aren't
 *  profiles to subscribe or write to (#46). A live select carries
 *  `default_profile`, so with it they're profiles actually named that. */
function readActiveProfile(hass: HomeAssistant): string | null {
  const entity = findActiveProfileEntity(hass);
  if (!entity) return null;
  const state = hass.states[entity];
  if (!state) return null;
  const own = state.state === 'unavailable' || state.state === 'unknown';
  if (own && state.attributes.default_profile === undefined) return null;
  return state.state;
}

/** Why a change to `from`'s schedule wasn't saved. */
function notSaved(from: string, to: string): string {
  return `The active profile is “${to}”, so your change to the “${from}” schedule wasn’t saved.`;
}

/** Why a change wasn't saved: the card is now for another room (#49). */
const ROOM_CHANGED = 'This card now shows a different room, so your change wasn’t saved.';

/** Why the form can't be saved: its change isn't in the list (#159). */
const GONE =
  'This change isn’t in the schedule now. It may have been moved or deleted somewhere else. Cancel to see the schedule.';

function defaultLow(transitions: Transition[]): number {
  if (transitions.length === 0) return 19;
  return transitions[transitions.length - 1].low;
}

function defaultHigh(transitions: Transition[]): number {
  if (transitions.length === 0) return 22;
  return transitions[transitions.length - 1].high;
}

declare global {
  interface HTMLElementTagNameMap {
    'comfort-band-schedule-tab': ComfortBandScheduleTab;
  }
}
