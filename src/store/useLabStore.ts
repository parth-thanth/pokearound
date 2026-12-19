import { create } from 'zustand';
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

const CLICK_HINT_KEY = 'poke-around-has-clicked-part';

function readInitialHasClickedPart(): boolean {
  if (typeof window === 'undefined') return false;
  try {
    return window.sessionStorage.getItem(CLICK_HINT_KEY) === '1';
  } catch {
    return false;
  }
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
  setTheme: (theme: ThemeMode) => void;
  goHome: () => void;
  goAbout: () => void;
  goNotFound: () => void;
  selectComponent: (id: ComponentId) => void;
  setExplodeTarget: (val: number) => void;
  toggleExplode: () => void;
  setHoveredPartId: (id: string | null) => void;
  setHoverChip: (chip: HoverChipState | null) => void;
  openDetailCard: (card: DetailCardState) => void;
  closeDetailCard: () => void;
  setSearchOpen: (open: boolean) => void;
}

export const useLabStore = create<LabState>((set) => ({
  theme: 'light',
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
    set((s) => ({
      theme: s.theme === 'light' ? 'dark' : 'light',
    })),

  setTheme: (theme) => set({ theme }),

  goHome: () =>
    set({
      view: 'home',
      explodeTarget: 0,
      hoveredPartId: null,
      selectedPartId: null,
      hoverChip: null,
      detailCard: null,
    }),

  goAbout: () =>
    set({
      view: 'about',
      explodeTarget: 0,
      hoveredPartId: null,
      selectedPartId: null,
      hoverChip: null,
      detailCard: null,
      searchOpen: false,
    }),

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

  selectComponent: (id) =>
    set({
      view: 'component',
      activeComponentId: id,
      explodeTarget: 0,
      hoveredPartId: null,
      selectedPartId: null,
      hoverChip: null,
      detailCard: null,
      searchOpen: false,
    }),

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
