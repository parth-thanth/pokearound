import { ComponentId } from '../data/types';

export type RouteView = 'home' | 'component' | 'about' | 'not-found';
export type RouteTheme = 'light' | 'dark';

export interface ParsedRoute {
  view: RouteView;
  componentId?: ComponentId;
  theme?: RouteTheme;
  explode?: number;
}

/**
 * Builds the canonical URL path/query string for an in-app view so browser
 * Back/Forward navigation restores visited pages and components reliably.
 */
export function buildRouteUrl(view: RouteView, componentId?: ComponentId): string {
  if (view === 'about') return '/about';
  if (view === 'component' && componentId) {
    return `/?component=${encodeURIComponent(componentId)}`;
  }
  return '/';
}

/**
 * Parses a browser pathname and query string into a validated route state.
 */
export function parseRouteLocation(
  pathname: string,
  search: string,
  validComponentIds: ReadonlySet<string>
): ParsedRoute {
  const params = new URLSearchParams(search);

  const themeParam = params.get('theme');
  const theme: RouteTheme | undefined =
    themeParam === 'dark' || themeParam === 'light' ? themeParam : undefined;

  let explode: number | undefined;
  const explodeParam = params.get('explode');
  if (explodeParam !== null) {
    const parsed = Number.parseFloat(explodeParam);
    if (Number.isFinite(parsed)) {
      explode = Math.max(0, Math.min(1, parsed));
    }
  }

  if (pathname === '/about') {
    return { view: 'about', theme, explode };
  }

  const isKnownRoot = pathname === '/' || pathname === '/index.html';
  if (!isKnownRoot) {
    return { view: 'not-found', theme, explode };
  }

  const compParam = params.get('component');
  if (compParam !== null) {
    if (validComponentIds.has(compParam)) {
      return {
        view: 'component',
        componentId: compParam as ComponentId,
        theme,
        explode,
      };
    }
    return { view: 'not-found', theme, explode };
  }

  return { view: 'home', theme, explode };
}

/**
 * Safely reads the internal history depth recorded by pushHistoryEntry.
 */
export function readHistoryDepth(state: unknown): number {
  if (typeof state === 'object' && state !== null && 'depth' in state) {
    const value = (state as { depth?: unknown }).depth;
    if (typeof value === 'number' && Number.isFinite(value) && value >= 0) {
      return value;
    }
  }
  return 0;
}
