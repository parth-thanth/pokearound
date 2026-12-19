import { useEffect, useMemo } from 'react';
import * as THREE from 'three';
import { getComponentById } from '../../data/components';
import { ExplodablePart, findPart } from './partMaterials';
import { ModelProps } from './CarbonFilmResistor';

export function LdrPhotoresistor({ explode }: ModelProps) {
  const data = getComponentById('ldr-photoresistor');

  // Authentic zig-zag CdS semiconductor track painted onto a crisp procedural canvas disc
  const cdsTex = useMemo(() => {
    const c = document.createElement('canvas');
    c.width = 512;
    c.height = 512;
    const ctx = c.getContext('2d')!;
    ctx.fillStyle = '#E5DEC9';
    ctx.fillRect(0, 0, 512, 512);

    // Subtle ceramic base ring
    ctx.beginPath();
    ctx.arc(256, 256, 240, 0, Math.PI * 2);
    ctx.fillStyle = '#ECE6D4';
    ctx.fill();

    // Reddish-orange meandering cadmium sulfide track
    ctx.strokeStyle = '#C95A2B';
    ctx.lineWidth = 34;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.beginPath();
    const ys = [108, 168, 228, 288, 348, 408];
    ys.forEach((y, i) => {
      const left = i === 0 || i === 5 ? 136 : 96;
      const right = i === 0 || i === 5 ? 376 : 416;
      if (i === 0) {
        ctx.moveTo(left, y);
        ctx.lineTo(right, y);
      } else if (i % 2 === 1) {
        ctx.lineTo(right, y);
        ctx.lineTo(left, y);
      } else {
        ctx.lineTo(left, y);
        ctx.lineTo(right, y);
      }
    });
    ctx.stroke();

    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = 4;
    return tex;
  }, []);

  useEffect(() => {
    return () => {
      cdsTex.dispose();
    };
  }, [cdsTex]);

  return (
    <group>
      {/* 1. Clear epoxy coating (translucent flat top dome) */}
      <ExplodablePart part={findPart(data.parts, 'epoxy-window')} explode={explode}>
        <mesh position={[0, 4.95, 0]} castShadow receiveShadow>
          <cylinderGeometry args={[2.45, 2.52, 0.72, 40]} />
          <meshPhysicalMaterial
            color="#9EBCD0"
            roughness={0.14}
            metalness={0.05}
            transparent
            opacity={0.44}
            clearcoat={1}
            clearcoatRoughness={0.08}
            depthWrite={false}
          />
        </mesh>
        {/* Subtle molded edge ring so the clear dome reads cleanly against light backdrops */}
        <mesh position={[0, 4.95, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[2.49, 0.055, 10, 44]} />
          <meshPhysicalMaterial color="#8BA6BA" roughness={0.3} metalness={0.1} transparent opacity={0.55} />
        </mesh>
      </ExplodablePart>

      {/* 2. Cadmium sulfide zig-zag track */}
      <ExplodablePart part={findPart(data.parts, 'cds-track')} explode={explode}>
        <mesh position={[0, 4.35, 0]} receiveShadow>
          <cylinderGeometry args={[2.28, 2.28, 0.24, 40]} />
          <meshPhysicalMaterial map={cdsTex} roughness={0.62} metalness={0.04} />
        </mesh>
      </ExplodablePart>

      {/* 3. Interlocking metal comb electrodes */}
      <ExplodablePart part={findPart(data.parts, 'comb-electrodes')} explode={explode}>
        {[-1.2, -0.4, 0.4, 1.2].map((z, i) => (
          <mesh key={z} position={[i % 2 === 0 ? -0.32 : 0.32, 4.05, z]}>
            <boxGeometry args={[2.4, 0.14, 0.22]} />
            <meshPhysicalMaterial color="#D4DCE5" roughness={0.22} metalness={1} />
          </mesh>
        ))}
        <mesh position={[-1.5, 4.05, 0]}>
          <boxGeometry args={[0.3, 0.16, 2.8]} />
          <meshPhysicalMaterial color="#D4DCE5" roughness={0.22} metalness={1} />
        </mesh>
        <mesh position={[1.5, 4.05, 0]}>
          <boxGeometry args={[0.3, 0.16, 2.8]} />
          <meshPhysicalMaterial color="#D4DCE5" roughness={0.22} metalness={1} />
        </mesh>
      </ExplodablePart>

      {/* 4. Flat ceramic base disc (Ø5.1 × 1.6 mm) */}
      <ExplodablePart part={findPart(data.parts, 'ceramic-base')} explode={explode}>
        <mesh position={[0, 3.25, 0]} castShadow receiveShadow>
          <cylinderGeometry args={[2.42, 2.38, 1.45, 40]} />
          <meshPhysicalMaterial color="#E6DFCE" roughness={0.78} metalness={0} />
        </mesh>
      </ExplodablePart>

      {/* 5. Two non-polarized tinned wire leads */}
      <ExplodablePart part={findPart(data.parts, 'leads')} explode={explode}>
        <mesh position={[-1.27, -0.9, 0]} castShadow>
          <cylinderGeometry args={[0.25, 0.25, 7.6, 16]} />
          <meshPhysicalMaterial color="#DCE2E9" roughness={0.24} metalness={1} />
        </mesh>
        <mesh position={[1.27, -0.9, 0]} castShadow>
          <cylinderGeometry args={[0.25, 0.25, 7.6, 16]} />
          <meshPhysicalMaterial color="#DCE2E9" roughness={0.24} metalness={1} />
        </mesh>
      </ExplodablePart>
    </group>
  );
}
