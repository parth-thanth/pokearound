import { useMemo } from 'react';
import * as THREE from 'three';
import { getComponentById } from '../../data/components';
import { ExplodablePart, findPart } from './partMaterials';
import { ModelProps } from './CarbonFilmResistor';

export function ElectrolyticCapacitor({ explode }: ModelProps) {
  const data = getComponentById('electrolytic-capacitor');

  // Procedural PVC outer sleeve texture with polarity stripe and factual rating (100 µF 25 V)
  const sleeveTex = useMemo(() => {
    const c = document.createElement('canvas');
    c.width = 512;
    c.height = 256;
    const ctx = c.getContext('2d')!;
    ctx.fillStyle = '#182A46';
    ctx.fillRect(0, 0, c.width, c.height);

    // Cathode negative stripe
    ctx.fillStyle = '#DCE3EC';
    ctx.fillRect(30, 0, 76, c.height);
    ctx.fillStyle = '#182A46';
    ctx.font = '700 44px Inter, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    for (let y = 44; y < c.height; y += 84) {
      ctx.fillText('−', 68, y);
    }

    // Spec markings
    ctx.fillStyle = '#F5F5F3';
    ctx.textAlign = 'left';
    ctx.font = '700 42px Inter, sans-serif';
    ctx.fillText('100 µF', 150, 96);
    ctx.font = '600 32px Inter, sans-serif';
    ctx.fillStyle = '#CBD5E1';
    ctx.fillText('25 V  85°C', 150, 152);

    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.needsUpdate = true;
    return tex;
  }, []);

  // Multi-layer rolled foil winding texture
  const windingTex = useMemo(() => {
    const c = document.createElement('canvas');
    c.width = 256;
    c.height = 256;
    const ctx = c.getContext('2d')!;
    ctx.fillStyle = '#C8B99E';
    ctx.fillRect(0, 0, 256, 256);
    for (let x = 0; x < 256; x += 12) {
      ctx.fillStyle = x % 24 === 0 ? '#A3AAB4' : '#7D6F57';
      ctx.fillRect(x, 0, 5, 256);
    }
    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  }, []);

  return (
    <group>
      {/* PVC outer sleeve (Ø6.3 × 11.5 mm) */}
      <ExplodablePart part={findPart(data.parts, 'plastic-sleeve')} explode={explode}>
        <mesh position={[0, 5.75, 0]} castShadow receiveShadow>
          <cylinderGeometry args={[3.22, 3.22, 11.3, 40, 1, true]} />
          <meshPhysicalMaterial
            map={sleeveTex}
            color="#FFFFFF"
            roughness={0.35}
            metalness={0}
            side={THREE.DoubleSide}
          />
        </mesh>
        {/* Top rolled lip of PVC sleeve */}
        <mesh position={[0, 11.38, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[2.95, 0.24, 12, 40]} />
          <meshPhysicalMaterial color="#182A46" roughness={0.35} metalness={0} />
        </mesh>
      </ExplodablePart>

      {/* Aluminum can */}
      <ExplodablePart part={findPart(data.parts, 'aluminum-can')} explode={explode}>
        <mesh position={[0, 5.75, 0]} castShadow receiveShadow>
          <cylinderGeometry args={[3.02, 3.02, 11.2, 40]} />
          <meshPhysicalMaterial color="#D4DCE5" roughness={0.25} metalness={1} />
        </mesh>
      </ExplodablePart>

      {/* Embossed cross safety vent on top of the can */}
      <ExplodablePart part={findPart(data.parts, 'safety-vent')} explode={explode}>
        <mesh position={[0, 11.37, 0]}>
          <boxGeometry args={[3.8, 0.12, 0.22]} />
          <meshPhysicalMaterial color="#8A94A3" roughness={0.3} metalness={1} />
        </mesh>
        <mesh position={[0, 11.37, 0]} rotation={[0, Math.PI / 2, 0]}>
          <boxGeometry args={[3.8, 0.12, 0.22]} />
          <meshPhysicalMaterial color="#8A94A3" roughness={0.3} metalness={1} />
        </mesh>
      </ExplodablePart>

      {/* Wound aluminum foil, electrolyte separator paper, and foil tabs */}
      <ExplodablePart part={findPart(data.parts, 'wound-foil')} explode={explode}>
        <mesh position={[0, 5.5, 0]} castShadow receiveShadow>
          <cylinderGeometry args={[2.45, 2.45, 8.6, 36]} />
          <meshPhysicalMaterial map={windingTex} color="#FFFFFF" roughness={0.62} metalness={0.35} />
        </mesh>
        {[2.1, 1.55, 1.0, 0.5].map((r, i) => (
          <mesh key={r} position={[0, 9.82, 0]} rotation={[Math.PI / 2, 0, 0]}>
            <torusGeometry args={[r, 0.08, 8, 32]} />
            <meshPhysicalMaterial
              color={i % 2 === 0 ? '#D4DCE5' : '#857054'}
              roughness={i % 2 === 0 ? 0.25 : 0.78}
              metalness={i % 2 === 0 ? 1 : 0}
            />
          </mesh>
        ))}
        <mesh position={[-1.25, 1.8, 0]}>
          <boxGeometry args={[0.45, 3.2, 0.12]} />
          <meshPhysicalMaterial color="#DCE2E9" roughness={0.25} metalness={1} />
        </mesh>
        <mesh position={[1.25, 1.8, 0]}>
          <boxGeometry args={[0.45, 3.2, 0.12]} />
          <meshPhysicalMaterial color="#DCE2E9" roughness={0.25} metalness={1} />
        </mesh>
      </ExplodablePart>

      {/* Black rubber sealing plug */}
      <ExplodablePart part={findPart(data.parts, 'rubber-seal')} explode={explode}>
        <mesh position={[0, 0.9, 0]} castShadow receiveShadow>
          <cylinderGeometry args={[2.95, 2.95, 1.75, 36]} />
          <meshPhysicalMaterial color="#1F2227" roughness={0.86} metalness={0} />
        </mesh>
      </ExplodablePart>

      {/* Radial leads (2.5 mm pitch; longer anode +) */}
      <ExplodablePart part={findPart(data.parts, 'leads')} explode={explode}>
        <mesh position={[-1.25, -4.4, 0]} castShadow>
          <cylinderGeometry args={[0.25, 0.25, 8.8, 16]} />
          <meshPhysicalMaterial color="#DCE2E9" roughness={0.25} metalness={1} />
        </mesh>
        <mesh position={[1.25, -3.5, 0]} castShadow>
          <cylinderGeometry args={[0.25, 0.25, 7.0, 16]} />
          <meshPhysicalMaterial color="#DCE2E9" roughness={0.25} metalness={1} />
        </mesh>
      </ExplodablePart>
    </group>
  );
}
