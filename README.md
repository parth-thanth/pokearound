# Poke Around

Every gadget has a secret. Go find it.

An interactive 3D explorer of electronic components built to real millimeter scale (`1 unit = 1 mm`). Slide components open layer by layer to inspect internal construction, read verified datasheet specifications, and hover any sub-part to learn how it works.

## Features

- **Procedural 3D Models (Zero External Assets)**: All 20 components are constructed in code with Three.js geometry and procedural studio softbox lighting — no external `.glb` models, images, or HDRIs.
- **Exploded View Slider**: Smooth, spring-damped `Closed — Poke it open` range slider with staggered layer peeling, leader lines, inner-part reveal thresholds, and `Space` / arrow key controls.
- **Hover & Click Inspection**: Hover to see a part's name, click to see what it does. The hovered or selected part gets a soft cyan outline while other parts dim; clicking opens a clean rounded description card next to the part, dismissible via close button, empty space, Escape, or dragging. Supports touch tap and full keyboard access from the Parts list.
- **Data-Driven Mega Menu & Search**: Single-line sticky navigation generated dynamically from typed local data files, plus a `Cmd/Ctrl + K` command search overlay, mobile accordion drawer, an About / Contact page, and a dedicated `404` page for unknown routes or component slugs.
- **Light & Dark Themes**: Off-white (`#F5F5F3`) and deep charcoal (`#0B0B0C`) palettes with electric cyan (`#22D3EE`) reserved strictly for highlights, selection, focus rings, and progress feedback.
- **Performance & Accessibility**:
  - On-demand `requestAnimationFrame` exponential smoothing in `useExplode` that stops when settled (zero idle CPU burn).
  - Guarded transform, outline, and material opacity mutations inside `ExplodablePart`.
  - Respects `prefers-reduced-motion` across Framer Motion, Lenis smooth scroll, camera dolly-in, turntable rotation, and stage fade-in.
  - Skip-to-content link, semantic landmarks, ARIA labels/live regions, and visible 2 px `#22D3EE` focus outlines across controls.

## Included Components

| Category | Component | Parts |
| --- | --- | --- |
| Microcontrollers | ESP32 DevKit (WROOM-32) | Metal RF shield, ESP32 SoC, flash memory chip, PCB antenna, USB port, USB-to-UART chip, voltage regulator, EN / BOOT buttons, GPIO headers |
| Microcontrollers | Arduino Uno R3 | ATmega328P microcontroller, DIP socket, USB-B port, voltage regulator, 16 MHz crystal, reset button, header pins, USB-to-serial chip, status LEDs |
| Semiconductors | 5 mm LED | Epoxy lens (dome), flat edge marker, semiconductor die (chip), bond wire, reflector cup / anvil (cathode), post (anode), leads (legs) |
| Semiconductors | 1N4007 Rectifier Diode | Cathode band, epoxy body, silicon PN junction (die), internal contacts, leads |
| Semiconductors | BC547 NPN Transistor | Plastic body, silicon die, bond wires, collector lead, base lead, emitter lead |
| Passive | Carbon Film Resistor (330 Ω, 1/4 W) | Color bands (orange, orange, brown, gold), protective coating, resistive film, ceramic core, end caps, leads |
| Passive | Electrolytic Capacitor | Safety vent, plastic sleeve, aluminum can, wound foil and electrolyte, rubber seal, leads |
| Sensors | LDR Photoresistor (5 mm) | Clear epoxy coating, cadmium sulfide track, metal electrodes, ceramic base, leads |
| Sensors | Photodiode (5 mm Clear) | Clear epoxy lens, flat rim marker, silicon PIN die, bond wire, metal anvil and post, leads |
| Sensors | BH1750 Light Sensor Module | Optical dome window, BH1750FVI sensor chip, 3.3 V regulator, pull-up resistors, PCB breakout board, I2C header pins |
| Sensors | HC-SR04 Ultrasonic Sensor | Metal mesh grilles, transducer housings (T and R), piezoelectric discs, timing crystal (4 MHz), driver and echo ICs, PCB board, 4-pin header |
| Sensors | VL53L0X Time-of-Flight Sensor | Optical cover window, VCSEL laser emitter, SPAD detector array, sensor module housing, PCB breakout board, I2C header pins |
| Power | AA Alkaline Battery | Printed label, steel can, positive terminal cap, manganese dioxide cathode, separator, zinc anode gel, brass current collector, seal and safety vent, negative terminal cap |
| Power | 9V Battery (PP3, 6LR61) | Printed label, steel jacket, snap terminals, six cells in series, contact plates, insulating base |
| Power | CR2032 Coin Cell | Positive can, manganese dioxide cathode, separator and electrolyte, lithium anode, gasket seal, negative cap |
| Power | 7805 Voltage Regulator (TO-220) | Metal heat-sink tab, plastic body, silicon die, bond wires, input lead, ground lead, output lead |
| Actuators | SG90 Micro Servo | Servo horn, top cover, plastic gear train, potentiometer, brushed DC motor, control PCB and chip, bottom case and wires |
| Actuators | MG996R Metal-Gear Servo | Double-arm servo horn, top case and output spline, metal gear train, feedback potentiometer, high-torque DC motor, digital control PCB, bottom case and cable |
| Actuators | 130 Brushed DC Motor | Output shaft, steel outer can, curved permanent magnets, wound rotor (armature), commutator, contact brushes, rear plastic end bell |
| Prototyping | Half-size Breadboard | ABS top housing, center channel, terminal strips, power rails, metal spring clips, backing plate |

## Tech Stack

- **UI & Build**: React 19, Vite 8, TypeScript, Tailwind CSS v4
- **3D Engine**: Three.js, `@react-three/fiber`, `@react-three/drei`
- **Motion & State**: Framer Motion, Lenis smooth scroll, Zustand

## Running Locally

```bash
npm install
npm run dev
```

Build for production:

```bash
npm run build
```

Run pure logic unit tests:

```bash
npx tsx --test src/data/menu.test.ts
```

## Deep Linking & 404 Handling

- Open a specific component, theme, or exploded state via query parameters: `/?component=led-5mm&theme=dark&explode=0.8`.
- Visit `/about` for the About / Contact page.
- Unknown pathnames or unrecognized `?component=` values render a minimalist `404` page with quick actions to return to the library or open component search.

## Adding a New Component

1. Add the component's `ComponentId` to `src/data/types.ts`.
2. Add its real-world millimeter dimensions, camera framing, verified specs, outermost-first `parts` list (with `explodeVector`, `explodeStart`, `explodeEnd`, and optional `revealThreshold`), optional `note` or `warning`, and datasheet sources to `src/data/components.ts`. The mega menu, search overlay, and home grid update automatically.
3. Create its procedural 3D model under `src/three/models/`, wrapping each sub-part in `<ExplodablePart>` using part IDs that match `src/data/components.ts` 1:1.
4. Register the model in `src/three/models/ModelRegistry.tsx` and optionally add an idle silhouette in `src/three/scene/CardPreview.tsx`.
5. Add or update assertions in `src/data/menu.test.ts` and run `npx tsx --test src/data/menu.test.ts`, `npm run lint`, and `npm run build`.

## Built by Parth Thanth

- Email: [thanthparth02@gmail.com](mailto:thanthparth02@gmail.com)
- Instagram: [@par_th_anth02](https://www.instagram.com/par_th_anth02)
- LinkedIn: [linkedin.com/in/parththanth](https://www.linkedin.com/in/parththanth)
