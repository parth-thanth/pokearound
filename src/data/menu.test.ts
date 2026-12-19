import test from 'node:test';
import assert from 'node:assert/strict';
import { COMPONENTS, getComponentById } from './components';
import {
  buildMegaMenu,
  clampTooltipPosition,
  computePartExplodeProgress,
  computePartRevealOpacity,
  getAdjacentComponents,
  searchComponents,
} from './menu';

test('all 8 v1 components exist with valid parts, unique IDs, specs, and sources', () => {
  assert.equal(COMPONENTS.length, 8);
  const expectedCounts: Record<string, number> = {
    'led-5mm': 7,
    'carbon-film-resistor': 6,
    'diode-1n4007': 5,
    'transistor-bc547': 6,
    'electrolytic-capacitor': 6,
    'half-size-breadboard': 6,
    'arduino-uno-r3': 9,
    'esp32-devkit': 9,
  };
  for (const c of COMPONENTS) {
    assert.equal(c.parts.length, expectedCounts[c.id], `${c.id} part count mismatch`);
    assert.ok(c.specs.length >= 3, `${c.id} should have datasheet specs`);
    assert.ok(c.sources.length >= 1, `${c.id} should cite a datasheet/standard source`);
    const ids = new Set(c.parts.map((p) => p.id));
    assert.equal(ids.size, c.parts.length, `${c.id} must have unique part IDs`);
    for (const p of c.parts) {
      const words = p.description.trim().split(/\s+/).length;
      assert.ok(words <= 28, `${c.id}.${p.id} description should be concise (got ${words} words)`);
    }
  }

  assert.ok(getComponentById('led-5mm').note?.includes('series resistor'));
  assert.ok(getComponentById('half-size-breadboard').note?.includes('illustrative animation'));
  assert.ok(getComponentById('electrolytic-capacitor').warning?.includes('backwards'));

  const resistor = getComponentById('carbon-film-resistor');
  assert.ok(resistor.specs.some((s) => s.value.includes('330')));
  assert.ok(resistor.parts[0].description.toLowerCase().includes('orange, orange, brown, gold'));
});

test('buildMegaMenu generates all 6 required categories directly from data', () => {
  const menu = buildMegaMenu();
  assert.deepEqual(
    menu.map((m) => m.label),
    ['Passive', 'Semiconductors', 'Microcontrollers', 'Sensors', 'Power', 'Prototyping']
  );

  const micro = menu.find((m) => m.id === 'microcontrollers');
  assert.ok(micro);
  const pi = micro.subcategories.find((s) => s.name === 'Raspberry Pi');
  assert.ok(pi);
  assert.equal(pi.items[0].available, false);

  const sensors = menu.find((m) => m.id === 'sensors');
  assert.ok(sensors);
  for (const sub of sensors.subcategories) {
    assert.ok(sub.items.every((item) => !item.available));
  }
});

test('searchComponents matches name, category, subcategory, and tagline', () => {
  assert.equal(searchComponents('').length, 8);
  assert.equal(searchComponents('esp32')[0].id, 'esp32-devkit');
  assert.equal(searchComponents('1n4007')[0].id, 'diode-1n4007');
  assert.equal(searchComponents('breadboard')[0].id, 'half-size-breadboard');
});

test('getAdjacentComponents wraps smoothly around the catalog', () => {
  const first = getAdjacentComponents(COMPONENTS[0].id);
  assert.equal(first.prev.id, COMPONENTS[COMPONENTS.length - 1].id);
  assert.equal(first.next.id, COMPONENTS[1].id);
});

test('staggered explode progress and reveal threshold work properly', () => {
  const led = getComponentById('led-5mm');
  const dome = led.parts.find((p) => p.id === 'epoxy-lens')!;
  const die = led.parts.find((p) => p.id === 'semiconductor-die')!;

  assert.equal(computePartExplodeProgress(dome, 0), 0);
  assert.equal(computePartExplodeProgress(dome, 1), 1);
  assert.ok(computePartExplodeProgress(die, 0.5) < 0.5, 'Inner die should be under halfway at 0.5');
  assert.ok(computePartExplodeProgress(die, 0.9) < 1, 'Inner die finishes only at 1.0');
  assert.equal(computePartExplodeProgress(die, 1), 1);
  assert.ok(
    computePartExplodeProgress(dome, 0.3) > computePartExplodeProgress(die, 0.3),
    'Outer lens should begin peeling before inner die'
  );
  // Monotonic across 0.1, 0.3, 0.5, 0.7, 0.9
  const steps = [0.1, 0.3, 0.5, 0.7, 0.9, 1.0].map((v) => computePartExplodeProgress(die, v));
  for (let i = 1; i < steps.length; i++) {
    assert.ok(steps[i] >= steps[i - 1], 'Progress must never decrease or jump backwards');
  }
  assert.equal(computePartRevealOpacity(die, 0), 0);
  assert.equal(computePartRevealOpacity(die, 0.5), 1);
});

test('clampTooltipPosition keeps tooltip inside viewport edges', () => {
  const res = clampTooltipPosition(1420, 880, 260, 120, 1440, 900, 16);
  assert.ok(res.left >= 16 && res.left + 260 <= 1440 - 16);
  assert.ok(res.top >= 16 && res.top + 120 <= 900 - 16);
});
