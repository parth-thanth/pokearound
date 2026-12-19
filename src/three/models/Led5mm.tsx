import { useMemo } from 'react';
import * as THREE from 'three';
import { getComponentById } from '../../data/components';
import { ExplodablePart, findPart } from './partMaterials';
import { ModelProps } from './CarbonFilmResistor';

export function Led5mm({ explode }: ModelProps) {
  const data = getComponentById('led-5mm');

  // Molded epoxy lens dome (T-1 3/4: 5.8 mm flange, 5.0 mm cylinder, 8.6 mm height)
  const domeGeo = useMemo(() => {
    const pts: THREE.Vector2[] = [
      new THREE.Vector2(0, 0),
      new THREE.Vector2(2.9, 0),
      new THREE.Vector2(2.9, 1.05),
      new THREE.Vector2(2.5, 1.05),
      new THREE.Vector2(2.5, 6.1),
      new THREE.Vector2(2.42, 6.8),
      new THREE.Vector2(2.1, 7.55),
      new THREE.Vector2(1.45, 8.2),
      new THREE.Vector2(0.7, 8.5),
      new THREE.Vector2(0, 8.6),
    ];
    return new THREE.LatheGeometry(pts, 40);
  }, []);

  // Gold bond wire arching from die to anode post
  const bondWireGeo = useMemo(() => {
    const curve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-0.75, 4.05, 0),
      new THREE.Vector3(-0.35, 5.15, 0.1),
      new THREE.Vector3(0.55, 5.05, 0.08),
      new THREE.Vector3(1.1, 4.15, 0),
    ]);
    return new THREE.TubeGeometry(curve, 24, 0.06, 8, false);
  }, []);

  return (
    <group>
      {/* Tinted red transmissive epoxy dome lens (transmission 0.9, slight roughness) */}
      <ExplodablePart part={findPart(data.parts, 'epoxy-lens')} explode={explode}>
        <mesh geometry={domeGeo} castShadow>
          <meshPhysicalMaterial
            color="#F43F5E"
            transmission={0.9}
            thickness={2.6}
            ior={1.52}
            attenuationColor="#E11D48"
            attenuationDistance={5.5}
            roughness={0.09}
            metalness={0}
            clearcoat={0.85}
            clearcoatRoughness={0.06}
            userData={{ baseTransmission: 0.9 }}
          />
        </mesh>
      </ExplodablePart>

      {/* Flat edge marker on the cathode (−X) rim of the flange */}
      <ExplodablePart part={findPart(data.parts, 'flat-edge')} explode={explode}>
        <mesh position={[-2.62, 0.525, 0]} castShadow>
          <boxGeometry args={[0.24, 1.04, 1.95]} />
          <meshPhysicalMaterial
            color="#E11D48"
            roughness={0.22}
            metalness={0}
            clearcoat={0.7}
          />
        </mesh>
      </ExplodablePart>

      {/* Semiconductor die (chip) */}
      <ExplodablePart part={findPart(data.parts, 'semiconductor-die')} explode={explode}>
        <mesh position={[-0.75, 3.85, 0]} castShadow>
          <boxGeometry args={[0.72, 0.34, 0.72]} />
          <meshPhysicalMaterial
            color="#FF3B5C"
            emissive="#FF2E54"
            emissiveIntensity={1.2}
            roughness={0.22}
            metalness={0.35}
            userData={{ baseEmissiveIntensity: 1.2 }}
          />
        </mesh>
      </ExplodablePart>

      {/* Gold bond wire (metalness 1, warm gold) */}
      <ExplodablePart part={findPart(data.parts, 'bond-wire')} explode={explode}>
        <mesh geometry={bondWireGeo}>
          <meshPhysicalMaterial color="#F0BE52" roughness={0.22} metalness={1} />
        </mesh>
      </ExplodablePart>

      {/* Cathode reflector cup (anvil) */}
      <ExplodablePart part={findPart(data.parts, 'reflector-cup')} explode={explode}>
        <mesh position={[-0.75, 3.4, 0]} castShadow>
          <cylinderGeometry args={[1.05, 0.65, 0.85, 24]} />
          <meshPhysicalMaterial color="#D8E0EA" roughness={0.25} metalness={1} />
        </mesh>
        <mesh position={[-0.95, 2.0, 0]} castShadow>
          <boxGeometry args={[0.72, 2.4, 0.36]} />
          <meshPhysicalMaterial color="#D4DCE6" roughness={0.25} metalness={1} />
        </mesh>
      </ExplodablePart>

      {/* Narrower anode post */}
      <ExplodablePart part={findPart(data.parts, 'anode-post')} explode={explode}>
        <mesh position={[1.1, 2.55, 0]} castShadow>
          <boxGeometry args={[0.55, 3.3, 0.36]} />
          <meshPhysicalMaterial color="#D4DCE6" roughness={0.25} metalness={1} />
        </mesh>
      </ExplodablePart>

      {/* External leads (pitch 2.54 mm; anode longer) — metalness 1, roughness 0.25 */}
      <ExplodablePart part={findPart(data.parts, 'leads')} explode={explode}>
        <mesh position={[-1.27, -3.5, 0]} castShadow>
          <boxGeometry args={[0.5, 8.2, 0.45]} />
          <meshPhysicalMaterial color="#DCE2E9" roughness={0.25} metalness={1} />
        </mesh>
        <mesh position={[1.27, -4.4, 0]} castShadow>
          <boxGeometry args={[0.5, 10.0, 0.45]} />
          <meshPhysicalMaterial color="#DCE2E9" roughness={0.25} metalness={1} />
        </mesh>
      </ExplodablePart>
    </group>
  );
}
