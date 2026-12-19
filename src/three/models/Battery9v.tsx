import { useEffect, useMemo } from 'react';
import * as THREE from 'three';
import { getComponentById } from '../../data/components';
import { ExplodablePart, findPart } from './partMaterials';
import { ModelProps } from './CarbonFilmResistor';

function roundedRectShape(w: number, d: number, r: number): THREE.Shape {
  const s = new THREE.Shape();
  const hw = w / 2;
  const hd = d / 2;
  s.moveTo(-hw + r, -hd);
  s.lineTo(hw - r, -hd);
  s.quadraticCurveTo(hw, -hd, hw, -hd + r);
  s.lineTo(hw, hd - r);
  s.quadraticCurveTo(hw, hd, hw - r, hd);
  s.lineTo(-hw + r, hd);
  s.quadraticCurveTo(-hw, hd, -hw, hd - r);
  s.lineTo(-hw, -hd + r);
  s.quadraticCurveTo(-hw, -hd, -hw + r, -hd);
  return s;
}

function makeHollowBox(
  w: number,
  d: number,
  r: number,
  wall: number,
  height: number,
  yBottom: number
): THREE.ExtrudeGeometry {
  const outer = roundedRectShape(w, d, r);
  const inner = roundedRectShape(w - wall * 2, d - wall * 2, Math.max(0.6, r - wall));
  const hole = new THREE.Path(inner.getPoints(24).reverse());
  outer.holes.push(hole);
  const geo = new THREE.ExtrudeGeometry(outer, {
    depth: height,
    bevelEnabled: false,
    curveSegments: 16,
  });
  geo.rotateX(-Math.PI / 2);
  geo.translate(0, yBottom, 0);
  geo.computeVertexNormals();
  return geo;
}

