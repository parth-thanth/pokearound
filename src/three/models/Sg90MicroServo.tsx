import { useEffect, useMemo } from 'react';
import * as THREE from 'three';
import { getComponentById } from '../../data/components';
import { ExplodablePart, findPart } from './partMaterials';
import { ModelProps } from './CarbonFilmResistor';

function makeGearGeo(
  outerR: number,
  rootR: number,
  teeth: number,
  height: number,
  boreR = 0.6
): THREE.ExtrudeGeometry {
  const s = new THREE.Shape();
  for (let i = 0; i < teeth; i++) {
    const a0 = (i / teeth) * Math.PI * 2;
    const a1 = ((i + 0.25) / teeth) * Math.PI * 2;
    const a2 = ((i + 0.5) / teeth) * Math.PI * 2;
    const a3 = ((i + 0.75) / teeth) * Math.PI * 2;
    const p = (r: number, a: number): [number, number] => [Math.cos(a) * r, Math.sin(a) * r];
    const [x0, y0] = p(rootR, a0);
    const [x1, y1] = p(outerR, a1);
    const [x2, y2] = p(outerR, a2);
    const [x3, y3] = p(rootR, a3);
    if (i === 0) s.moveTo(x0, y0);
    else s.lineTo(x0, y0);
    s.lineTo(x1, y1);
    s.lineTo(x2, y2);
    s.lineTo(x3, y3);
  }
  s.closePath();
  const hole = new THREE.Path();
  hole.absarc(0, 0, boreR, 0, Math.PI * 2, true);
  s.holes.push(hole);
  const g = new THREE.ExtrudeGeometry(s, { depth: height, bevelEnabled: false });
  g.rotateX(-Math.PI / 2);
  g.computeVertexNormals();
  return g;
}

