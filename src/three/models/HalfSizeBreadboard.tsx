import { useEffect, useMemo } from 'react';
import * as THREE from 'three';
import { getComponentById } from '../../data/components';
import { ExplodablePart, findPart } from './partMaterials';
import { ModelProps } from './CarbonFilmResistor';

const COLS = 30;
const PITCH = 2.54;
const BOARD_W = 83.5;
const BOARD_D = 54.5;
const TOP_H = 5.4;

function colToX(col: number): number {
  return (col - (COLS - 1) / 2) * PITCH;
}

// Half-size breadboard Z row coordinates matching real 2.54 mm spacing & 7.62 mm DIP gap
const TERM_ROWS_TOP = [-16.51, -13.97, -11.43, -8.89, -6.35]; // a..e (offset from center)
const TERM_ROWS_BOT = [6.35, 8.89, 11.43, 13.97, 16.51]; // f..j
const RAIL_ROWS = [-23.2, -20.66, 20.66, 23.2];

function isRailHoleActive(col: number): boolean {
  // 5 groups of 5 holes with 1-column gaps between groups (standard 25 holes per rail)
  return col >= 2 && col <= 27 && (col - 2) % 6 !== 5;
}

export function HalfSizeBreadboard({ explode }: ModelProps) {
  const data = getComponentById('half-size-breadboard');

  // Procedural top-housing silkscreen texture (red/blue power rail stripes, row numbers, a-j labels)
  const topTexture = useMemo(() => {
    const canvas = document.createElement('canvas');
    canvas.width = 1670;
    canvas.height = 1090;
    const ctx = canvas.getContext('2d');
    if (ctx) {
      ctx.fillStyle = '#F3F2EE';
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      const scaleX = canvas.width / BOARD_W;
      const scaleZ = canvas.height / BOARD_D;
      const toPxX = (x: number) => canvas.width / 2 + x * scaleX;
      const toPxY = (z: number) => canvas.height / 2 + z * scaleZ;

      // Red (+) and Blue (−) power rail stripes
      const stripes = [
        { z: -25.15, color: '#D12C2C' },
        { z: -18.72, color: '#1F5FC4' },
        { z: 18.72, color: '#D12C2C' },
        { z: 25.15, color: '#1F5FC4' },
      ];
      for (const s of stripes) {
        ctx.fillStyle = s.color;
        ctx.fillRect(toPxX(-35.5), toPxY(s.z) - 4, 71 * scaleX, 8);
      }

      // Subtle center DIP trough shading
      ctx.fillStyle = '#E4E2DC';
      ctx.fillRect(toPxX(-41.75), toPxY(-2.9), BOARD_W * scaleX, 5.8 * scaleZ);

      // Row numbers (1, 5, 10, 15, 20, 25, 30)
      ctx.fillStyle = '#5B5E65';
      ctx.font = '600 22px "JetBrains Mono", monospace';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      for (const rowNum of [1, 5, 10, 15, 20, 25, 30]) {
        const x = colToX(rowNum - 1);
        ctx.fillText(String(rowNum), toPxX(x), toPxY(-4.15));
        ctx.fillText(String(rowNum), toPxX(x), toPxY(4.15));
      }

      // + / − markings beside rails
      ctx.font = '700 26px "Inter", sans-serif';
      for (const x of [-38.2, 38.2]) {
        ctx.fillStyle = '#D12C2C';
        ctx.fillText('+', toPxX(x), toPxY(-23.2));
        ctx.fillText('+', toPxX(x), toPxY(20.66));
        ctx.fillStyle = '#1F5FC4';
        ctx.fillText('−', toPxX(x), toPxY(-20.66));
        ctx.fillText('−', toPxX(x), toPxY(23.2));
      }
    }
    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = 4;
    return tex;
  }, []);

  // Instanced hole positions (400 tie-points)
  const holeMatrices = useMemo(() => {
    const list: THREE.Matrix4[] = [];
    const m = new THREE.Matrix4();
    const y = TOP_H + 0.04; // physically offset above top surface to eliminate Z-fighting

    // Terminal strip holes (30 × 10 = 300)
    for (let c = 0; c < COLS; c++) {
      const x = colToX(c);
      for (const z of [...TERM_ROWS_TOP, ...TERM_ROWS_BOT]) {
        m.makeTranslation(x, y, z);
        list.push(m.clone());
      }
    }
    // Power rail holes (25 × 4 = 100)
    for (let c = 0; c < COLS; c++) {
      if (!isRailHoleActive(c)) continue;
      const x = colToX(c);
      for (const z of RAIL_ROWS) {
        m.makeTranslation(x, y, z);
        list.push(m.clone());
      }
    }
    return list;
  }, []);

  // Instanced phosphor-bronze 5-hole terminal clip strips (60 strips)
  const clipMatrices = useMemo(() => {
    const list: THREE.Matrix4[] = [];
    const m = new THREE.Matrix4();
    for (let c = 0; c < COLS; c++) {
      const x = colToX(c);
      m.makeTranslation(x, 2.25, -11.43);
      list.push(m.clone());
      m.makeTranslation(x, 2.25, 11.43);
      list.push(m.clone());
    }
    return list;
  }, []);

  const holeGeo = useMemo(() => new THREE.BoxGeometry(1.18, 0.14, 1.18), []);
  const holeMat = useMemo(
    () => new THREE.MeshPhysicalMaterial({ color: '#15171A', roughness: 0.9, metalness: 0 }),
    []
  );

  const clipGeo = useMemo(() => new THREE.BoxGeometry(1.38, 2.15, 12.1), []);
  const clipMat = useMemo(
    () => new THREE.MeshPhysicalMaterial({ color: '#E8B84B', roughness: 0.25, metalness: 1 }),
    []
  );

  useEffect(() => {
    return () => {
      topTexture.dispose();
      holeMat.dispose();
      clipMat.dispose();
    };
  }, [topTexture, holeMat, clipMat]);

  return (
    <group>
      {/* ABS Plastic Housing with silkscreen & 400 instanced chamfered holes */}
      <ExplodablePart part={findPart(data.parts, 'plastic-housing')} explode={explode}>
        <mesh position={[0, TOP_H / 2, 0]} castShadow receiveShadow>
          <boxGeometry args={[BOARD_W, TOP_H, BOARD_D]} />
          <meshPhysicalMaterial color="#DFDDD5" roughness={0.35} metalness={0} />
        </mesh>
        {/* Silkscreen top face offset by +0.015 to avoid coplanar artifacts */}
        <mesh position={[0, TOP_H + 0.015, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
          <planeGeometry args={[BOARD_W - 0.1, BOARD_D - 0.1]} />
          <meshPhysicalMaterial map={topTexture} roughness={0.35} metalness={0} />
        </mesh>
        {/* 400 dark square holes */}
        <instancedMesh
          args={[holeGeo, holeMat, holeMatrices.length]}
          ref={(mesh) => {
            if (!mesh) return;
            for (let i = 0; i < holeMatrices.length; i++) {
              mesh.setMatrixAt(i, holeMatrices[i]);
            }
            mesh.instanceMatrix.needsUpdate = true;
          }}
        />
      </ExplodablePart>

      {/* Recessed 7.62 mm center DIP channel */}
      <ExplodablePart part={findPart(data.parts, 'center-channel')} explode={explode}>
        <mesh position={[0, TOP_H + 0.03, 0]}>
          <boxGeometry args={[BOARD_W - 0.4, 0.14, 7.62]} />
          <meshPhysicalMaterial color="#D1CFC7" roughness={0.35} metalness={0} />
        </mesh>
      </ExplodablePart>

      {/* Terminal strip zone plates (a–e and f–j, 5 connected holes per column) */}
      <ExplodablePart part={findPart(data.parts, 'terminal-strips')} explode={explode}>
        <mesh position={[0, 3.85, -11.43]} receiveShadow>
          <boxGeometry args={[COLS * PITCH, 0.28, 12.6]} />
          <meshPhysicalMaterial
            color="#E5E4DE"
            roughness={0.35}
            metalness={0}
            transparent
            opacity={0.72}
          />
        </mesh>
        <mesh position={[0, 3.85, 11.43]} receiveShadow>
          <boxGeometry args={[COLS * PITCH, 0.28, 12.6]} />
          <meshPhysicalMaterial
            color="#E5E4DE"
            roughness={0.35}
            metalness={0}
            transparent
            opacity={0.72}
          />
        </mesh>
      </ExplodablePart>

      {/* 60 phosphor-bronze 5-hole spring contact clips */}
      <ExplodablePart part={findPart(data.parts, 'spring-clips')} explode={explode}>
        <instancedMesh
          args={[clipGeo, clipMat, clipMatrices.length]}
          castShadow
          receiveShadow
          ref={(mesh) => {
            if (!mesh) return;
            for (let i = 0; i < clipMatrices.length; i++) {
              mesh.setMatrixAt(i, clipMatrices[i]);
            }
            mesh.instanceMatrix.needsUpdate = true;
          }}
        />
      </ExplodablePart>

      {/* 4 continuous power rail bus strips (+ and −) */}
      <ExplodablePart part={findPart(data.parts, 'power-rails')} explode={explode}>
        {RAIL_ROWS.map((z, idx) => (
          <mesh key={idx} position={[0, 2.25, z]} castShadow receiveShadow>
            <boxGeometry args={[68.5, 2.1, 1.32]} />
            <meshPhysicalMaterial
              color={idx === 0 || idx === 2 ? '#EBB84D' : '#D9A641'}
              roughness={0.25}
              metalness={1}
            />
          </mesh>
        ))}
      </ExplodablePart>

      {/* Insulating lower channel tray & adhesive foam backing */}
      <ExplodablePart part={findPart(data.parts, 'adhesive-backing')} explode={explode}>
        <mesh position={[0, 0.55, 0]} castShadow receiveShadow>
          <boxGeometry args={[BOARD_W - 0.6, 1.2, BOARD_D - 0.6]} />
          <meshPhysicalMaterial color="#D6D3CB" roughness={0.35} metalness={0} />
        </mesh>
        <mesh position={[0, -0.35, 0]} receiveShadow>
          <boxGeometry args={[BOARD_W - 2.0, 0.7, BOARD_D - 2.0]} />
          <meshPhysicalMaterial color="#C8C4B8" roughness={0.9} metalness={0} />
        </mesh>
      </ExplodablePart>
    </group>
  );
}
