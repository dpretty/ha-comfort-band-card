import { afterEach, beforeAll, describe, it, expect, vi } from 'vitest';
import '../src/modal.js';
import type { ComfortBandModal } from '../src/modal.js';
import type { ZoneEntities } from '../src/helpers.js';
import type { HomeAssistant } from '../src/types.js';
import { mount, stubConnection, teardown } from './_fixture.js';

// happy-dom doesn't implement `<dialog>.showModal()`. The modal's `open()`
// method calls it inside a `then()` so the rejection is unhandled rather
// than blocking the render — but it still pollutes test output and could
// flag as an unhandled-promise warning. Stub it to a no-op for the suite.
beforeAll(() => {
  const proto = window.HTMLDialogElement?.prototype as
    | (HTMLDialogElement & { showModal?: () => void })
    | undefined;
  if (proto && typeof proto.showModal !== 'function') {
    proto.showModal = function () {};
  }
  const closeProto = window.HTMLDialogElement?.prototype as
    | (HTMLDialogElement & { close?: () => void })
    | undefined;
  if (closeProto && typeof closeProto.close !== 'function') {
    closeProto.close = function () {};
  }
});

afterEach(teardown);

function makeEntities(zone = 'gym'): ZoneEntities {
  return {
    effectiveLow: `sensor.${zone}_effective_low`,
    effectiveHigh: `sensor.${zone}_effective_high`,
    roomTemperature: `sensor.${zone}_room_temperature`,
    apparentTemperature: `sensor.${zone}_apparent_temperature`,
    overrideEnds: `sensor.${zone}_override_ends`,
    nextBandChange: `sensor.${zone}_next_band_change`,
    currentAction: `sensor.${zone}_current_action`,
    overrideActive: `binary_sensor.${zone}_override_active`,
    roomSensorUnavailable: `binary_sensor.${zone}_room_sensor_unavailable`,
    manualLow: `number.${zone}_manual_low`,
    manualHigh: `number.${zone}_manual_high`,
    overrideHours: `number.${zone}_override_hours`,
    deadbandBelow: `number.${zone}_deadband_below`,
    deadbandAbove: `number.${zone}_deadband_above`,
    minCycleMinutes: `number.${zone}_min_cycle_minutes`,
    cancelOverride: `button.${zone}_cancel_override`,
    enabled: `switch.${zone}_enabled`,
    learningEnabled: `switch.${zone}_learning_enabled`,
    useApparentTemperature: `switch.${zone}_use_apparent_temperature`,
    deviceId: `dev-${zone}`,
    deviceName: zone,
  };
}

function makeHass(): HomeAssistant {
  return {
    states: {},
    devices: {},
    entities: {},
    connection: stubConnection(),
    callService: vi.fn().mockResolvedValue(undefined),
    callWS: vi.fn().mockResolvedValue(undefined),
  };
}

async function openModal(): Promise<ComfortBandModal> {
  const el = await mount('comfort-band-modal', {
    hass: makeHass(),
    zone: 'gym',
    zoneName: 'Gym',
    entities: makeEntities(),
  });
  el.open();
  await el.updateComplete;
  return el;
}

function getTabs(el: ComfortBandModal): HTMLButtonElement[] {
  return Array.from(el.shadowRoot!.querySelectorAll<HTMLButtonElement>('button[role="tab"]'));
}

function getPanel(el: ComfortBandModal): HTMLElement {
  return el.shadowRoot!.querySelector<HTMLElement>('[role="tabpanel"]')!;
}

async function pressKey(el: ComfortBandModal, key: string): Promise<KeyboardEvent> {
  // From the selected tab, which has focus in real use, so the keydown
  // bubbles to the handler on the <nav role="tablist"> as a real press does,
  // and focus moves from it.
  const from =
    el.shadowRoot!.querySelector('[role="tab"][aria-selected="true"]') ??
    el.shadowRoot!.querySelector('nav[role="tablist"]')!;
  if (from !== el.shadowRoot!.activeElement) (from as HTMLElement).focus();
  const event = new KeyboardEvent('keydown', { key, bubbles: true, cancelable: true });
  from.dispatchEvent(event);
  await el.updateComplete;
  // A second tick for the post-update focus-management promise to settle.
  await el.updateComplete;
  return event;
}

