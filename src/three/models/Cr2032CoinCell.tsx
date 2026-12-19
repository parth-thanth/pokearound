import { useEffect, useMemo } from 'react';
import * as THREE from 'three';
import { getComponentById } from '../../data/components';
import { ExplodablePart, findPart } from './partMaterials';
import { ModelProps } from './CarbonFilmResistor';

function makeCup(
  outerR: number,
  wall: number,
  totalH: number,
  baseThick: number,
  openTop: boolean
): THREE.ExtrudeGeometry {
  const shape = new THREE.Shape();
  shape.absarc(0, 0, outerR, 0, Math.PI * 2, false);
  const hole = new THREE.Path();
  hole.absarc(0, 0, outerR - wall, 0, Math.PI * 2, true);
  shape.holes.push(hole);

  const wallGeo = new THREE.ExtrudeGeometry(shape, {
    depth: totalH - baseThick,
    bevelEnabled: false,
    curveSegments: 56,
  });
  wallGeo.rotateX(-Math.PI / 2);
  wallGeo.translate(0, openTop ? baseThick : 0, 0);
  wallGeo.computeVertexNormals();
  return wallGeo;
}

export function Cr2032CoinCell({ explode }: ModelProps) {
  const data = getComponentById('cr2032-coin-cell');

  // Crisp laser-stamped positive top face texture
  const topTex = useMemo(() => {
    const c = document.createElement('canvas');
    c.width = 512;
    c.height = 512;
    const ctx = c.getContext('2d')!;
    const grad = ctx.createRadialGradient(210, 190, 20, 256, 256, 256);
    grad.addColorStop(0, '#EAEEF2');
    grad.addColorStop(0.65, '#CFD6DF');
    grad.addColorStop(1, '#B4BDC8');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 512, 512);

    ctx.strokeStyle = 'rgba(40,46,56,0.18)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(256, 256, 224, 0, Math.PI * 2);
    ctx.stroke();

    ctx.fillStyle = '#313742';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.font = '800 58px "Inter", sans-serif';
    ctx.fillText('+', 256, 134);
    ctx.font = '700 56px "JetBrains Mono", monospace';
    ctx.fillText('CR2032', 256, 256);
    ctx.font = '600 32px "JetBrains Mono", monospace';
    ctx.fillStyle = '#4B5563';
    ctx.fillText('3V LITHIUM', 256, 338);

    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = 4;
    return tex;
  }, []);

  // Gasket ring geometry (plastic insulator separating positive can and negative cap)
  const geos = useMemo(() => {
    const posWall = makeCup(10.0, 0.45, 2.95, 0.4, false);
    const gasketShape = new THREE.Shape();
    gasketShape.absarc(0, 0, 9.65, 0, Math.PI * 2, false);
    const gHole = new THREE.Path();
    gHole.absarc(0, 0, 8.72, 0, Math.PI * 2, true);
    gasketShape.holes.push(gHole);
    const gasket = new THREE.ExtrudeGeometry(gasketShape, {
      depth: 1.9,
      bevelEnabled: false,
      curveSegments: 56,
    });
    gasket.rotateX(-Math.PI / 2);
    gasket.translate(0, 0.35, 0);
    gasket.computeVertexNormals();
    return { posWall, gasket };
  }, []);

  useEffect(() => {
    return () => {
      topTex.dispose();
      Object.values(geos).forEach((g) => g.dispose());
    };
  }, [topTex, geos]);

  return (
    <group>
      {/* 1. Positive can (larger steel cup on top, Ø20 mm) */}
      <ExplodablePart part={findPart(data.parts, 'positive-can')} explode={explode}>
        <mesh geometry={geos.posWall} castShadow receiveShadow>
          <meshPhysicalMaterial color="#D4DCE5" roughness={0.22} metalness={1} />
        </mesh>
        <mesh position={[0, 3.0, 0]} castShadow receiveShadow>
          <cylinderGeometry args={[10.0, 10.0, 0.4, 56]} />
          <meshPhysicalMaterial
            map={topTex}
            color="#FFFFFF"
            roughness={0.24}
            metalness={0.92}
          />
        </mesh>
      </ExplodablePart>

      {/* 2. Manganese dioxide cathode (dark pressed disc) */}
      <ExplodablePart part={findPart(data.parts, 'mno2-cathode')} explode={explode}>
        <mesh position={[0, 2.25, 0]} castShadow receiveShadow>
          <cylinderGeometry args={[8.5, 8.5, 0.9, 48]} />
          <meshPhysicalMaterial color="#2A2D33" roughness={0.9} metalness={0.05} />
        </mesh>
      </ExplodablePart>

      {/* 3. Separator and electrolyte (thin porous disc) */}
      <ExplodablePart part={findPart(data.parts, 'separator-electrolyte')} explode={explode}>
        <mesh position={[0, 1.62, 0]} castShadow receiveShadow>
          <cylinderGeometry args={[8.6, 8.6, 0.32, 48]} />
          <meshPhysicalMaterial color="#EAE4D7" roughness={0.86} metalness={0} />
        </mesh>
      </ExplodablePart>

      {/* 4. Lithium anode (bright soft metal disc) */}
      <ExplodablePart part={findPart(data.parts, 'lithium-anode')} explode={explode}>
        <mesh position={[0, 1.12, 0]} castShadow receiveShadow>
          <cylinderGeometry args={[7.85, 7.85, 0.62, 48]} />
          <meshPhysicalMaterial color="#DDE3E9" roughness={0.34} metalness={0.88} />
        </mesh>
      </ExplodablePart>

      {/* 5. Gasket seal (white/cream nylon ring insulating both halves) */}
      <ExplodablePart part={findPart(data.parts, 'gasket-seal')} explode={explode}>
        <mesh geometry={geos.gasket} castShadow receiveShadow>
          <meshPhysicalMaterial color="#D8D3C8" roughness={0.62} metalness={0} />
        </mesh>
      </ExplodablePart>

      {/* 6. Negative cap (smaller steel lid on bottom) */}
      <ExplodablePart part={findPart(data.parts, 'negative-cap')} explode={explode}>
        <mesh position={[0, 0.38, 0]} castShadow receiveShadow>
          <cylinderGeometry args={[8.65, 8.3, 0.65, 56]} />
          <meshPhysicalMaterial color="#C8D0DA" roughness={0.38} metalness={0.95} />
        </mesh>
        <mesh position={[0, 0.04, 0]}>
          <boxGeometry args={[4.2, 0.12, 0.6]} />
          <meshPhysicalMaterial color="#7C8592" roughness={0.45} metalness={0.6} />
        </mesh>
      </ExplodablePart>
    </group>
  );
}
