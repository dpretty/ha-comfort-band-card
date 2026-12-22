/**
 * `<transition-edit-dialog>` — inline form for adding or editing a single
 * schedule transition.
 *
 * Renders inside the schedule-tab (not its own modal) — the parent modal
 * already owns the `<dialog>` element; nesting modals causes z-index pain
 * and is awkward for keyboard focus. This element is a controlled form:
 *   - Set `transition` to the row being edited (or null to add new).
 *   - Listens for `save` / `cancel` / `delete` button clicks; emits
 *     `dialog-save` { transition } / `dialog-cancel` / `dialog-delete` { at }.
 *     The tab answers with `refuse()` where it can't do it.
 */

import { LitElement, html, css } from 'lit';
import { customElement, property, query, state } from 'lit/decorators.js';
import { keyed } from 'lit/directives/keyed.js';
import { errorBox, errorBoxStyles } from './error-box.js';
import type { Transition } from './types.js';
import { tokens } from './styles.js';

@customElement('transition-edit-dialog')
export class TransitionEditDialog extends LitElement {
  @property({ type: Object }) public transition: Transition | null = null;
  /** True when adding a new transition; false when editing existing. */
  @property({ type: Boolean }) public isNew = false;

  @state() private _at = '06:00';
  @state() private _low = 19;
  @state() private _high = 22;
  /** Why the form can't be saved or deleted from, numbered so that the same
   *  words again are a new node, and so said again to screen readers (as the
   *  dialog's refusals, #53). */
  @state() private _error: { words: string; n: number } | null = null;
  private _errors = 0;

  @query('input[name="at"]') private _atInput?: HTMLInputElement;
  @query('.end') private _end?: HTMLElement;

  public static override styles = [
    tokens,
    errorBoxStyles,
    css`
      :host {
        display: block;
        padding: var(--cb-gap-md);
        /* See modal.ts for why we avoid --ha-card-background here:
           per-card theme overrides (e.g. a transparent floorplan
           overlay) would otherwise make this nested dialog unreadable. */
        background: var(--card-background-color, var(--primary-background-color, #ffffff));
        color: var(--cb-text-primary);
        border-radius: var(--cb-radius-card);
        /* color-scheme: light dark inherited from tokens; tells the
           browser to use dark-mode defaults for native form controls
           when the HA theme is dark. */
      }
      h3 {
        margin: 0 0 var(--cb-gap-md);
        font-size: 14px;
        font-weight: 500;
        color: var(--cb-text-primary);
      }
      label {
        display: flex;
        flex-direction: column;
        gap: 4px;
        margin-bottom: var(--cb-gap-md);
        font-size: 12px;
        /* Bumped from secondary → primary; the secondary contrast was
           too low against HA's dark dialog bg in real-world testing. */
        color: var(--cb-text-primary);
      }
      /* 44px tall (WCAG 2.5.5), and 16px type: iOS zooms the page into a
         field set smaller when it's focused (#3). */
      input {
        font: inherit;
        font-size: 16px;
        min-height: 44px;
        box-sizing: border-box;
        padding: 8px;
        border: 1px solid var(--divider-color, #cccccc);
        border-radius: 6px;
        color: var(--cb-text-primary);
        background-color: var(
          --mdc-text-field-fill-color,
          var(--secondary-background-color, var(--card-background-color, #ffffff))
        );
        appearance: none;
        -webkit-appearance: none;
      }
      input::placeholder {
        color: var(--cb-text-secondary);
        opacity: 1;
      }
      input:focus-visible {
        outline: 2px solid var(--primary-color, #03a9f4);
        outline-offset: 1px;
      }
      .error {
        margin-bottom: var(--cb-gap-md);
      }
      /* Scrolled into view, room for the buttons' focus ring below them. */
      .end {
        scroll-margin-bottom: var(--cb-gap-md);
      }
      .actions {
        display: flex;
        justify-content: flex-end;
        gap: var(--cb-gap-sm);
      }
      .actions .spacer {
        flex: 1;
      }
      .button {
        font: inherit;
        padding: 6px 12px;
        /* WCAG 2.5.5: 44×44 minimum touch target on action buttons. */
        min-height: 44px;
        border-radius: var(--cb-radius-pill);
        border: 1px solid transparent;
        cursor: pointer;
        font-size: 13px;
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
    `,
  ];

