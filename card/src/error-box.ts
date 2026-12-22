/**
 * An error message, as Home Assistant's own alerts (`ha-alert`) look: the
 * words in the text colour, on a box tinted with the theme's error colour,
 * with an icon in that colour. The words were in the error colour, small,
 * and too faint: HA's is 4.29:1 on its light theme and 3.97:1 on its dark
 * one, where WCAG 1.4.3 asks for 4.5:1 (#160).
 *
 * The icon is drawn here, not an `<ha-icon>`, which may have to fetch it:
 * the error can be that the connection is lost.
 */

import { css, html, type TemplateResult } from 'lit';

/** Where a box sits, its margins, is up to what shows it. `.end` holds one
 *  with the buttons below it, where there are any. */
export const errorBoxStyles = css`
  .error {
    position: relative;
    /* Keeps the tint, behind the words, in front of what's behind the box. */
    isolation: isolate;
    display: flex;
    align-items: center;
    gap: var(--cb-gap-sm);
    padding: var(--cb-gap-sm);
    color: var(--cb-text-primary);
    font-size: 13px;
    line-height: 1.35;
    /* HA's reason, or a profile's name, can be long with no space (#146). */
    overflow-wrap: anywhere;
  }
  .error::before {
    content: '';
    position: absolute;
    inset-block: 0;
    inset-inline: 0;
    z-index: -1;
    border-radius: 6px;
    background: var(--error-color, #db4437);
    opacity: 0.12;
  }
  .error svg {
    flex: none;
    width: 24px;
    height: 24px;
    fill: none;
    stroke: currentColor;
    stroke-width: 2;
    color: var(--error-color, #db4437);
  }
  /* Forced colours (a Windows contrast theme) leave an icon its own colour,
     which can be close to the theme's background: it takes the words'. */
  @media (forced-colors: active) {
    .error svg {
      color: inherit;
    }
  }
  /* Scrolled into view, room for the buttons' focus ring below them. */
  .end {
    scroll-margin-bottom: var(--cb-gap-md);
  }
`;

export function errorBox(words: string): TemplateResult {
  return html`<div class="error" role="alert">
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <circle cx="12" cy="12" r="9"></circle>
      <path d="M12 7v6m0 2v2"></path>
    </svg>
    <span>${words}</span>
  </div>`;
}

/** Brings `root`'s `.end` into view: the buttons, and the error above them if
 *  one is up, which pushes them down, out of view on a short screen. Scrolls as
 *  little as that takes. Only for the moment a button is pressed: later, the
 *  user can have scrolled on, and be about to press something else. */
export function showWithButtons(root: ParentNode): void {
  root.querySelector('.end')?.scrollIntoView({ block: 'nearest' });
}
