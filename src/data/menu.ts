import { CATEGORIES, COMPONENTS } from './components';
import { ComponentDefinition, MenuCategoryGroup, PartSpec } from './types';

/**
 * Generates the top navigation mega menu directly from CATEGORIES + COMPONENTS
 * so adding a new component in data never requires editing UI code.
 */
export function buildMegaMenu(): readonly MenuCategoryGroup[] {
  return CATEGORIES.map((cat) => {
    const subcategories = cat.subcategories
      .map((sub) => {
        const matching = COMPONENTS.filter(
          (c) => c.category === cat.id && c.subcategory === sub.name
        );
        const items = [
          ...matching.map((c) => ({
            label: c.name,
            componentId: c.id,
            available: c.available,
          })),
          ...(sub.comingSoonItems ?? []).map((label) => ({
            label,
            available: false,
          })),
        ];
        return { name: sub.name, items };
      })
      .filter((sub) => sub.items.length > 0);
    return {
      id: cat.id,
      label: cat.label,
      subcategories,
    };
  });
}

export function searchComponents(query: string): readonly ComponentDefinition[] {
  const q = query.trim().toLowerCase();
  if (!q) return COMPONENTS;
  return COMPONENTS.filter(
    (c) =>
      c.name.toLowerCase().includes(q) ||
      c.subcategory.toLowerCase().includes(q) ||
      c.category.toLowerCase().includes(q) ||
      c.tagline.toLowerCase().includes(q)
  );
}

export function getAdjacentComponents(currentId: string): {
  prev: ComponentDefinition;
  next: ComponentDefinition;
} {
  const idx = Math.max(0, COMPONENTS.findIndex((c) => c.id === currentId));
  const prev = COMPONENTS[(idx - 1 + COMPONENTS.length) % COMPONENTS.length];
  const next = COMPONENTS[(idx + 1) % COMPONENTS.length];
  return { prev, next };
}

/**
 * Pure ease-in-out cubic curve matching cubic-bezier(0.65, 0, 0.35, 1) closely.
 */
export function easeState(t: number): number {
  const x = Math.max(0, Math.min(1, t));
  return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
}

/**
 * Computes staggered part explode progress [0..1] for peeling layers apart.
 * Every part uses start in [0, 0.35] and end = start + 0.65 so movement stays
 * proportional across the entire 0..1 slider range and finishes cleanly at 1.0.
 */
export function computePartExplodeProgress(part: PartSpec, globalExplode: number): number {
  const start = Math.max(0, Math.min(0.35, part.explodeStart));
  const end = start + 0.65;
  const raw = Math.max(0, Math.min(1, (globalExplode - start) / (end - start)));
  return easeState(raw);
}

/**
 * Computes opacity factor [0..1] for inner parts hidden until revealThreshold.
 */
export function computePartRevealOpacity(part: PartSpec, globalExplode: number): number {
  if (part.revealThreshold === undefined) return 1;
  const windowWidth = 0.12;
  const raw = (globalExplode - part.revealThreshold) / windowWidth;
  return easeState(raw);
}

/**
 * Clamps a floating tooltip box strictly inside the viewport with margin.
 */
export function clampTooltipPosition(
  x: number,
  y: number,
  boxWidth: number,
  boxHeight: number,
  viewportW: number,
  viewportH: number,
  margin = 16
): { left: number; top: number } {
  const offsetX = 18;
  const offsetY = 18;
  let left = x + offsetX;
  let top = y + offsetY;

  if (left + boxWidth + margin > viewportW) {
    left = Math.max(margin, x - boxWidth - offsetX);
  }
  if (top + boxHeight + margin > viewportH) {
    top = Math.max(margin, y - boxHeight - offsetY);
  }
  left = Math.max(margin, Math.min(viewportW - boxWidth - margin, left));
  top = Math.max(margin, Math.min(viewportH - boxHeight - margin, top));
  return { left, top };
}