/** A tab bar `width` px wide from `left`, its tabs `widths` px wide from its
 *  start (the right edge in right-to-left), laid out as a browser does once
 *  scrolled: jsdom lays nothing out.
 *  - The scroll offset runs from 0 up, or from 0 down in right-to-left, to
 *    the overflow rounded to a whole pixel, and keeps whole pixels by
 *    dropping the part, as WebKit does. (Chromium's right-to-left range at
 *    a part-pixel width runs from +1 instead; that isn't modelled.)
 *  - The bar's computed width is its own, to six significant digits as
 *    Chromium gives it; under a CSS `zoom` its box and its tabs' are in
 *    the page's pixels. Its computed direction is `rtl` in right-to-left,
 *    as a browser inherits it, so the arrows swap there (#114).
 *  - A tab with focus matches `:focus-visible`, unless a `pointer` gave it
 *    focus. jsdom matches neither that nor `:focus` inside a shadow root. */
function layOutBar(
  el: ComfortBandModal,
  {
    width,
    left = 0,
    widths = [56, 84, 82],
    rtl = false,
    zoom = 1,
    pointer = false,
  }: {
    width: number;
    left?: number;
    widths?: number[];
    rtl?: boolean;
    zoom?: number;
    pointer?: boolean;
  },
): HTMLElement {
  const bar = el.shadowRoot!.querySelector<HTMLElement>('nav[role="tablist"]')!;
  const max = Math.max(0, Math.round(widths.reduce((a, b) => a + b, 0) - width));
  let offset = 0;
  Object.defineProperty(bar, 'scrollLeft', {
    configurable: true,
    get: () => offset,
    set: (v: number) => {
      offset = Math.trunc(rtl ? Math.min(0, Math.max(-max, v)) : Math.min(max, Math.max(0, v)));
    },
  });
  const real = globalThis.getComputedStyle.bind(globalThis);
  vi.spyOn(globalThis, 'getComputedStyle').mockImplementation((elt, pseudo) => {
    const cs = real(elt, pseudo);
    if (elt !== bar) return cs;
    const own: Record<string | symbol, string> = {
      width: `${+width.toPrecision(6)}px`,
      direction: rtl ? 'rtl' : 'ltr',
    };
    return new Proxy(cs, {
      get: (target, prop) => (prop in own ? own[prop] : Reflect.get(target, prop, target)),
    });
  });
  const box = (x: number, w: number) =>
    ({ left: x, right: x + w, x, width: w, top: 0, bottom: 44, y: 0, height: 44 }) as DOMRect;
  bar.getBoundingClientRect = () => box(left, width * zoom);
  let from = 0;
  getTabs(el).forEach((tab, i) => {
    const at = from;
    from += widths[i];
    tab.getBoundingClientRect = () =>
      box(left + zoom * (rtl ? width - at - widths[i] - offset : at - offset), widths[i] * zoom);
    const matches = tab.matches.bind(tab);
    tab.matches = (selector: string) =>
      selector === ':focus-visible'
        ? !pointer && el.shadowRoot!.activeElement === tab
        : matches(selector);
  });
  return bar;
}

