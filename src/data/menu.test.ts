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

test('all 20 components exist with valid parts, unique IDs, specs, and sources', () => {
  assert.equal(COMPONENTS.length, 20);
  const expectedCounts: Record<string, number> = {
    'led-5mm': 7,
    'carbon-film-resistor': 6,
    'diode-1n4007': 5,
    'transistor-bc547': 6,
    'electrolytic-capacitor': 6,
    'half-size-breadboard': 6,
    'arduino-uno-r3': 9,
    'esp32-devkit': 9,
    'aa-alkaline-battery': 9,
    'battery-9v': 6,
    'cr2032-coin-cell': 6,
    'regulator-7805': 7,
    'ldr-photoresistor': 5,
    'ir-photodiode': 6,
    'bh1750-light-sensor': 6,
    'hc-sr04-ultrasonic': 7,
    'vl53l0x-tof-sensor': 6,
    'sg90-micro-servo': 7,
    'mg996r-servo': 7,
    'dc-hobby-motor-130': 7,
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
  assert.ok(getComponentById('cr2032-coin-cell').warning?.includes('Swallowing one'));
  assert.ok(getComponentById('aa-alkaline-battery').note?.includes('Never recharge'));
  assert.ok(getComponentById('battery-9v').note?.includes('coins and keys'));
  assert.ok(getComponentById('regulator-7805').note?.includes('heat sink'));

  const resistor = getComponentById('carbon-film-resistor');
  assert.ok(resistor.specs.some((s) => s.value.includes('330')));
  assert.ok(resistor.parts[0].description.toLowerCase().includes('orange, orange, brown, gold'));

  // Verify all Power, Sensor, and Actuator additions obey start in [0, 0.35] and end = start + 0.65
  for (const id of [
    'aa-alkaline-battery',
    'battery-9v',
    'cr2032-coin-cell',
    'regulator-7805',
    'ldr-photoresistor',
    'ir-photodiode',
    'bh1750-light-sensor',
    'hc-sr04-ultrasonic',
    'vl53l0x-tof-sensor',
    'sg90-micro-servo',
    'mg996r-servo',
    'dc-hobby-motor-130',
  ]) {
    const comp = getComponentById(id);
    for (const p of comp.parts) {
      assert.ok(p.explodeStart >= 0 && p.explodeStart <= 0.35, `${id}.${p.id} explodeStart out of range`);
      assert.ok(Math.abs(p.explodeEnd - (p.explodeStart + 0.65)) < 1e-6, `${id}.${p.id} explodeEnd must equal start + 0.65`);
    }
  }
});

test('buildMegaMenu generates all 7 categories in exact order and hides empty sub-categories', () => {
  const menu = buildMegaMenu();
  assert.deepEqual(
    menu.map((m) => m.label),
    [
      'Microcontrollers',
      'Semiconductors',
      'Passive',
      'Sensors',
      'Power',
      'Actuators',
      'Prototyping',
    ]
  );

  // Raspberry Pi Pico is the ONLY coming-soon item left in the entire menu
  const comingSoonItems = menu.flatMap((c) =>
    c.subcategories.flatMap((s) => s.items.filter((i) => !i.available))
  );
  assert.equal(comingSoonItems.length, 1);
  assert.equal(comingSoonItems[0].label, 'Raspberry Pi Pico');

  // Empty future sub-categories stay hidden until components are added
  const allSubNames = menu.flatMap((c) => c.subcategories.map((s) => s.name));
  for (const hidden of ['Integrated Circuits', 'Potentiometers']) {
    assert.ok(!allSubNames.includes(hidden), `${hidden} should stay hidden while empty`);
  }
  for (const removed of ['Inductors', 'Temperature', 'Motion', 'Wires']) {
    assert.ok(!allSubNames.includes(removed), `${removed} should be removed`);
  }

  // Sensors exposes Light (3) and Distance (2)
  const sensors = menu.find((m) => m.id === 'sensors');
  assert.ok(sensors);
  assert.deepEqual(
    sensors.subcategories.map((s) => [s.name, s.items.length]),
    [
      ['Light', 3],
      ['Distance', 2],
    ]
  );

  // Power category exposes Batteries (3) and Regulators (1)
  const power = menu.find((m) => m.id === 'power');
  assert.ok(power);
  assert.deepEqual(
    power.subcategories.map((s) => [s.name, s.items.length]),
    [
      ['Batteries', 3],
      ['Regulators', 1],
    ]
  );

  // Actuators exposes Servo Motors (2) and DC Motors (1)
  const actuators = menu.find((m) => m.id === 'actuators');
  assert.ok(actuators);
  assert.deepEqual(
    actuators.subcategories.map((s) => [s.name, s.items.length]),
    [
      ['Servo Motors', 2],
      ['DC Motors', 1],
    ]
  );
});

test('searchComponents matches name, category, subcategory, and tagline', () => {
  assert.equal(searchComponents('').length, 20);
  assert.equal(searchComponents('esp32')[0].id, 'esp32-devkit');
  assert.equal(searchComponents('1n4007')[0].id, 'diode-1n4007');
  assert.equal(searchComponents('breadboard')[0].id, 'half-size-breadboard');
  assert.equal(searchComponents('cr2032')[0].id, 'cr2032-coin-cell');
  assert.equal(searchComponents('7805')[0].id, 'regulator-7805');
  assert.equal(searchComponents('ultrasonic')[0].id, 'hc-sr04-ultrasonic');
  assert.equal(searchComponents('sg90')[0].id, 'sg90-micro-servo');
  assert.equal(searchComponents('alkaline').length, 1);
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
