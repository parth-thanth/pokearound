# Poke Around

Every gadget has a secret. Go find it.

An interactive 3D explorer of electronic components built to real millimeter scale (`1 unit = 1 mm`). Slide components open layer by layer to inspect internal construction, read verified datasheet specifications, and hover any sub-part to learn how it works.

## Features

- **Procedural 3D Models (Zero External Assets)**: All 8 components are constructed in code with Three.js geometry and procedural studio softbox lighting — no external `.glb` models, images, or HDRIs.
- **Exploded View Slider**: Smooth, spring-damped `Closed — Poke it open` range slider with staggered layer peeling, leader lines, inner-part reveal thresholds, and `Space` / arrow key controls.
- **Hover & Click Inspection**: Hover to see a part's name, click to see what it does. The hovered or selected part gets a soft cyan outline while other parts dim; clicking opens a clean rounded description card next to the part, dismissible via close button, empty space, Escape, or dragging. Supports touch tap and full keyboard access from the Parts list.
- **Data-Driven Mega Menu & Search**: Single-line sticky navigation generated dynamically from typed local data files, plus a `Cmd/Ctrl + K` command search overlay, mobile accordion drawer, an About / Contact page, and a dedicated `404` page for unknown routes or component slugs.
- **Light & Dark Themes**: Off-white (`#F5F5F3`) and deep charcoal (`#0B0B0C`) palettes with electric cyan (`#22D3EE`) reserved strictly for highlights, selection, focus rings, and progress feedback.
- **Performance & Accessibility**:
  - On-demand `requestAnimationFrame` exponential smoothing in `useExplode` that stops when settled (zero idle CPU burn).
  - Guarded transform, outline, and material opacity mutations inside `ExplodablePart`.
  - Respects `prefers-reduced-motion` across Framer Motion, Lenis smooth scroll, camera dolly-in, turntable rotation, and stage fade-in.
  - Skip-to-content link, semantic landmarks, ARIA labels/live regions, and visible 2 px `#22D3EE` focus outlines across controls.

## Included Components (v1)

| Category | Component | Parts |
| --- | --- | --- |
| Passive | Carbon Film Resistor (330 Ω, 1/4 W) | Color bands (orange, orange, brown, gold), protective coating, resistive film, ceramic core, end caps, leads |
| Passive | Electrolytic Capacitor | Safety vent, plastic sleeve, aluminum can, wound foil and electrolyte, rubber seal, leads |
| Semiconductors | 5 mm LED | Epoxy lens (dome), flat edge marker, semiconductor die (chip), bond wire, reflector cup / anvil (cathode), post (anode), leads (legs) |
| Semiconductors | 1N4007 Rectifier Diode | Cathode band, epoxy body, silicon PN junction (die), internal contacts, leads |
| Semiconductors | BC547 NPN Transistor | Plastic body, silicon die, bond wires, collector lead, base lead, emitter lead |
| Microcontrollers | Arduino Uno R3 | ATmega328P microcontroller, DIP socket, USB-B port, voltage regulator, 16 MHz crystal, reset button, header pins, USB-to-serial chip, status LEDs |
| Microcontrollers | ESP32 DevKit (WROOM-32) | Metal RF shield, ESP32 SoC, flash memory chip, PCB antenna, USB port, USB-to-UART chip, voltage regulator, EN / BOOT buttons, GPIO headers |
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
