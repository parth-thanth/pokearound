import { useEffect, useMemo } from 'react';
import * as THREE from 'three';
import { getComponentById } from '../../data/components';
import { ExplodablePart, findPart } from './partMaterials';
import { ModelProps } from './CarbonFilmResistor';

export function IrPhotodiode({ explode }: ModelProps) {
  const data = getComponentById('ir-photodiode');

  // Clear 5 mm domed epoxy lens built via LatheGeometry
  const domeGeo = useMemo(() => {
    const pts: THREE.Vector2[] = [
      new THREE.Vector2(0, 8.6),
      new THREE.Vector2(0.8, 8.48),
      new THREE.Vector2(1.55, 8.08),
      new THREE.Vector2(2.15, 7.42),
      new THREE.Vector2(2.48, 6.62),
      new THREE.Vector2(2.5, 1.0),
      new THREE.Vector2(2.9, 1.0),
      new THREE.Vector2(2.9, 0.0),
      new THREE.Vector2(0.0, 0.0),
    ];
    const geo = new THREE.LatheGeometry(pts, 40);
    geo.computeVertexNormals();
    return geo;
  }, []);

  const bondGeo = useMemo(() => {
    const curve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-0.72, 4.32, 0),
      new THREE.Vector3(-0.1, 5.45, 0.12),
      new THREE.Vector3(0.75, 5.0, 0),
      new THREE.Vector3(1.18, 4.18, 0),
    ]);
    return new THREE.TubeGeometry(curve, 22, 0.036, 8, false);
  }, []);

  useEffect(() => {
    return () => {
      domeGeo.dispose();
      bondGeo.dispose();
    };
  }, [domeGeo, bondGeo]);

  return (
    <group>
      {/* 1. Water-clear epoxy dome lens */}
      <ExplodablePart part={findPart(data.parts, 'clear-lens')} explode={explode}>
        <mesh geometry={domeGeo} castShadow receiveShadow>
          <meshPhysicalMaterial
            color="#9AB8CE"
            roughness={0.1}
            metalness={0.05}
            transparent
            opacity={0.42}
            clearcoat={1}
            clearcoatRoughness={0.06}
            depthWrite={false}
          />
        </mesh>
        {/* Subtle base flange rim highlight */}
        <mesh position={[0, 1.0, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[2.72, 0.06, 10, 40]} />
          <meshPhysicalMaterial color="#7C98AE" roughness={0.3} metalness={0.1} transparent opacity={0.55} />
        </mesh>
      </ExplodablePart>

      {/* 2. Flat rim cathode marker */}
      <ExplodablePart part={findPart(data.parts, 'cathode-rim')} explode={explode}>
        <mesh position={[-2.62, 0.5, 0]}>
          <boxGeometry args={[0.28, 1.02, 2.55]} />
          <meshPhysicalMaterial color="#94A3B8" roughness={0.32} metalness={0.25} />
        </mesh>
      </ExplodablePart>

      {/* 3. Silicon PIN photodiode die */}
      <ExplodablePart part={findPart(data.parts, 'silicon-die')} explode={explode}>
        <mesh position={[-0.78, 4.18, 0]} castShadow>
          <boxGeometry args={[0.78, 0.2, 0.78]} />
          <meshPhysicalMaterial color="#1E293B" roughness={0.18} metalness={0.88} />
        </mesh>
        <mesh position={[-0.78, 4.3, 0]}>
          <boxGeometry args={[0.56, 0.03, 0.56]} />
          <meshPhysicalMaterial color="#38BDF8" roughness={0.2} metalness={0.65} />
        </mesh>
      </ExplodablePart>

      {/* 4. Gold bond wire */}
      <ExplodablePart part={findPart(data.parts, 'bond-wire')} explode={explode}>
        <mesh geometry={bondGeo}>
          <meshPhysicalMaterial color="#F0BE52" roughness={0.22} metalness={1} />
        </mesh>
      </ExplodablePart>

      {/* 5. Metal anvil (cathode cup) & anode post */}
      <ExplodablePart part={findPart(data.parts, 'anvil-and-post')} explode={explode}>
        <mesh position={[-0.78, 3.85, 0]} castShadow>
          <cylinderGeometry args={[0.92, 0.58, 0.72, 24]} />
          <meshPhysicalMaterial color="#D4DCE5" roughness={0.22} metalness={1} />
        </mesh>
        <mesh position={[-1.08, 2.05, 0]}>
          <boxGeometry args={[0.56, 3.4, 0.34]} />
          <meshPhysicalMaterial color="#D4DCE5" roughness={0.22} metalness={1} />
        </mesh>
        <mesh position={[1.18, 2.45, 0]}>
          <boxGeometry args={[0.52, 3.8, 0.34]} />
          <meshPhysicalMaterial color="#D4DCE5" roughness={0.22} metalness={1} />
        </mesh>
      </ExplodablePart>

      {/* 6. Leads (shorter cathode on flat side) */}
      <ExplodablePart part={findPart(data.parts, 'leads')} explode={explode}>
        <mesh position={[-1.27, -3.5, 0]} castShadow>
          <boxGeometry args={[0.5, 7.6, 0.42]} />
          <meshPhysicalMaterial color="#DCE2E9" roughness={0.24} metalness={1} />
        </mesh>
        <mesh position={[1.27, -4.4, 0]} castShadow>
          <boxGeometry args={[0.5, 9.4, 0.42]} />
          <meshPhysicalMaterial color="#DCE2E9" roughness={0.24} metalness={1} />
        </mesh>
      </ExplodablePart>
    </group>
  );
}
