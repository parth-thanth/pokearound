import { useEffect, useMemo } from 'react';
import * as THREE from 'three';
import { getComponentById } from '../../data/components';
import { ExplodablePart, findPart } from './partMaterials';
import { ModelProps } from './CarbonFilmResistor';

const HEADER_PIN_COUNT_PER_SIDE = 15;
const HEADER_PITCH = 2.54;
const HEADER_Z_OFFSET = 12.7; // 25.4 mm row-to-row

export function Esp32DevKit({ explode }: ModelProps) {
  const data = getComponentById('esp32-devkit');

  // Carrier PCB silkscreen texture (55 × 28 mm)
  const pcbTexture = useMemo(() => {
    const canvas = document.createElement('canvas');
    canvas.width = 1024;
    canvas.height = 512;
    const ctx = canvas.getContext('2d');
    if (ctx) {
      ctx.fillStyle = '#181C22';
      ctx.fillRect(0, 0, 1024, 512);

      // Subtle copper traces
      ctx.strokeStyle = '#252C36';
      ctx.lineWidth = 5;
      for (let i = 0; i < 15; i++) {
        const x = 110 + i * 56;
        ctx.beginPath();
        ctx.moveTo(x, 42);
        ctx.lineTo(x, 128);
        ctx.lineTo(x - 16, 160);
        ctx.stroke();

        ctx.beginPath();
        ctx.moveTo(x, 470);
        ctx.lineTo(x, 384);
        ctx.lineTo(x - 16, 352);
        ctx.stroke();
      }

      // Silkscreen border & labels
      ctx.strokeStyle = '#C8D0DC';
      ctx.lineWidth = 3;
      ctx.strokeRect(20, 20, 984, 472);

      ctx.fillStyle = '#DCE3EC';
      ctx.font = '700 32px "Inter", sans-serif';
      ctx.fillText('ESP32-DEVKITC', 580, 92);
      ctx.font = '500 20px "JetBrains Mono", monospace';
      ctx.fillStyle = '#9EA8B8';
      ctx.fillText('EN', 690, 405);
      ctx.fillText('BOOT', 690, 124);

      // Gold pad rings for pin headers
      for (let i = 0; i < 15; i++) {
        const x = 110 + i * 56;
        for (const y of [32, 480]) {
          ctx.fillStyle = '#D4AF37';
          ctx.beginPath();
          ctx.arc(x, y, 13, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = '#0B0D10';
          ctx.beginPath();
          ctx.arc(x, y, 5.5, 0, Math.PI * 2);
          ctx.fill();
        }
      }
    }
    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = 4;
    return tex;
  }, []);

  // Shield can laser-etched marking texture
  const shieldTexture = useMemo(() => {
    const canvas = document.createElement('canvas');
    canvas.width = 512;
    canvas.height = 512;
    const ctx = canvas.getContext('2d');
    if (ctx) {
      ctx.fillStyle = '#CFD6DE';
      ctx.fillRect(0, 0, 512, 512);
      ctx.strokeStyle = '#B8C1CC';
      ctx.lineWidth = 10;
      ctx.strokeRect(24, 24, 464, 464);

      ctx.fillStyle = '#535C68';
      ctx.textAlign = 'center';
      ctx.font = '700 38px "Inter", sans-serif';
      ctx.fillText('ESP32-WROOM-32', 256, 200);
      ctx.font = '500 26px "JetBrains Mono", monospace';
      ctx.fillText('Wi-Fi + BT 4.2', 256, 258);
      ctx.font = '400 22px "JetBrains Mono", monospace';
      ctx.fillText('240 MHz DUAL CORE', 256, 308);
    }
    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = 4;
    return tex;
  }, []);

  // Instanced pin matrices (dual 15-pin headers)
  const { pinMatrices, plasticMatrices } = useMemo(() => {
    const pins: THREE.Matrix4[] = [];
    const plastics: THREE.Matrix4[] = [];
    const m = new THREE.Matrix4();
    const startX = -((HEADER_PIN_COUNT_PER_SIDE - 1) * HEADER_PITCH) / 2;

    for (const side of [-1, 1]) {
      const z = side * HEADER_Z_OFFSET;
      for (let i = 0; i < HEADER_PIN_COUNT_PER_SIDE; i++) {
        const x = startX + i * HEADER_PITCH;
        m.makeTranslation(x, -4.2, z);
        pins.push(m.clone());
        m.makeTranslation(x, -2.05, z);
        plastics.push(m.clone());
      }
    }
    return { pinMatrices: pins, plasticMatrices: plastics };
  }, []);

  useEffect(() => {
    return () => {
      pcbTexture.dispose();
      shieldTexture.dispose();
    };
  }, [pcbTexture, shieldTexture]);

  // Meander 2.4 GHz PCB antenna segments (positioned on the -X overhanging tip of WROOM-32)
  const antennaSegments: Array<{ pos: [number, number, number]; size: [number, number, number] }> = [
    { pos: [-22.6, 2.55, 5.2], size: [0.55, 0.14, 7.6] },
    { pos: [-21.1, 2.55, 8.7], size: [3.2, 0.14, 0.55] },
    { pos: [-19.7, 2.55, 4.1], size: [0.55, 0.14, 9.6] },
    { pos: [-21.4, 2.55, -0.4], size: [3.8, 0.14, 0.55] },
    { pos: [-23.0, 2.55, -3.2], size: [0.55, 0.14, 6.2] },
    { pos: [-20.5, 2.55, -6.0], size: [5.4, 0.14, 0.55] },
    { pos: [-18.1, 2.55, -3.5], size: [0.55, 0.14, 5.4] },
  ];

  return (
    <group>
      {/* RF Metal Shield Can */}
      <ExplodablePart part={findPart(data.parts, 'metal-shield')} explode={explode}>
        <mesh position={[-7.5, 4.1, 0]} castShadow receiveShadow>
          <boxGeometry args={[17.6, 2.6, 16.4]} />
          <meshPhysicalMaterial color="#CFD8E3" roughness={0.25} metalness={1} />
        </mesh>
        <mesh position={[-7.5, 5.42, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[16.8, 15.6]} />
          <meshPhysicalMaterial map={shieldTexture} roughness={0.32} metalness={0.85} />
        </mesh>
      </ExplodablePart>

      {/* ESP32 chip */}
      <ExplodablePart part={findPart(data.parts, 'esp32-chip')} explode={explode}>
        <mesh position={[-6.8, 3.05, -2.0]} castShadow>
          <boxGeometry args={[6.0, 0.9, 6.0]} />
          <meshPhysicalMaterial color="#181A1F" roughness={0.35} metalness={0} />
        </mesh>
        <mesh position={[-6.8, 2.64, -2.0]}>
          <boxGeometry args={[6.28, 0.18, 6.28]} />
          <meshPhysicalMaterial color="#C8CDD4" roughness={0.25} metalness={1} />
        </mesh>
      </ExplodablePart>

      {/* Flash memory (commonly 4 MB SPI flash) */}
      <ExplodablePart part={findPart(data.parts, 'flash-memory')} explode={explode}>
        <mesh position={[-10.4, 3.15, 4.4]} castShadow>
          <boxGeometry args={[4.8, 1.1, 4.0]} />
          <meshPhysicalMaterial color="#1E2025" roughness={0.35} metalness={0} />
        </mesh>
      </ExplodablePart>

      {/* 2.4 GHz Meandered PCB Antenna (warm gold pads, metalness 1) */}
      <ExplodablePart part={findPart(data.parts, 'pcb-antenna')} explode={explode}>
        {antennaSegments.map((seg, idx) => (
          <mesh key={idx} position={seg.pos}>
            <boxGeometry args={seg.size} />
            <meshPhysicalMaterial color="#EBB84D" roughness={0.22} metalness={1} />
          </mesh>
        ))}
      </ExplodablePart>

      {/* Stationary WROOM-32 Sub-Module PCB (matte black) */}
      <group>
        <mesh position={[-10.5, 2.0, 0]} castShadow receiveShadow>
          <boxGeometry args={[25.5, 0.95, 18.0]} />
          <meshPhysicalMaterial color="#14171A" roughness={0.82} metalness={0} />
        </mesh>
        <mesh position={[-3.2, 2.85, 4.2]}>
          <boxGeometry args={[3.2, 0.72, 2.5]} />
          <meshPhysicalMaterial color="#D4DCE5" roughness={0.25} metalness={1} />
        </mesh>
      </group>

      {/* USB-to-UART bridge chip (CP2102) */}
      <ExplodablePart part={findPart(data.parts, 'usb-uart-chip')} explode={explode}>
        <mesh position={[14.5, 1.35, 2.2]} castShadow>
          <boxGeometry args={[5.0, 1.0, 5.0]} />
          <meshPhysicalMaterial color="#1A1D21" roughness={0.35} metalness={0} />
        </mesh>
        <mesh position={[14.5, 0.92, 2.2]}>
          <boxGeometry args={[5.6, 0.22, 5.6]} />
          <meshPhysicalMaterial color="#D4DCE5" roughness={0.25} metalness={1} />
        </mesh>
      </ExplodablePart>

      {/* USB Connector */}
      <ExplodablePart part={findPart(data.parts, 'usb-connector')} explode={explode}>
        <mesh position={[24.6, 2.35, 0]} castShadow receiveShadow>
          <boxGeometry args={[6.4, 2.9, 7.6]} />
          <meshPhysicalMaterial color="#D4DCE5" roughness={0.25} metalness={1} />
        </mesh>
        <mesh position={[27.85, 2.35, 0]}>
          <boxGeometry args={[0.25, 1.8, 6.2]} />
          <meshPhysicalMaterial color="#121417" roughness={0.35} metalness={0} />
        </mesh>
      </ExplodablePart>

      {/* 3.3 V Regulator (AMS1117) */}
      <ExplodablePart part={findPart(data.parts, 'regulator-3v3')} explode={explode}>
        <mesh position={[12.8, 1.65, -7.8]} castShadow>
          <boxGeometry args={[6.5, 1.6, 3.6]} />
          <meshPhysicalMaterial color="#1A1D22" roughness={0.35} metalness={0} />
        </mesh>
        <mesh position={[12.8, 1.15, -10.2]}>
          <boxGeometry args={[3.1, 0.45, 1.6]} />
          <meshPhysicalMaterial color="#D4DCE5" roughness={0.25} metalness={1} />
        </mesh>
      </ExplodablePart>

      {/* EN and BOOT tactile buttons */}
      <ExplodablePart part={findPart(data.parts, 'en-boot-buttons')} explode={explode}>
        {([-6.5, 6.5] as const).map((zPos, i) => (
          <group key={i} position={[20.5, 1.35, zPos]}>
            <mesh castShadow>
              <boxGeometry args={[3.2, 1.1, 2.4]} />
              <meshPhysicalMaterial color="#D4DCE5" roughness={0.25} metalness={1} />
            </mesh>
            <mesh position={[0, 0.68, 0]}>
              <boxGeometry args={[1.6, 0.45, 1.2]} />
              <meshPhysicalMaterial color="#272A30" roughness={0.35} metalness={0} />
            </mesh>
          </group>
        ))}
      </ExplodablePart>

      {/* Stationary Carrier PCB (matte black, 55 × 1.6 × 28 mm) */}
      <group>
        <mesh castShadow receiveShadow>
          <boxGeometry args={[55.0, 1.6, 28.0]} />
          <meshPhysicalMaterial color="#15191D" roughness={0.82} metalness={0} />
        </mesh>
        <mesh position={[0, 0.82, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
          <planeGeometry args={[54.8, 27.8]} />
          <meshPhysicalMaterial map={pcbTexture} roughness={0.82} metalness={0} />
        </mesh>
      </group>

      {/* Dual 15-pin 2.54 mm male GPIO headers */}
      <ExplodablePart part={findPart(data.parts, 'gpio-headers')} explode={explode}>
        <InstancedBlocks
          matrices={pinMatrices}
          size={[0.64, 6.8, 0.64]}
          color="#EBB84D"
          roughness={0.22}
          metalness={1}
        />
        <InstancedBlocks
          matrices={plasticMatrices}
          size={[2.46, 2.5, 2.46]}
          color="#1A1B1E"
          roughness={0.35}
          metalness={0}
        />
      </ExplodablePart>
    </group>
  );
}

interface InstancedBlocksProps {
  matrices: readonly THREE.Matrix4[];
  size: [number, number, number];
  color: string;
  roughness: number;
  metalness: number;
}

function InstancedBlocks({ matrices, size, color, roughness, metalness }: InstancedBlocksProps) {
  const geo = useMemo(() => new THREE.BoxGeometry(size[0], size[1], size[2]), [size[0], size[1], size[2]]);
  const mat = useMemo(
    () => new THREE.MeshPhysicalMaterial({ color, roughness, metalness }),
    [color, roughness, metalness]
  );

  useEffect(() => {
    return () => {
      mat.dispose();
    };
  }, [mat]);

  return (
    <instancedMesh
      args={[geo, mat, matrices.length]}
      castShadow
      receiveShadow
      ref={(mesh) => {
        if (!mesh) return;
        for (let i = 0; i < matrices.length; i++) {
          mesh.setMatrixAt(i, matrices[i]);
        }
        mesh.instanceMatrix.needsUpdate = true;
      }}
    />
  );
}