export function Battery9v({ explode }: ModelProps) {
  const data = getComponentById('battery-9v');

  // Crisp printed front/back wrap graphic for 9V PP3 / 6LR61
  const labelTex = useMemo(() => {
    const c = document.createElement('canvas');
    c.width = 512;
    c.height = 768;
    const ctx = c.getContext('2d')!;
    ctx.fillStyle = '#191C21';
    ctx.fillRect(0, 0, 512, 768);

    const copper = ctx.createLinearGradient(0, 0, 0, 240);
    copper.addColorStop(0, '#C98A52');
    copper.addColorStop(0.5, '#D89E68');
    copper.addColorStop(1, '#9E622F');
    ctx.fillStyle = copper;
    ctx.fillRect(0, 0, 512, 232);

    ctx.fillStyle = '#F5F5F3';
    ctx.fillRect(0, 232, 512, 8);

    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = '#111111';
    ctx.font = '800 54px "JetBrains Mono", monospace';
    ctx.fillText('ALKALINE', 256, 118);

    ctx.fillStyle = '#F5F5F3';
    ctx.font = '800 132px "Inter", sans-serif';
    ctx.fillText('9V', 256, 376);

    ctx.fillStyle = '#D89E68';
    ctx.font = '700 42px "JetBrains Mono", monospace';
    ctx.fillText('6LR61 · PP3', 256, 488);

    ctx.fillStyle = '#9AA3AF';
    ctx.font = '600 32px "JetBrains Mono", monospace';
    ctx.fillText('−        +', 256, 610);
    ctx.font = '500 24px "JetBrains Mono", monospace';
    ctx.fillText('SIX 1.5 V CELLS', 256, 682);

    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = 4;
    return tex;
  }, []);

  const geos = useMemo(() => {
    const jacket = makeHollowBox(26.1, 17.1, 2.2, 0.75, 43.2, 2.0);
    const label = makeHollowBox(26.5, 17.5, 2.35, 0.16, 42.6, 2.3);
    const topPlateShape = roundedRectShape(25.6, 16.6, 2.0);
    const topPlate = new THREE.ExtrudeGeometry(topPlateShape, {
      depth: 1.6,
      bevelEnabled: true,
      bevelSize: 0.15,
      bevelThickness: 0.15,
      bevelSegments: 2,
    });
    topPlate.rotateX(-Math.PI / 2);
    topPlate.translate(0, 44.2, 0);
    topPlate.computeVertexNormals();

    const baseShape = roundedRectShape(25.8, 16.8, 2.1);
    const base = new THREE.ExtrudeGeometry(baseShape, {
      depth: 2.0,
      bevelEnabled: true,
      bevelSize: 0.12,
      bevelThickness: 0.12,
      bevelSegments: 2,
    });
    base.rotateX(-Math.PI / 2);
    base.translate(0, 0.12, 0);
    base.computeVertexNormals();

    // Hexagonal negative snap socket
    const hexOuter = new THREE.Shape();
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2 + Math.PI / 6;
      const x = Math.cos(a) * 3.85;
      const y = Math.sin(a) * 3.85;
      if (i === 0) hexOuter.moveTo(x, y);
      else hexOuter.lineTo(x, y);
    }
    hexOuter.closePath();
    const hexHole = new THREE.Path();
    hexHole.absarc(0, 0, 2.2, 0, Math.PI * 2, true);
    hexOuter.holes.push(hexHole);
    const hexSocket = new THREE.ExtrudeGeometry(hexOuter, {
      depth: 2.8,
      bevelEnabled: true,
      bevelSize: 0.18,
      bevelThickness: 0.16,
      bevelSegments: 2,
    });
    hexSocket.rotateX(-Math.PI / 2);
    hexSocket.translate(-6.35, 45.7, 0);
    hexSocket.computeVertexNormals();

    return { jacket, label, topPlate, base, hexSocket };
  }, []);

  useEffect(() => {
    return () => {
      labelTex.dispose();
      Object.values(geos).forEach((g) => g.dispose());
    };
  }, [labelTex, geos]);

  // Six AAAA-size cells arranged 3 across X × 2 deep Z
  const cellPositions: Array<{ x: number; z: number; flip: boolean }> = [
    { x: -7.9, z: -3.9, flip: false },
    { x: 0, z: -3.9, flip: true },
    { x: 7.9, z: -3.9, flip: false },
    { x: 7.9, z: 3.9, flip: true },
    { x: 0, z: 3.9, flip: false },
    { x: -7.9, z: 3.9, flip: true },
  ];

  return (
    <group>
      {/* 1. Printed label sleeve + front/back graphic plates */}
      <ExplodablePart part={findPart(data.parts, 'printed-label')} explode={explode}>
        <mesh geometry={geos.label} castShadow receiveShadow>
          <meshPhysicalMaterial color="#1B1E24" roughness={0.34} metalness={0.05} />
        </mesh>
        <mesh position={[0, 23.6, 8.81]}>
          <planeGeometry args={[22.0, 41.0]} />
          <meshPhysicalMaterial map={labelTex} roughness={0.34} metalness={0.05} />
        </mesh>
        <mesh position={[0, 23.6, -8.81]} rotation={[0, Math.PI, 0]}>
          <planeGeometry args={[22.0, 41.0]} />
          <meshPhysicalMaterial map={labelTex} roughness={0.34} metalness={0.05} />
        </mesh>
      </ExplodablePart>

      {/* 2. Steel jacket */}
      <ExplodablePart part={findPart(data.parts, 'steel-jacket')} explode={explode}>
        <mesh geometry={geos.jacket} castShadow receiveShadow>
          <meshPhysicalMaterial color="#CCD4DD" roughness={0.25} metalness={0.95} />
        </mesh>
      </ExplodablePart>

      {/* 3. Snap terminals (+ small round stud, − larger hexagonal socket) */}
      <ExplodablePart part={findPart(data.parts, 'snap-terminals')} explode={explode}>
        <mesh geometry={geos.topPlate} castShadow receiveShadow>
          <meshPhysicalMaterial color="#1D2026" roughness={0.62} metalness={0} />
        </mesh>
        {/* Positive male round snap (+6.35 mm X) */}
        <mesh position={[6.35, 47.15, 0]} castShadow>
          <cylinderGeometry args={[2.1, 2.25, 2.8, 32]} />
          <meshPhysicalMaterial color="#DCE2E9" roughness={0.18} metalness={1} />
        </mesh>
        <mesh position={[6.35, 48.25, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[2.15, 0.34, 10, 32]} />
          <meshPhysicalMaterial color="#E4E9EF" roughness={0.16} metalness={1} />
        </mesh>
        {/* Negative female hexagonal snap (−6.35 mm X) */}
        <mesh geometry={geos.hexSocket} castShadow>
          <meshPhysicalMaterial color="#D4DCE5" roughness={0.2} metalness={1} />
        </mesh>
      </ExplodablePart>

      {/* 4. Six AAAA-size 1.5 V cells in series */}
      <ExplodablePart part={findPart(data.parts, 'six-cells')} explode={explode}>
        {cellPositions.map((pos, idx) => (
          <group key={idx} position={[pos.x, 23.2, pos.z]}>
            <mesh castShadow receiveShadow>
              <cylinderGeometry args={[3.72, 3.72, 38.6, 28]} />
              <meshPhysicalMaterial
                color={idx % 2 === 0 ? '#D4DCE5' : '#BAC4D0'}
                roughness={0.3}
                metalness={0.85}
              />
            </mesh>
            {/* Positive button nub alternating top/bottom */}
            <mesh position={[0, pos.flip ? -19.8 : 19.8, 0]}>
              <cylinderGeometry args={[1.25, 1.35, 1.2, 20]} />
              <meshPhysicalMaterial color="#E4E9EF" roughness={0.22} metalness={1} />
            </mesh>
            {/* Subtle insulator ring collar */}
            <mesh position={[0, pos.flip ? -19.2 : 19.2, 0]}>
              <cylinderGeometry args={[3.45, 3.45, 0.55, 24]} />
              <meshPhysicalMaterial color="#C8874A" roughness={0.58} metalness={0} />
            </mesh>
          </group>
        ))}
      </ExplodablePart>

      {/* 5. Contact plates linking the 6 cells in series */}
      <ExplodablePart part={findPart(data.parts, 'contact-plates')} explode={explode}>
        {/* Top jumpers */}
        <mesh position={[-3.95, 43.2, -3.9]} castShadow>
          <boxGeometry args={[9.4, 0.35, 3.4]} />
          <meshPhysicalMaterial color="#D9B15E" roughness={0.24} metalness={1} />
        </mesh>
        <mesh position={[7.9, 43.2, 0]} castShadow>
          <boxGeometry args={[3.6, 0.35, 9.6]} />
          <meshPhysicalMaterial color="#D9B15E" roughness={0.24} metalness={1} />
        </mesh>
        <mesh position={[-3.95, 43.2, 3.9]} castShadow>
          <boxGeometry args={[9.4, 0.35, 3.4]} />
          <meshPhysicalMaterial color="#D9B15E" roughness={0.24} metalness={1} />
        </mesh>
        {/* Bottom jumpers */}
        <mesh position={[3.95, 3.1, -3.9]} castShadow>
          <boxGeometry args={[9.4, 0.35, 3.4]} />
          <meshPhysicalMaterial color="#D9B15E" roughness={0.24} metalness={1} />
        </mesh>
        <mesh position={[3.95, 3.1, 3.9]} castShadow>
          <boxGeometry args={[9.4, 0.35, 3.4]} />
          <meshPhysicalMaterial color="#D9B15E" roughness={0.24} metalness={1} />
        </mesh>
      </ExplodablePart>

      {/* 6. Insulating base */}
      <ExplodablePart part={findPart(data.parts, 'insulating-base')} explode={explode}>
        <mesh geometry={geos.base} castShadow receiveShadow>
          <meshPhysicalMaterial color="#21242B" roughness={0.68} metalness={0} />
        </mesh>
      </ExplodablePart>
    </group>
  );
}