  protected override willUpdate(changed: Map<string | number | symbol, unknown>): void {
    if (changed.has('transition') && this.transition) {
      this._at = this.transition.at;
      this._low = this.transition.low;
      this._high = this.transition.high;
      this._error = null;
    }
  }

  protected override firstUpdated(): void {
    queueMicrotask(() => this._atInput?.focus());
  }

  /** An error pushes the buttons down, out of view on a short screen: it's
   *  brought into view with them, as little as that takes (#160). */
  protected override updated(changed: Map<string | number | symbol, unknown>): void {
    if (changed.has('_error') && this._error) this._end?.scrollIntoView({ block: 'nearest' });
  }

  /** Says `why` the form can't be saved or deleted from. */
  public refuse(why: string): void {
    this._error = { words: why, n: ++this._errors };
  }

  private _onSave = () => {
    if (!this._validate()) return;
    this.dispatchEvent(
      new CustomEvent('dialog-save', {
        detail: { transition: { at: this._at, low: this._low, high: this._high } },
        bubbles: true,
        composed: true,
      }),
    );
  };

  private _onCancel = () => {
    this.dispatchEvent(new CustomEvent('dialog-cancel', { bubbles: true, composed: true }));
  };

  private _onDelete = () => {
    if (!this.transition) return;
    this.dispatchEvent(
      new CustomEvent('dialog-delete', {
        detail: { at: this.transition.at },
        bubbles: true,
        composed: true,
      }),
    );
  };

  private _validate(): boolean {
    if (!/^([01]\d|2[0-3]):[0-5]\d$/.test(this._at)) {
      this.refuse('Time must be HH:MM (24h, e.g. 06:00).');
      return false;
    }
    if (Number.isNaN(this._low) || Number.isNaN(this._high)) {
      this.refuse('Lowest and highest must be numbers.');
      return false;
    }
    if (this._low >= this._high) {
      this.refuse('Lowest must be below highest.');
      return false;
    }
    if (this._low < 10 || this._high > 35) {
      this.refuse('Temperatures must be between 10 °C and 35 °C.');
      return false;
    }
    this._error = null;
    return true;
  }

  protected override render() {
    return html`
      <h3>${this.isNew ? 'Add a change' : 'Edit this change'}</h3>
      <label>
        Time (HH:MM)
        <input
          name="at"
          type="text"
          inputmode="numeric"
          .value=${this._at}
          @input=${(e: Event) => (this._at = (e.target as HTMLInputElement).value)}
        />
      </label>
      <label>
        Lowest (°C)
        <input
          name="low"
          type="number"
          step="0.5"
          min="10"
          max="35"
          .value=${String(this._low)}
          @input=${(e: Event) => (this._low = parseFloat((e.target as HTMLInputElement).value))}
        />
      </label>
      <label>
        Highest (°C)
        <input
          name="high"
          type="number"
          step="0.5"
          min="10"
          max="35"
          .value=${String(this._high)}
          @input=${(e: Event) => (this._high = parseFloat((e.target as HTMLInputElement).value))}
        />
      </label>
      <div class="end">
        ${this._error ? keyed(this._error.n, errorBox(this._error.words)) : null}
        <div class="actions">
          ${this.isNew
            ? null
            : html`<button class="button danger" @click=${this._onDelete}>Delete</button>`}
          <div class="spacer"></div>
          <button class="button secondary" @click=${this._onCancel}>Cancel</button>
          <button class="button primary" @click=${this._onSave}>Save</button>
        </div>
      </div>
    `;
  }
}

declare global {
  interface HTMLElementTagNameMap {
    'transition-edit-dialog': TransitionEditDialog;
  }
}
