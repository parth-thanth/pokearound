import { useEffect, useMemo } from 'react';
import * as THREE from 'three';
import { getComponentById } from '../../data/components';
import { ExplodablePart, findPart } from './partMaterials';
import { ModelProps } from './CarbonFilmResistor';

function makeHollowCylinder(
  outerR: number,
  innerR: number,
  height: number,
  yBottom: number,
  segments = 48
): THREE.ExtrudeGeometry {
  const shape = new THREE.Shape();
  shape.absarc(0, 0, outerR, 0, Math.PI * 2, false);
  const hole = new THREE.Path();
  hole.absarc(0, 0, innerR, 0, Math.PI * 2, true);
  shape.holes.push(hole);

  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: height,
    bevelEnabled: false,
    curveSegments: segments,
  });
  geo.rotateX(-Math.PI / 2);
  geo.translate(0, yBottom, 0);
  geo.computeVertexNormals();
  return geo;
}

export function AaAlkalineBattery({ explode }: ModelProps) {
  const data = getComponentById('aa-alkaline-battery');

  // Procedural AA label texture (classic matte charcoal + warm copper top band, crisp typography)
  const labelTex = useMemo(() => {
    const c = document.createElement('canvas');
    c.width = 1024;
    c.height = 512;
    const ctx = c.getContext('2d')!;

    // Lower matte graphite body
    ctx.fillStyle = '#181A1E';
    ctx.fillRect(0, 0, c.width, c.height);

    // Upper metallic copper band
    const copperGrad = ctx.createLinearGradient(0, 0, 0, 175);
    copperGrad.addColorStop(0, '#C98A52');
    copperGrad.addColorStop(0.5, '#D89E68');
    copperGrad.addColorStop(1, '#A46936');
    ctx.fillStyle = copperGrad;
    ctx.fillRect(0, 0, c.width, 172);

    // Crisp hairline divider
    ctx.fillStyle = '#F5F5F3';
    ctx.fillRect(0, 172, c.width, 5);

    // Front label text repeated cleanly across opposite sides so rotation always reads nicely
    const drawSide = (cx: number) => {
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';

      ctx.fillStyle = '#111111';
      ctx.font = '800 58px "Inter", sans-serif';
      ctx.fillText('+', cx, 62);
      ctx.font = '700 42px "JetBrains Mono", monospace';
      ctx.fillText('ALKALINE', cx, 128);

      ctx.fillStyle = '#F5F5F3';
      ctx.font = '800 96px "Inter", sans-serif';
      ctx.fillText('AA', cx, 268);

      ctx.fillStyle = '#D89E68';
      ctx.font = '700 46px "JetBrains Mono", monospace';
      ctx.fillText('1.5 V · LR6', cx, 350);

      ctx.fillStyle = '#9AA3AF';
      ctx.font = '500 28px "JetBrains Mono", monospace';
      ctx.fillText('DO NOT RECHARGE', cx, 412);
      ctx.fillText('−', cx, 466);
    };

    drawSide(256);
    drawSide(768);

    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = 4;
    return tex;
  }, []);

  // Zinc anode gel subtle granular texture
  const zincTex = useMemo(() => {
    const c = document.createElement('canvas');
    c.width = 256;
    c.height = 256;
    const ctx = c.getContext('2d')!;
    ctx.fillStyle = '#7D858F';
    ctx.fillRect(0, 0, 256, 256);
    for (let i = 0; i < 1600; i++) {
      const x = (i * 73) % 256;
      const y = (i * 137) % 256;
      ctx.fillStyle = i % 3 === 0 ? '#A8B1BC' : i % 3 === 1 ? '#58606A' : '#8E97A3';
      ctx.fillRect(x, y, 2, 2);
    }
    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    return tex;
  }, []);

  const geos = useMemo(
    () => ({
      steelCan: makeHollowCylinder(7.1, 6.45, 45.6, 2.2, 48),
      cathode: makeHollowCylinder(6.35, 4.2, 42.0, 4.4, 48),
      separator: makeHollowCylinder(4.1, 3.65, 41.2, 4.6, 48),
      sealRing: makeHollowCylinder(6.4, 1.05, 2.6, 1.8, 40),
    }),
    []
  );

  useEffect(() => {
    return () => {
      labelTex.dispose();
      zincTex.dispose();
      Object.values(geos).forEach((g) => g.dispose());
    };
  }, [labelTex, zincTex, geos]);

  return (
    <group>
      {/* 1. Printed label (thin wrapped film Ø14.5 mm) */}
      <ExplodablePart part={findPart(data.parts, 'printed-label')} explode={explode}>
        <mesh position={[0, 25.0, 0]} rotation={[0, -0.55, 0]} castShadow receiveShadow>
          <cylinderGeometry args={[7.25, 7.25, 46.2, 48, 1, true]} />
          <meshPhysicalMaterial
            map={labelTex}
            color="#FFFFFF"
            roughness={0.34}
            metalness={0.05}
            side={THREE.DoubleSide}
          />
        </mesh>
      </ExplodablePart>

      {/* 2. Steel can (hollow positive outer shell) */}
      <ExplodablePart part={findPart(data.parts, 'steel-can')} explode={explode}>
        <mesh geometry={geos.steelCan} castShadow receiveShadow>
          <meshPhysicalMaterial color="#CFD7E0" roughness={0.26} metalness={0.95} />
        </mesh>
        {/* Top crimp shoulder */}
        <mesh position={[0, 47.9, 0]} castShadow>
          <cylinderGeometry args={[6.9, 7.1, 0.9, 48]} />
          <meshPhysicalMaterial color="#C8D0DA" roughness={0.24} metalness={0.95} />
        </mesh>
      </ExplodablePart>

      {/* 3. Positive terminal cap (raised button Ø5.5 × 1.8 mm) */}
      <ExplodablePart part={findPart(data.parts, 'positive-terminal-cap')} explode={explode}>
        <mesh position={[0, 48.6, 0]} castShadow>
          <cylinderGeometry args={[2.75, 2.85, 0.75, 36]} />
          <meshPhysicalMaterial color="#DDE3EA" roughness={0.2} metalness={1} />
        </mesh>
        <mesh position={[0, 49.6, 0]} castShadow>
          <cylinderGeometry args={[2.55, 2.75, 1.5, 36]} />
          <meshPhysicalMaterial color="#E4E9EF" roughness={0.18} metalness={1} />
        </mesh>
      </ExplodablePart>

      {/* 4. Manganese dioxide cathode (compressed dark ring wall) */}
      <ExplodablePart part={findPart(data.parts, 'mno2-cathode')} explode={explode}>
        <mesh geometry={geos.cathode} castShadow receiveShadow>
          <meshPhysicalMaterial color="#25272C" roughness={0.92} metalness={0.05} />
        </mesh>
      </ExplodablePart>

      {/* 5. Separator (porous paper-like layer) */}
      <ExplodablePart part={findPart(data.parts, 'separator')} explode={explode}>
        <mesh geometry={geos.separator} castShadow receiveShadow>
          <meshPhysicalMaterial color="#E7E1D3" roughness={0.9} metalness={0} />
        </mesh>
      </ExplodablePart>

      {/* 6. Zinc anode gel (central powdered zinc core) */}
      <ExplodablePart part={findPart(data.parts, 'zinc-anode-gel')} explode={explode}>
        <mesh position={[0, 24.8, 0]} castShadow receiveShadow>
          <cylinderGeometry args={[3.45, 3.45, 39.2, 36]} />
          <meshPhysicalMaterial map={zincTex} roughness={0.78} metalness={0.35} />
        </mesh>
      </ExplodablePart>

      {/* 7. Brass current collector (central nail pin) */}
      <ExplodablePart part={findPart(data.parts, 'brass-current-collector')} explode={explode}>
        <mesh position={[0, 23.0, 0]} castShadow>
          <cylinderGeometry args={[0.85, 0.85, 41.2, 24]} />
          <meshPhysicalMaterial color="#D6AE52" roughness={0.22} metalness={1} />
        </mesh>
        <mesh position={[0, 2.2, 0]}>
          <cylinderGeometry args={[2.1, 2.1, 0.65, 24]} />
          <meshPhysicalMaterial color="#D6AE52" roughness={0.22} metalness={1} />
        </mesh>
      </ExplodablePart>

      {/* 8. Seal and safety vent (nylon bottom grommet) */}
      <ExplodablePart part={findPart(data.parts, 'seal-and-vent')} explode={explode}>
        <mesh geometry={geos.sealRing} castShadow receiveShadow>
          <meshPhysicalMaterial color="#D9D5CC" roughness={0.62} metalness={0} />
        </mesh>
        <mesh position={[0, 3.1, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[5.15, 0.35, 10, 40]} />
          <meshPhysicalMaterial color="#B4AFA4" roughness={0.68} metalness={0} />
        </mesh>
      </ExplodablePart>

      {/* 9. Negative terminal cap (flat bottom plate) */}
      <ExplodablePart part={findPart(data.parts, 'negative-terminal-cap')} explode={explode}>
        <mesh position={[0, 0.85, 0]} castShadow receiveShadow>
          <cylinderGeometry args={[6.95, 6.75, 1.4, 48]} />
          <meshPhysicalMaterial color="#D2DAE3" roughness={0.22} metalness={1} />
        </mesh>
        <mesh position={[0, 0.08, 0]}>
          <cylinderGeometry args={[4.4, 4.4, 0.25, 36]} />
          <meshPhysicalMaterial color="#E0E6ED" roughness={0.2} metalness={1} />
        </mesh>
      </ExplodablePart>
    </group>
  );
}
