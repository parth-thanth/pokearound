export type CategoryId =
  | 'microcontrollers'
  | 'semiconductors'
  | 'passive'
  | 'sensors'
  | 'power'
  | 'actuators'
  | 'prototyping';

export type ComponentId =
  | 'carbon-film-resistor'
  | 'electrolytic-capacitor'
  | 'led-5mm'
  | 'diode-1n4007'
  | 'transistor-bc547'
  | 'esp32-devkit'
  | 'arduino-uno-r3'
  | 'half-size-breadboard'
  | 'aa-alkaline-battery'
  | 'battery-9v'
  | 'cr2032-coin-cell'
  | 'regulator-7805'
  | 'ldr-photoresistor'
  | 'ir-photodiode'
  | 'bh1750-light-sensor'
  | 'hc-sr04-ultrasonic'
  | 'vl53l0x-tof-sensor'
  | 'sg90-micro-servo'
  | 'mg996r-servo'
  | 'dc-hobby-motor-130';

export type Vec3 = readonly [number, number, number];

export interface PartSpec {
  readonly id: string;
  readonly name: string;
  readonly description: string;
  /** Direction and distance (mm) at explode = 1. */
  readonly explodeVector: Vec3;
  /** Normalized start point (0..0.75) for staggered peeling motion. */
  readonly explodeStart: number;
  /** Normalized end point (0.25..1) for staggered peeling motion. */
  readonly explodeEnd: number;
  /** Optional threshold (0..1) below which an enclosed inner part stays hidden. */
  readonly revealThreshold?: number;
  /** World-space anchor offset (mm) for the subtle leader dot when exploded. */
  readonly anchorOffset?: Vec3;
}

export interface KeySpecRow {
  readonly label: string;
  readonly value: string;
}

export interface ComponentSource {
  readonly title: string;
  readonly note: string;
}

export interface ComponentDefinition {
  readonly id: ComponentId;
  readonly name: string;
  readonly shortName: string;
  readonly category: CategoryId;
  readonly subcategory: string;
  readonly tagline: string;
  readonly available: true;
  /** Real-world outer dimensions in millimeters (1 Three.js unit = 1 mm). */
  readonly dimensionsMm: Vec3;
  /** Default camera distance & elevation in millimeters tailored to this model. */
  readonly camera: {
    readonly position: Vec3;
    readonly target: Vec3;
    readonly minDistance: number;
    readonly maxDistance: number;
  };
  readonly specs: readonly KeySpecRow[];
  readonly note?: string;
  readonly warning?: string;
  readonly parts: readonly PartSpec[];
  readonly sources: readonly ComponentSource[];
}

export interface SubCategorySlot {
  readonly name: string;
  readonly comingSoonItems?: readonly string[];
}

export interface CategoryDefinition {
  readonly id: CategoryId;
  readonly label: string;
  readonly subcategories: readonly SubCategorySlot[];
}

export interface MenuItemEntry {
  readonly label: string;
  readonly componentId?: ComponentId;
  readonly available: boolean;
}

export interface MenuSubCategoryGroup {
  readonly name: string;
  readonly items: readonly MenuItemEntry[];
}

export interface MenuCategoryGroup {
  readonly id: CategoryId;
  readonly label: string;
  readonly subcategories: readonly MenuSubCategoryGroup[];
}