describe('comfort-band-modal tab a11y', () => {
  it('wires every tab button with id, role, aria-controls, and a roving tabindex', async () => {
    const el = await openModal();
    const tabs = getTabs(el);
    expect(tabs.length).toBe(3);
    expect(tabs.map((t) => t.textContent!.trim())).toEqual(['Now', 'Schedule', 'Advanced']);
    const expectedIds = ['cb-tab-now', 'cb-tab-schedule', 'cb-tab-advanced'];
    tabs.forEach((tab, i) => {
      expect(tab.id).toBe(expectedIds[i]);
      expect(tab.getAttribute('aria-controls')).toBe('cb-panel');
    });
    // Roving tabindex: only the active tab is in the tab order.
    expect(tabs[0].getAttribute('tabindex')).toBe('0');
    tabs.slice(1).forEach((tab) => {
      expect(tab.getAttribute('tabindex')).toBe('-1');
    });
  });

  it('wires the tabpanel with id and aria-labelledby pointing at the active tab', async () => {
    const el = await openModal();
    const panel = getPanel(el);
    expect(panel.id).toBe('cb-panel');
    expect(panel.getAttribute('aria-labelledby')).toBe('cb-tab-now');
  });

  // The family's tap shouldn't land on Advanced because someone set the
  // house up last.
  it('opens on Now, whichever tab it was left on', async () => {
    const el = await openModal();
    el.selectTab('advanced');
    await el.updateComplete;
    el.close();
    el.open();
    await el.updateComplete;
    expect(getTabs(el)[0].getAttribute('aria-selected')).toBe('true');
    expect(getPanel(el).querySelector('comfort-band-now-tab')).not.toBeNull();
  });

  it('shows the Advanced tab, with what it needs', async () => {
    const el = await openModal();
    el.selectTab('advanced');
    await el.updateComplete;
    const tab = getPanel(el).querySelector('comfort-band-advanced-tab') as HTMLElement & {
      hass: unknown;
      zone: string;
      entities: unknown;
    };
    expect(tab).not.toBeNull();
    expect([tab.hass, tab.zone, tab.entities]).toEqual([el.hass, el.zone, el.entities]);
    expect(tab.zone).not.toBe('');
  });

  // The Schedule tab says what's in force now from the zone's entities (#33).
  it('shows the Schedule tab, with what it needs', async () => {
    const el = await openModal();
    el.selectTab('schedule');
    await el.updateComplete;
    const tab = getPanel(el).querySelector('comfort-band-schedule-tab') as HTMLElement & {
      hass: unknown;
      zone: string;
      entities: unknown;
    };
    expect([tab.hass, tab.zone, tab.entities]).toEqual([el.hass, el.zone, el.entities]);
  });

  it('updates aria-labelledby when the active tab changes', async () => {
    const el = await openModal();
    el.selectTab('schedule');
    await el.updateComplete;
    expect(getPanel(el).getAttribute('aria-labelledby')).toBe('cb-tab-schedule');
  });

  it('ArrowRight moves selection to the next tab and focuses it', async () => {
    const el = await openModal();
    getTabs(el)[0].focus();
    await pressKey(el, 'ArrowRight');
    const tabs = getTabs(el);
    expect(tabs[0].getAttribute('aria-selected')).toBe('false');
    expect(tabs[1].getAttribute('aria-selected')).toBe('true');
    expect(tabs[1].getAttribute('tabindex')).toBe('0');
    expect(tabs[0].getAttribute('tabindex')).toBe('-1');
    expect(el.shadowRoot!.activeElement).toBe(tabs[1]);
  });

  it('ArrowLeft on the first tab wraps to the last', async () => {
    const el = await openModal();
    await pressKey(el, 'ArrowLeft');
    const tabs = getTabs(el);
    expect(tabs[tabs.length - 1].getAttribute('aria-selected')).toBe('true');
    expect(el.shadowRoot!.activeElement).toBe(tabs[tabs.length - 1]);
  });

  it('ArrowRight on the last tab wraps to the first', async () => {
    const el = await openModal();
    el.selectTab('advanced');
    await el.updateComplete;
    await pressKey(el, 'ArrowRight');
    const tabs = getTabs(el);
    expect(tabs[0].getAttribute('aria-selected')).toBe('true');
    expect(el.shadowRoot!.activeElement).toBe(tabs[0]);
  });

  it('Home jumps to the first tab', async () => {
    const el = await openModal();
    el.selectTab('advanced');
    await el.updateComplete;
    await pressKey(el, 'Home');
    expect(getTabs(el)[0].getAttribute('aria-selected')).toBe('true');
  });

  it('End jumps to the last tab', async () => {
    const el = await openModal();
    await pressKey(el, 'End');
    const tabs = getTabs(el);
    expect(tabs[tabs.length - 1].getAttribute('aria-selected')).toBe('true');
  });

  // #114: in right-to-left the tabs run from the right, so each arrow moves
  // the way it points. jsdom doesn't inherit `direction` (nor map `dir` to
  // it), so the page's direction, which the tab list inherits in a browser,
  // is stubbed here as the tab list's computed style; real browsers check
  // the inheritance.
  describe('in right-to-left', () => {
    /** Report `direction` as rtl for the elements `rtl` picks, and as
     *  computed for the rest. */
    const stubDirection = (rtl: (elt: Element) => boolean) => {
      const real = globalThis.getComputedStyle.bind(globalThis);
      vi.spyOn(globalThis, 'getComputedStyle').mockImplementation((elt, pseudo) => {
        const cs = real(elt, pseudo);
        if (!rtl(elt)) return cs;
        return new Proxy(cs, {
          get: (target, prop) => (prop === 'direction' ? 'rtl' : Reflect.get(target, prop, target)),
        });
      });
    };
    const isTablist = (elt: Element) => elt.getAttribute('role') === 'tablist';
    afterEach(() => vi.restoreAllMocks());

    /** The selected tab, the focused one, the one tab in the tab order, and
     *  the tab the shown panel names, by id. */
    const state = (el: ComfortBandModal) => {
      const tabs = getTabs(el);
      return [
        tabs.filter((t) => t.getAttribute('aria-selected') === 'true').map((t) => t.id),
        (el.shadowRoot!.activeElement as HTMLElement | null)?.id ?? null,
        tabs.filter((t) => t.getAttribute('tabindex') === '0').map((t) => t.id),
        getPanel(el).getAttribute('aria-labelledby'),
      ];
    };
    const on = (id: string) => [[`cb-tab-${id}`], `cb-tab-${id}`, [`cb-tab-${id}`], `cb-tab-${id}`];

    // From each tab, each arrow: ArrowLeft to the next tab and ArrowRight to
    // the previous, wrapping, with focus, the tab order and the panel moving
    // with it, and the key's default (scrolling the tab bar) prevented.
    for (const [from, key, to] of [
      ['now', 'ArrowLeft', 'schedule'],
      ['schedule', 'ArrowLeft', 'advanced'],
      ['advanced', 'ArrowLeft', 'now'],
      ['now', 'ArrowRight', 'advanced'],
      ['schedule', 'ArrowRight', 'now'],
      ['advanced', 'ArrowRight', 'schedule'],
    ] as const) {
      it(`${key} on ${from} goes to ${to}`, async () => {
        const el = await openModal();
        el.selectTab(from);
        await el.updateComplete;
        stubDirection(isTablist);
        const event = await pressKey(el, key);
        expect(state(el)).toEqual(on(to));
        expect(event.defaultPrevented).toBe(true);
      });
    }

    it('keeps Home on the first tab and End on the last', async () => {
      const el = await openModal();
      el.selectTab('schedule');
      await el.updateComplete;
      stubDirection(isTablist);
      expect((await pressKey(el, 'End')).defaultPrevented).toBe(true);
      expect(state(el)).toEqual(on('advanced'));
      expect((await pressKey(el, 'Home')).defaultPrevented).toBe(true);
      expect(state(el)).toEqual(on('now'));
    });

    it('ignores other keys, as in left-to-right', async () => {
      const el = await openModal();
      el.selectTab('schedule');
      await el.updateComplete;
      stubDirection(isTablist);
      for (const key of ['Tab', 'Enter', ' ', 'a', 'ArrowUp', 'ArrowDown']) {
        expect((await pressKey(el, key)).defaultPrevented).toBe(false);
      }
      expect(getTabs(el).map((t) => t.getAttribute('aria-selected'))).toEqual([
        'false',
        'true',
        'false',
      ]);
    });

    // Read at each press: the page's direction can change while the dialog
    // is open (HA's language switched), and the arrows follow it.
    it('follows a change of direction while open', async () => {
      const el = await openModal();
      el.selectTab('schedule');
      await el.updateComplete;
      await pressKey(el, 'ArrowRight');
      expect(state(el)).toEqual(on('advanced'));
      stubDirection(isTablist);
      await pressKey(el, 'ArrowRight');
      expect(state(el)).toEqual(on('schedule'));
    });

    // The direction read is the tab list's own: another element's, the
    // focused tab's included, doesn't turn the arrows round.
    it("reads the tab list's direction, not another element's", async () => {
      const el = await openModal();
      stubDirection((elt) => !isTablist(elt));
      await pressKey(el, 'ArrowRight');
      expect(state(el)).toEqual(on('schedule'));
    });
  });

  // #93: a tab bar narrower than its tabs scrolls, and browsers don't scroll
  // a focused element that's partly in view, so the bar does it.
  describe('in a tab bar narrower than its tabs', () => {
    afterEach(() => vi.restoreAllMocks());
    /** Give tab `i` focus from the close button, outside the bar. It stands
     *  for focus arriving by Tab (which reaches only the selected tab) or,
     *  with `pointer`, by a tap; the handler doesn't look at which tab is
     *  selected, so the tests focus any tab this way. */
    const focusTab = (el: ComfortBandModal, i: number) => {
      el.shadowRoot!.querySelector<HTMLElement>('.close')!.focus();
      getTabs(el)[i].focus();
    };
    /** The part of each tab hidden at the bar's start and end, by id, to
     *  a thousandth of a pixel (part-pixel sums aren't exact). */
    const hidden = (el: ComfortBandModal, bar: HTMLElement) => {
      const { left: start, right: end } = bar.getBoundingClientRect();
      const px = (n: number) => Math.round(Math.max(0, n) * 1000) / 1000;
      return Object.fromEntries(
        getTabs(el).map((t) => {
          const r = t.getBoundingClientRect();
          return [t.id.replace('cb-tab-', ''), [px(start - r.left), px(r.right - end)]];
        }),
      );
    };

    it('End scrolls the last tab wholly in, and Home the first back', async () => {
      const el = await openModal();
      const bar = layOutBar(el, { width: 200 });
      expect(hidden(el, bar).advanced).toEqual([0, 22]);
      await pressKey(el, 'End');
      expect(bar.scrollLeft).toBe(22);
      expect(hidden(el, bar).advanced).toEqual([0, 0]);
      await pressKey(el, 'Home');
      expect(bar.scrollLeft).toBe(0);
      expect(hidden(el, bar).now).toEqual([0, 0]);
    });

    it('an arrow round the end scrolls the tab it lands on in', async () => {
      const el = await openModal();
      const bar = layOutBar(el, { width: 200 });
      await pressKey(el, 'ArrowLeft');
      expect(el.shadowRoot!.activeElement?.id).toBe('cb-tab-advanced');
      expect(bar.scrollLeft).toBe(22);
      await pressKey(el, 'ArrowRight');
      expect(el.shadowRoot!.activeElement?.id).toBe('cb-tab-now');
      expect(bar.scrollLeft).toBe(0);
    });

    // Tab from the close button focuses the selected tab; no key in the bar
    // is pressed.
    it('scrolls a tab in that takes focus from the close button', async () => {
      const el = await openModal();
      el.selectTab('advanced');
      await el.updateComplete;
      const bar = layOutBar(el, { width: 200 });
      focusTab(el, 2);
      expect(bar.scrollLeft).toBe(22);
    });

    // Shift+Tab back from the panel focuses the selected tab from a control
    // inside the panel's own shadow root, here with the bar scrolled by
    // hand so that the tab is cut off.
    it('scrolls a tab in that takes focus back from the panel', async () => {
      const el = await openModal();
      const bar = layOutBar(el, { width: 200 });
      const panel = el.shadowRoot!.querySelector<
        HTMLElement & { updateComplete: Promise<unknown> }
      >('comfort-band-now-tab')!;
      await panel.updateComplete;
      panel.shadowRoot!.querySelector<HTMLElement>('button')!.focus();
      expect(el.shadowRoot!.activeElement).toBe(panel);
      bar.scrollLeft = 22;
      expect(hidden(el, bar).now).toEqual([22, 0]);
      getTabs(el)[0].focus();
      expect(bar.scrollLeft).toBe(0);
      expect(hidden(el, bar).now).toEqual([0, 0]);
    });

    // Each step from where the last one left the bar, its edge on a whole
    // pixel and on part pixels below and above a half (as the floating
    // dialog's often is). In right-to-left the offsets run negative and the
    // arrows swap (#114).
    for (const [rtl, steps] of [
      [
        false,
        [
          ['ArrowRight', 'schedule', 20],
          ['ArrowRight', 'advanced', 102],
          ['ArrowLeft', 'schedule', 56],
          ['ArrowLeft', 'now', 0],
        ],
      ],
      [
        true,
        [
          ['ArrowLeft', 'schedule', -20],
          ['ArrowLeft', 'advanced', -102],
          ['ArrowRight', 'schedule', -56],
          ['ArrowRight', 'now', 0],
        ],
      ],
    ] as const) {
      for (const left of [30, 30.25, 30.75]) {
        it(`scrolls no further than it needs, from where the bar lies at ${left} px${rtl ? ', in right-to-left' : ''}`, async () => {
          const el = await openModal();
          const bar = layOutBar(el, { width: 120, left, rtl });
          for (const [key, tab, offset] of steps) {
            await pressKey(el, key);
            expect(el.shadowRoot!.activeElement?.id).toBe(`cb-tab-${tab}`);
            expect(bar.scrollLeft).toBe(offset);
            expect(hidden(el, bar)[tab]).toEqual([0, 0]);
          }
        });
      }
    }

    it('leaves the bar where it is when the tab is already in view', async () => {
      const el = await openModal();
      const bar = layOutBar(el, { width: 200 });
      bar.scrollLeft = 10;
      focusTab(el, 1);
      expect(bar.scrollLeft).toBe(10);
    });

    it("doesn't scroll a bar that's wide enough", async () => {
      const el = await openModal();
      const bar = layOutBar(el, { width: 222 });
      await pressKey(el, 'End');
      expect(bar.scrollLeft).toBe(0);
    });

    // WebKit keeps whole pixels and drops the part of a part-pixel scroll,
    // which would leave that much of the tab hidden: at the bar's end in
    // left-to-right, at its start in right-to-left.
    for (const [rtl, offset] of [
      [false, 21],
      [true, -21],
    ] as const) {
      it(`scrolls a part pixel hidden as a whole one${rtl ? ', in right-to-left' : ''}`, async () => {
        const el = await openModal();
        const bar = layOutBar(el, { width: 120, widths: [56, 84.4, 82], rtl });
        expect(Math.max(...hidden(el, bar).schedule)).toBeCloseTo(20.4);
        focusTab(el, 1);
        expect(bar.scrollLeft).toBe(offset);
        expect(hidden(el, bar).schedule).toEqual([0, 0]);
      });
    }

    it('scrolls a tab hidden by a single pixel, at either end', async () => {
      const el = await openModal();
      const bar = layOutBar(el, { width: 221 });
      expect(hidden(el, bar).advanced).toEqual([0, 1]);
      await pressKey(el, 'End');
      expect(bar.scrollLeft).toBe(1);
      expect(hidden(el, bar).now).toEqual([1, 0]);
      await pressKey(el, 'Home');
      expect(bar.scrollLeft).toBe(0);
    });

    // A tap or click focuses the tab on the press: the bar scrolled then
    // would move the tab from under the pointer, and the release could land
    // on the next tab. Focus comes from the close button or, most often,
    // from the tab tapped before.
    for (const rtl of [false, true]) {
      it(`leaves the bar where it is when a pointer gives a tab focus${rtl ? ', in right-to-left' : ''}`, async () => {
        const el = await openModal();
        const bar = layOutBar(el, { width: 120, rtl, pointer: true });
        focusTab(el, 1);
        expect(bar.scrollLeft).toBe(0);
        focusTab(el, 2);
        expect(bar.scrollLeft).toBe(0);
        const tabs = getTabs(el);
        for (const i of [1, 2, 0, 1]) {
          tabs[i].focus();
          expect(el.shadowRoot!.activeElement).toBe(tabs[i]);
          expect(bar.scrollLeft).toBe(0);
        }
      });
    }

    // A CSS zoom on the card or dashboard puts the boxes in the page's
    // pixels and the scroll offset in the bar's own, and WebKit rounds
    // between them: the browser's own scrolling is left as it was under
    // any zoom that changes the bar's width by more than a hundredth of a
    // pixel (0.06 px at 1.0005 here).
    // The next tab (partly hidden), then the last (wholly hidden).
    for (const rtl of [false, true]) {
      for (const zoom of [2, 0.8, 1.0005]) {
        it(`leaves the bar to the browser under a zoom of ${zoom}${rtl ? ', in right-to-left' : ''}`, async () => {
          const el = await openModal();
          const bar = layOutBar(el, { width: 120, zoom, rtl });
          await pressKey(el, rtl ? 'ArrowLeft' : 'ArrowRight');
          await pressKey(el, 'End');
          expect(bar.scrollLeft).toBe(0);
        });
      }
    }

    // Without a zoom, a bar of a part-pixel width has a box and a computed
    // width that differ only in Chromium's sixth significant digit: by
    // 0.0004 at 200.390625 px, and 0.0005 at 200.0625.
    for (const width of [200.390625, 200.0625]) {
      it(`scrolls a bar ${width} px wide`, async () => {
        const el = await openModal();
        const bar = layOutBar(el, { width });
        await pressKey(el, 'End');
        expect(bar.scrollLeft).toBe(22);
        expect(hidden(el, bar).advanced).toEqual([0, 0]);
      });
    }

    // A tab a pixel inside either edge is in view: the bar stays put.
    for (const [edge, offset] of [
      ['start', 55],
      ['end', 21],
    ] as const) {
      it(`leaves the bar where it is for a tab a pixel inside its ${edge}`, async () => {
        const el = await openModal();
        const bar = layOutBar(el, { width: 120 });
        bar.scrollLeft = offset;
        expect(hidden(el, bar).schedule).toEqual([0, 0]);
        focusTab(el, 1);
        expect(bar.scrollLeft).toBe(offset);
      });
    }

    // Half a pixel hidden is still hidden: at the end, and at the start
    // with the bar scrolled part way.
    it('scrolls a tab hidden by half a pixel at the end', async () => {
      const el = await openModal();
      const bar = layOutBar(el, { width: 221.5 });
      expect(hidden(el, bar).advanced).toEqual([0, 0.5]);
      await pressKey(el, 'End');
      expect(bar.scrollLeft).toBe(1);
      expect(hidden(el, bar).advanced).toEqual([0, 0]);
    });

    it('scrolls a tab hidden by half a pixel at the start', async () => {
      const el = await openModal();
      const bar = layOutBar(el, { width: 120, widths: [56.5, 84, 82] });
      bar.scrollLeft = 57;
      expect(hidden(el, bar).schedule).toEqual([0.5, 0]);
      focusTab(el, 1);
      expect(bar.scrollLeft).toBe(56);
      expect(hidden(el, bar).schedule).toEqual([0, 0]);
    });

    // A quarter of a pixel hidden is still hidden, and so is a 64th, the
    // smallest step browsers lay out in: at the bar's left and right edges,
    // with the bar scrolled part way and its own left edge on a whole pixel
    // and on a part pixel. Schedule sticks out by `h` because Now or
    // Schedule has a part-pixel width.
    for (const rtl of [false, true]) {
      for (const side of ['left', 'right'] as const) {
        for (const h of [1 / 4, 1 / 64]) {
          for (const left of [0, 30.25]) {
            it(`scrolls a tab hidden by ${h} px at the bar's ${side} edge, from ${left} px${rtl ? ', in right-to-left' : ''}`, async () => {
              const el = await openModal();
              // Now's part pixel puts Schedule over the left edge in
              // left-to-right and the right edge in right-to-left.
              const nowWider = (side === 'left') !== rtl;
              const widths = nowWider ? [57 - h, 84, 82] : [56, 84 + h, 82];
              const [from, to] = nowWider ? [57, 56] : [20, 21];
              const sign = rtl ? -1 : 1;
              const bar = layOutBar(el, { width: 120, left, widths, rtl });
              bar.scrollLeft = sign * from;
              const [atLeft, atRight] = hidden(el, bar).schedule;
              expect(side === 'left' ? atLeft : atRight).toBeCloseTo(h, 3);
              expect(side === 'left' ? atRight : atLeft).toBe(0);
              focusTab(el, 1);
              expect(bar.scrollLeft).toBe(sign * to);
              expect(hidden(el, bar).schedule).toEqual([0, 0]);
            });
          }
        }
      }
    }

    // When the page gets focus back from another window, Chromium gives the
    // tab that kept it a focusin from nothing. A click bringing the page
    // back may land on the bar, so it stays where it was left.
    for (const [rtl, offset] of [
      [false, 22],
      [true, -22],
    ] as const) {
      it(`leaves the bar where it is when the page gets focus back${rtl ? ', in right-to-left' : ''}`, async () => {
        const el = await openModal();
        el.selectTab('advanced');
        await el.updateComplete;
        const bar = layOutBar(el, { width: 200, rtl });
        const advanced = getTabs(el)[2];
        focusTab(el, 2);
        expect(bar.scrollLeft).toBe(offset);
        bar.scrollLeft = 0;
        advanced.dispatchEvent(
          new FocusEvent('focusin', { bubbles: true, composed: true, relatedTarget: null }),
        );
        expect(bar.scrollLeft).toBe(0);
      });
    }

    // In right-to-left the tabs run from the bar's right edge, so the last
    // is cut off on the left and the offset runs negative.
    it('scrolls the other way in right-to-left', async () => {
      const el = await openModal();
      const bar = layOutBar(el, { width: 200, rtl: true });
      expect(hidden(el, bar).advanced).toEqual([22, 0]);
      await pressKey(el, 'End');
      expect(bar.scrollLeft).toBe(-22);
      expect(hidden(el, bar).advanced).toEqual([0, 0]);
      await pressKey(el, 'Home');
      expect(bar.scrollLeft).toBe(0);
      expect(hidden(el, bar).now).toEqual([0, 0]);
    });
  });

  it('ignores non-navigation keys (Tab, Enter, Space, letters)', async () => {
    const el = await openModal();
    const before = getTabs(el).find((t) => t.getAttribute('aria-selected') === 'true')!.id;
    for (const key of ['Tab', 'Enter', ' ', 'a', 'ArrowUp', 'ArrowDown']) {
      await pressKey(el, key);
    }
    const after = getTabs(el).find((t) => t.getAttribute('aria-selected') === 'true')!.id;
    expect(after).toBe(before);
  });
});