export function Sg90MicroServo({ explode }: ModelProps) {
  const data = getComponentById('sg90-micro-servo');

  const geos = useMemo(
    () => ({
      gearLarge: makeGearGeo(5.0, 4.2, 18, 2.2, 1.2),
      gearMid: makeGearGeo(3.6, 2.9, 14, 2.2, 0.9),
      gearSmall: makeGearGeo(2.5, 1.9, 12, 2.6, 0.7),
      gearPinion: makeGearGeo(1.7, 1.2, 10, 2.8, 0.5),
    }),
    []
  );

  // 3-wire servo cable (orange signal, red power, brown ground)
  const wireGeos = useMemo(() => {
    const mk = (zOff: number) =>
      new THREE.TubeGeometry(
        new THREE.CatmullRomCurve3([
          new THREE.Vector3(-11.1, 3.0, zOff),
          new THREE.Vector3(-16.5, 2.2, zOff),
          new THREE.Vector3(-21.0, 0.8, zOff),
        ]),
        16,
        0.55,
        8,
        false
      );
    return { orange: mk(-1.1), red: mk(0), brown: mk(1.1) };
  }, []);

  useEffect(() => {
    return () => {
      Object.values(geos).forEach((g) => g.dispose());
      Object.values(wireGeos).forEach((g) => g.dispose());
    };
  }, [geos, wireGeos]);

  return (
    <group>
      {/* 1. Single-arm white plastic servo horn */}
      <ExplodablePart part={findPart(data.parts, 'servo-horn')} explode={explode}>
        <group position={[5.2, 27.6, 0]}>
          <mesh castShadow>
            <cylinderGeometry args={[3.1, 3.1, 2.2, 28]} />
            <meshPhysicalMaterial color="#D6D3CB" roughness={0.38} metalness={0} />
          </mesh>
          <mesh position={[5.2, 0, 0]} castShadow>
            <boxGeometry args={[10.4, 1.5, 3.8]} />
            <meshPhysicalMaterial color="#D6D3CB" roughness={0.38} metalness={0} />
          </mesh>
          <mesh position={[10.4, 0, 0]}>
            <cylinderGeometry args={[1.9, 1.9, 1.5, 20]} />
            <meshPhysicalMaterial color="#D6D3CB" roughness={0.38} metalness={0} />
          </mesh>
          {/* Center screw */}
          <mesh position={[0, 1.22, 0]}>
            <cylinderGeometry args={[1.15, 1.15, 0.35, 18]} />
            <meshPhysicalMaterial color="#9AA6B4" roughness={0.25} metalness={0.9} />
          </mesh>
        </group>
      </ExplodablePart>

      {/* 2. Translucent cobalt-blue top cover */}
      <ExplodablePart part={findPart(data.parts, 'top-cover')} explode={explode}>
        <mesh position={[0, 20.5, 0]} castShadow receiveShadow>
          <boxGeometry args={[22.2, 5.4, 11.8]} />
          <meshPhysicalMaterial
            color="#2563EB"
            roughness={0.26}
            metalness={0}
            transparent
            opacity={0.74}
            clearcoat={0.6}
          />
        </mesh>
        {/* Output turret boss */}
        <mesh position={[5.2, 24.4, 0]} castShadow>
          <cylinderGeometry args={[5.5, 5.5, 2.8, 32]} />
          <meshPhysicalMaterial
            color="#2563EB"
            roughness={0.26}
            metalness={0}
            transparent
            opacity={0.78}
            clearcoat={0.6}
          />
        </mesh>
      </ExplodablePart>

      {/* 3. White nylon reduction gear train */}
      <ExplodablePart part={findPart(data.parts, 'gear-train')} explode={explode}>
        <mesh geometry={geos.gearLarge} position={[5.2, 19.2, 0]} castShadow>
          <meshPhysicalMaterial color="#CBC6B8" roughness={0.44} metalness={0} />
        </mesh>
        <mesh geometry={geos.gearMid} position={[0.4, 17.8, 1.4]} castShadow>
          <meshPhysicalMaterial color="#B9B3A4" roughness={0.44} metalness={0} />
        </mesh>
        <mesh geometry={geos.gearSmall} position={[-3.2, 18.8, -1.6]} castShadow>
          <meshPhysicalMaterial color="#CBC6B8" roughness={0.44} metalness={0} />
        </mesh>
        <mesh geometry={geos.gearPinion} position={[-6.0, 17.2, 0]} castShadow>
          <meshPhysicalMaterial color="#94A3B8" roughness={0.32} metalness={0.75} />
        </mesh>
      </ExplodablePart>

      {/* 4. Feedback potentiometer under output gear */}
      <ExplodablePart part={findPart(data.parts, 'potentiometer')} explode={explode}>
        <group position={[5.2, 11.2, 0]}>
          <mesh castShadow>
            <cylinderGeometry args={[3.4, 3.4, 3.2, 24]} />
            <meshPhysicalMaterial color="#94A3B8" roughness={0.38} metalness={0.65} />
          </mesh>
          <mesh position={[0, 3.2, 0]}>
            <cylinderGeometry args={[0.9, 0.9, 4.0, 16]} />
            <meshPhysicalMaterial color="#D4DCE5" roughness={0.25} metalness={1} />
          </mesh>
        </group>
      </ExplodablePart>

      {/* 5. Internal micro brushed DC motor */}
      <ExplodablePart part={findPart(data.parts, 'dc-motor')} explode={explode}>
        <mesh position={[-5.2, 10.6, 0]} castShadow>
          <cylinderGeometry args={[4.4, 4.4, 11.2, 28]} />
          <meshPhysicalMaterial color="#CFD7E0" roughness={0.26} metalness={0.95} />
        </mesh>
        <mesh position={[-5.2, 16.4, 0]}>
          <cylinderGeometry args={[0.6, 0.6, 2.2, 14]} />
          <meshPhysicalMaterial color="#E4E9EF" roughness={0.22} metalness={1} />
        </mesh>
      </ExplodablePart>

      {/* 6. Green control PCB and servo driver IC */}
      <ExplodablePart part={findPart(data.parts, 'control-pcb')} explode={explode}>
        <mesh position={[0, 4.4, 0]} castShadow>
          <boxGeometry args={[18.8, 1.2, 9.6]} />
          <meshPhysicalMaterial color="#166534" roughness={0.5} metalness={0.05} />
        </mesh>
        <mesh position={[0, 5.4, 0]}>
          <boxGeometry args={[5.4, 1.0, 3.8]} />
          <meshPhysicalMaterial color="#1D2026" roughness={0.4} metalness={0} />
        </mesh>
      </ExplodablePart>

      {/* 7. Bottom case with mounting ears and 3-wire cable */}
      <ExplodablePart part={findPart(data.parts, 'bottom-case')} explode={explode}>
        <mesh position={[0, 9.2, 0]} castShadow receiveShadow>
          <boxGeometry args={[22.2, 17.2, 11.8]} />
          <meshPhysicalMaterial
            color="#2563EB"
            roughness={0.3}
            metalness={0}
            transparent
            opacity={0.78}
            clearcoat={0.5}
          />
        </mesh>
        {/* Mounting tabs */}
        <mesh position={[-13.6, 15.8, 0]} castShadow>
          <boxGeometry args={[5.0, 2.4, 11.8]} />
          <meshPhysicalMaterial color="#1D4ED8" roughness={0.35} metalness={0} />
        </mesh>
        <mesh position={[13.6, 15.8, 0]} castShadow>
          <boxGeometry args={[5.0, 2.4, 11.8]} />
          <meshPhysicalMaterial color="#1D4ED8" roughness={0.35} metalness={0} />
        </mesh>
        {/* 3-wire servo lead */}
        <mesh geometry={wireGeos.orange}>
          <meshPhysicalMaterial color="#F97316" roughness={0.55} metalness={0} />
        </mesh>
        <mesh geometry={wireGeos.red}>
          <meshPhysicalMaterial color="#DC2626" roughness={0.55} metalness={0} />
        </mesh>
        <mesh geometry={wireGeos.brown}>
          <meshPhysicalMaterial color="#5C3A21" roughness={0.55} metalness={0} />
        </mesh>
      </ExplodablePart>
    </group>
  );
}
