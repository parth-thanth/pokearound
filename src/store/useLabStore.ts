import { create } from 'zustand';
import { buildRouteUrl, readHistoryDepth } from '../config/navigation';
import { ComponentId } from '../data/types';

export type AppView = 'home' | 'component' | 'about' | 'not-found';
export type ThemeMode = 'light' | 'dark';

export interface HoverChipState {
  partId: string;
  name: string;
  x: number;
  y: number;
}

export interface DetailCardState {
  partId: string;
  name: string;
  description: string;
  source: 'pointer' | 'touch' | 'keyboard';
  x: number;
  y: number;
}

export interface NavigateOptions {
  /** Whether to push a new entry into browser history (default: true). */
  pushHistory?: boolean;
}

const CLICK_HINT_KEY = 'poke-around-has-clicked-part';
const THEME_STORAGE_KEY = 'poke-around-theme';

function readInitialHasClickedPart(): boolean {
  if (typeof window === 'undefined') return false;
  try {
    return window.sessionStorage.getItem(CLICK_HINT_KEY) === '1';
  } catch {
    return false;
  }
}

function readInitialTheme(): ThemeMode {
  if (typeof window === 'undefined') return 'dark';
  try {
    const stored = window.localStorage.getItem(THEME_STORAGE_KEY);
    if (stored === 'light' || stored === 'dark') return stored;
  } catch {
    // ignore storage errors
  }
  return 'dark';
}

function persistTheme(theme: ThemeMode): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(THEME_STORAGE_KEY, theme);
  } catch {
    // ignore storage errors
  }
}

function pushRouteHistory(url: string): void {
  if (typeof window === 'undefined') return;
  const current = `${window.location.pathname}${window.location.search}`;
  if (current === url) return;
  const nextDepth = readHistoryDepth(window.history.state) + 1;
  window.history.pushState({ inApp: true, depth: nextDepth }, '', url);
}

interface LabState {
  theme: ThemeMode;
  view: AppView;
  activeComponentId: ComponentId;
  explodeTarget: number;
  hoveredPartId: string | null;
  selectedPartId: string | null;
  hoverChip: HoverChipState | null;
  detailCard: DetailCardState | null;
  hasClickedPart: boolean;
  searchOpen: boolean;

  toggleTheme: () => void;
  setTheme: (theme: ThemeMode, persist?: boolean) => void;
  goHome: (options?: NavigateOptions) => void;
  goAbout: (options?: NavigateOptions) => void;
  goNotFound: () => void;
  goBack: () => void;
  selectComponent: (id: ComponentId, options?: NavigateOptions) => void;
  setExplodeTarget: (val: number) => void;
  toggleExplode: () => void;
  setHoveredPartId: (id: string | null) => void;
  setHoverChip: (chip: HoverChipState | null) => void;
  openDetailCard: (card: DetailCardState) => void;
  closeDetailCard: () => void;
  setSearchOpen: (open: boolean) => void;
}

export const useLabStore = create<LabState>((set) => ({
  theme: readInitialTheme(),
  view: 'home',
  activeComponentId: 'half-size-breadboard',
  explodeTarget: 0,
  hoveredPartId: null,
  selectedPartId: null,
  hoverChip: null,
  detailCard: null,
  hasClickedPart: readInitialHasClickedPart(),
  searchOpen: false,

  toggleTheme: () =>
    set((s) => {
      const next: ThemeMode = s.theme === 'light' ? 'dark' : 'light';
      persistTheme(next);
      return { theme: next };
    }),

  setTheme: (theme, persist = false) => {
    if (persist) persistTheme(theme);
    set({ theme });
  },

  goHome: (options) => {
    if (options?.pushHistory !== false) {
      pushRouteHistory(buildRouteUrl('home'));
    }
    set({
      view: 'home',
      explodeTarget: 0,
      hoveredPartId: null,
      selectedPartId: null,
      hoverChip: null,
      detailCard: null,
      searchOpen: false,
    });
  },

  goAbout: (options) => {
    if (options?.pushHistory !== false) {
      pushRouteHistory(buildRouteUrl('about'));
    }
    set({
      view: 'about',
      explodeTarget: 0,
      hoveredPartId: null,
      selectedPartId: null,
      hoverChip: null,
      detailCard: null,
      searchOpen: false,
    });
  },

  goNotFound: () =>
    set({
      view: 'not-found',
      explodeTarget: 0,
      hoveredPartId: null,
      selectedPartId: null,
      hoverChip: null,
      detailCard: null,
      searchOpen: false,
    }),

  goBack: () => {
    if (typeof window !== 'undefined' && readHistoryDepth(window.history.state) > 0) {
      window.history.back();
      return;
    }
    pushRouteHistory(buildRouteUrl('home'));
    set({
      view: 'home',
      explodeTarget: 0,
      hoveredPartId: null,
      selectedPartId: null,
      hoverChip: null,
      detailCard: null,
      searchOpen: false,
    });
  },

  selectComponent: (id, options) => {
    if (options?.pushHistory !== false) {
      pushRouteHistory(buildRouteUrl('component', id));
    }
    set({
      view: 'component',
      activeComponentId: id,
      explodeTarget: 0,
      hoveredPartId: null,
      selectedPartId: null,
      hoverChip: null,
      detailCard: null,
      searchOpen: false,
    });
  },

  setExplodeTarget: (val) =>
    set({
      explodeTarget: Math.max(0, Math.min(1, val)),
    }),

  toggleExplode: () =>
    set((s) => ({
      explodeTarget: s.explodeTarget > 0.5 ? 0 : 1,
    })),

  setHoveredPartId: (hoveredPartId) => set({ hoveredPartId }),
  setHoverChip: (hoverChip) => set({ hoverChip }),

  openDetailCard: (detailCard) => {
    try {
      window.sessionStorage.setItem(CLICK_HINT_KEY, '1');
    } catch {
      // ignore storage errors
    }
    set({
      detailCard,
      selectedPartId: detailCard.partId,
      hoverChip: null,
      hasClickedPart: true,
    });
  },

  closeDetailCard: () =>
    set({
      detailCard: null,
      selectedPartId: null,
    }),

  setSearchOpen: (searchOpen) => set({ searchOpen }),
}));
