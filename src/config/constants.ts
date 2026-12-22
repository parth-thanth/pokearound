/** Maximum pointer drift (in CSS pixels) between press and release still treated as a click. */
export const CLICK_DRAG_TOLERANCE_PX = 5;

/** Grace delay in ms before closing the mega menu when leaving nav + panel. */
export const MENU_CLOSE_DELAY_MS = 120;

/** Scroll threshold in px before header switches to solid translucent bar. */
export const HEADER_SCROLL_THRESHOLD_PX = 24;

/** Opacity for non-active parts when hovering or inspecting a single part. */
export const DIMMED_PART_OPACITY = 0.55;

/** Accent highlight color used exclusively for selection, highlights, and current flow. */
export const ACCENT_CYAN = '#22D3EE';

/** Cubic bezier easing constants matching the Poke Around motion language. */
export const EASE_ENTRANCE: [number, number, number, number] = [0.22, 1, 0.36, 1];
export const EASE_STATE: [number, number, number, number] = [0.65, 0, 0.35, 1];

export const DURATION = {
  micro: 0.18,
  page: 0.35,
  menu: 0.4,
  scene: 0.7,
  spaceToggleMs: 900,
  resetMs: 700,
} as const;
