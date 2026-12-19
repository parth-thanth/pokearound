import { useMemo } from 'react';
import * as THREE from 'three';
import { getComponentById } from '../../data/components';
import { ExplodablePart, findPart } from './partMaterials';

export interface ModelProps {
  explode: number;
}

export function CarbonFilmResistor({ explode }: ModelProps) {
  const data = getComponentById('carbon-film-resistor');

  // Laser-trimmed helical carbon track around the 1.65 mm ceramic rod
  const helixGeo = useMemo(() => {
    const pts: THREE.Vector3[] = [];
    const turns = 6;
    const samples = 140;
    const radius = 0.88;
    const length = 4.6;
    for (let i = 0; i <= samples; i++) {
      const t = i / samples;
      const angle = t * turns * Math.PI * 2;
      const x = -length / 2 + t * length;
      pts.push(new THREE.Vector3(x, Math.cos(angle) * radius, Math.sin(angle) * radius));
    }
    const curve = new THREE.CatmullRomCurve3(pts);
    return new THREE.TubeGeometry(curve, 140, 0.095, 8, false);
  }, []);

  // Dog-bone outer epoxy coating via LatheGeometry (6.3 mm long, 2.3 mm dia)
  const coatingGeo = useMemo(() => {
    const profile: THREE.Vector2[] = [
      new THREE.Vector2(0.32, -3.15),
      new THREE.Vector2(1.08, -3.05),
      new THREE.Vector2(1.18, -2.5),
      new THREE.Vector2(1.12, -1.75),
      new THREE.Vector2(1.08, 0),
      new THREE.Vector2(1.12, 1.75),
      new THREE.Vector2(1.18, 2.5),
      new THREE.Vector2(1.08, 3.05),
      new THREE.Vector2(0.32, 3.15),
    ];
    const geo = new THREE.LatheGeometry(profile, 36);
    geo.rotateZ(Math.PI / 2);
    return geo;
  }, []);

  // IEC 60062 4-band code for 330 Ω ±5%: Orange, Orange, Brown, Gold
  const bands = [
    { x: -1.75, color: '#EA580C', metalness: 0.05 },
    { x: -0.7, color: '#EA580C', metalness: 0.05 },
    { x: 0.35, color: '#78350F', metalness: 0.05 },
    { x: 1.75, color: '#D4AF37', metalness: 0.72 },
  ];

  // Lateral offset for axial caps and leads when exploding
  const capOffset = explode * 3.2;
  const leadOffset = explode * 6.4;

  return (
    <group>
      {/* Tan protective lacquer coating */}
      <ExplodablePart part={findPart(data.parts, 'protective-coating')} explode={explode}>
        <mesh geometry={coatingGeo} castShadow receiveShadow>
          <meshPhysicalMaterial color="#DFC397" roughness={0.35} metalness={0} />
        </mesh>
      </ExplodablePart>

      {/* Color code bands (Orange, Orange, Brown, Gold = 330 Ω ±5%) */}
      <ExplodablePart part={findPart(data.parts, 'color-bands')} explode={explode}>
        {bands.map((b) => (
          <mesh key={b.x} position={[b.x, 0, 0]} rotation={[0, 0, Math.PI / 2]} castShadow>
            <cylinderGeometry args={[1.155, 1.155, 0.44, 36]} />
            <meshPhysicalMaterial
              color={b.metalness > 0.4 ? '#EBB84D' : b.color}
              roughness={b.metalness > 0.4 ? 0.24 : 0.35}
              metalness={b.metalness > 0.4 ? 1 : 0}
            />
          </mesh>
        ))}
      </ExplodablePart>

      {/* Metal end caps slide axially outward */}
      <ExplodablePart part={findPart(data.parts, 'end-caps')} explode={explode}>
        <mesh position={[-2.65 - capOffset, 0, 0]} rotation={[0, 0, Math.PI / 2]} castShadow>
          <cylinderGeometry args={[0.98, 0.98, 0.95, 28]} />
          <meshPhysicalMaterial color="#CFD8E3" roughness={0.25} metalness={1} />
        </mesh>
        <mesh position={[2.65 + capOffset, 0, 0]} rotation={[0, 0, Math.PI / 2]} castShadow>
          <cylinderGeometry args={[0.98, 0.98, 0.95, 28]} />
          <meshPhysicalMaterial color="#CFD8E3" roughness={0.25} metalness={1} />
        </mesh>
      </ExplodablePart>

      {/* Spiral carbon resistive film track */}
      <ExplodablePart part={findPart(data.parts, 'resistive-film')} explode={explode}>
        <mesh geometry={helixGeo} castShadow>
          <meshPhysicalMaterial color="#27272A" roughness={0.36} metalness={0.55} />
        </mesh>
      </ExplodablePart>

      {/* Alumina ceramic core */}
      <ExplodablePart part={findPart(data.parts, 'ceramic-core')} explode={explode}>
        <mesh rotation={[0, 0, Math.PI / 2]} castShadow receiveShadow>
          <cylinderGeometry args={[0.8, 0.8, 4.9, 28]} />
          <meshPhysicalMaterial color="#F4F1EA" roughness={0.74} metalness={0} />
        </mesh>
      </ExplodablePart>

      {/* Tinned copper axial leads (0.55 mm dia) */}
      <ExplodablePart part={findPart(data.parts, 'leads')} explode={explode}>
        <mesh position={[-5.45 - leadOffset, 0, 0]} rotation={[0, 0, Math.PI / 2]} castShadow>
          <cylinderGeometry args={[0.275, 0.275, 5.2, 16]} />
          <meshPhysicalMaterial color="#DCE2E9" roughness={0.25} metalness={1} />
        </mesh>
        <mesh position={[5.45 + leadOffset, 0, 0]} rotation={[0, 0, Math.PI / 2]} castShadow>
          <cylinderGeometry args={[0.275, 0.275, 5.2, 16]} />
          <meshPhysicalMaterial color="#DCE2E9" roughness={0.25} metalness={1} />
        </mesh>
      </ExplodablePart>
    </group>
  );
}
