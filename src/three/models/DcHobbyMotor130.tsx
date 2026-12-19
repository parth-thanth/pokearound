import { useEffect, useMemo } from 'react';
import * as THREE from 'three';
import { getComponentById } from '../../data/components';
import { ExplodablePart, findPart } from './partMaterials';
import { ModelProps } from './CarbonFilmResistor';

// Flattened-cylinder FA-130 outer cross-section (20 mm wide Z × 15 mm tall Y)
function makeFlatCanShape(rx: number, flatHalfY: number): THREE.Shape {
  const s = new THREE.Shape();
  const angle = Math.asin(Math.min(1, flatHalfY / rx));
  // Right arc
  s.absarc(0, 0, rx, -angle, angle, false);
  // Top flat
  s.lineTo(-Math.cos(angle) * rx, flatHalfY);
  // Left arc
  s.absarc(0, 0, rx, Math.PI - angle, Math.PI + angle, false);
  s.closePath();
  return s;
}

export function DcHobbyMotor130({ explode }: ModelProps) {
  const data = getComponentById('dc-hobby-motor-130');

  const geos = useMemo(() => {
    const outer = makeFlatCanShape(10.0, 7.5);
    const inner = makeFlatCanShape(9.1, 6.65);
    const hole = new THREE.Path(inner.getPoints(32).reverse());
    outer.holes.push(hole);
    const steelCan = new THREE.ExtrudeGeometry(outer, {
      depth: 22.0,
      bevelEnabled: false,
      curveSegments: 28,
    });
    steelCan.rotateY(Math.PI / 2);
    steelCan.translate(-11.0, 0, 0);
    steelCan.computeVertexNormals();

    // Front flat closed plate of can
    const frontFace = new THREE.ExtrudeGeometry(makeFlatCanShape(10.0, 7.5), {
      depth: 1.0,
      bevelEnabled: true,
      bevelThickness: 0.14,
      bevelSize: 0.1,
      bevelSegments: 2,
      curveSegments: 28,
    });
    frontFace.rotateY(Math.PI / 2);
    frontFace.translate(10.6, 0, 0);
    frontFace.computeVertexNormals();

    // Rear plastic end bell
    const endBell = new THREE.ExtrudeGeometry(makeFlatCanShape(9.9, 7.4), {
      depth: 3.4,
      bevelEnabled: true,
      bevelThickness: 0.18,
      bevelSize: 0.14,
      bevelSegments: 2,
      curveSegments: 28,
    });
    endBell.rotateY(Math.PI / 2);
    endBell.translate(-13.8, 0, 0);
    endBell.computeVertexNormals();

    // Curved permanent magnet arcs (north & south)
    const mkMagnet = (startA: number, endA: number) => {
      const m = new THREE.Shape();
      const outerR = 8.95;
      const innerR = 7.0;
      m.absarc(0, 0, outerR, startA, endA, false);
      m.absarc(0, 0, innerR, endA, startA, true);
      m.closePath();
      const g = new THREE.ExtrudeGeometry(m, { depth: 15.0, bevelEnabled: false, curveSegments: 24 });
      g.rotateY(Math.PI / 2);
      g.translate(-7.5, 0, 0);
      g.computeVertexNormals();
      return g;
    };

    const magN = mkMagnet(-0.62, 0.62);
    const magS = mkMagnet(Math.PI - 0.62, Math.PI + 0.62);

    return { steelCan, frontFace, endBell, magN, magS };
  }, []);

  useEffect(() => {
    return () => {
      Object.values(geos).forEach((g) => g.dispose());
    };
  }, [geos]);

  return (
    <group>
      {/* 1. 2 mm steel output shaft */}
      <ExplodablePart part={findPart(data.parts, 'output-shaft')} explode={explode}>
        <mesh position={[9.5, 0, 0]} rotation={[0, 0, Math.PI / 2]} castShadow>
          <cylinderGeometry args={[1.0, 1.0, 26.0, 24]} />
          <meshPhysicalMaterial color="#DDE3EA" roughness={0.18} metalness={1} />
        </mesh>
      </ExplodablePart>

      {/* 2. Flattened brushed steel outer can */}
      <ExplodablePart part={findPart(data.parts, 'steel-can')} explode={explode}>
        <mesh geometry={geos.steelCan} castShadow receiveShadow>
          <meshPhysicalMaterial color="#CFD7E0" roughness={0.28} metalness={0.96} />
        </mesh>
        <mesh geometry={geos.frontFace} castShadow>
          <meshPhysicalMaterial color="#C8D0DA" roughness={0.26} metalness={0.96} />
        </mesh>
        {/* Front bearing boss */}
        <mesh position={[12.2, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[3.1, 3.1, 2.0, 24]} />
          <meshPhysicalMaterial color="#B8C2CE" roughness={0.26} metalness={0.96} />
        </mesh>
      </ExplodablePart>

      {/* 3. Two curved opposite-pole permanent magnets */}
      <ExplodablePart part={findPart(data.parts, 'permanent-magnets')} explode={explode}>
        <mesh geometry={geos.magN} castShadow>
          <meshPhysicalMaterial color="#3B3F46" roughness={0.82} metalness={0.22} />
        </mesh>
        <mesh geometry={geos.magS} castShadow>
          <meshPhysicalMaterial color="#2C3036" roughness={0.82} metalness={0.22} />
        </mesh>
      </ExplodablePart>

      {/* 4. Three-pole copper-wound laminated armature rotor */}
      <ExplodablePart part={findPart(data.parts, 'wound-rotor')} explode={explode}>
        <group>
          <mesh rotation={[0, 0, Math.PI / 2]} castShadow>
            <cylinderGeometry args={[2.0, 2.0, 12.6, 20]} />
            <meshPhysicalMaterial color="#94A3B8" roughness={0.38} metalness={0.88} />
          </mesh>
          {[0, (Math.PI * 2) / 3, (Math.PI * 4) / 3].map((angle) => (
            <group key={angle} rotation={[angle, 0, 0]}>
              {/* Laminated iron pole */}
              <mesh position={[1.0, 4.2, 0]} castShadow>
                <boxGeometry args={[10.8, 3.8, 2.8]} />
                <meshPhysicalMaterial color="#64748B" roughness={0.44} metalness={0.82} />
              </mesh>
              <mesh position={[1.0, 6.2, 0]}>
                <boxGeometry args={[10.8, 0.9, 5.2]} />
                <meshPhysicalMaterial color="#64748B" roughness={0.44} metalness={0.82} />
              </mesh>
              {/* Dense enameled copper coil winding */}
              <mesh position={[1.0, 3.9, 0]} castShadow>
                <boxGeometry args={[9.4, 3.2, 4.6]} />
                <meshPhysicalMaterial color="#C87533" roughness={0.28} metalness={0.94} />
              </mesh>
            </group>
          ))}
        </group>
      </ExplodablePart>

      {/* 5. Segmented copper commutator ring */}
      <ExplodablePart part={findPart(data.parts, 'commutator')} explode={explode}>
        {[0, (Math.PI * 2) / 3, (Math.PI * 4) / 3].map((angle) => (
          <mesh key={angle} position={[-6.8, 0, 0]} rotation={[angle, 0, Math.PI / 2]}>
            <cylinderGeometry args={[2.25, 2.25, 3.6, 16, 1, false, 0, 1.82]} />
            <meshPhysicalMaterial color="#D98B43" roughness={0.22} metalness={1} />
          </mesh>
        ))}
      </ExplodablePart>

      {/* 6. Springy metal contact brushes */}
      <ExplodablePart part={findPart(data.parts, 'brushes')} explode={explode}>
        <mesh position={[-7.6, 3.0, 0]} castShadow>
          <boxGeometry args={[1.4, 3.2, 1.2]} />
          <meshPhysicalMaterial color="#E2B857" roughness={0.26} metalness={1} />
        </mesh>
        <mesh position={[-7.6, -3.0, 0]} castShadow>
          <boxGeometry args={[1.4, 3.2, 1.2]} />
          <meshPhysicalMaterial color="#E2B857" roughness={0.26} metalness={1} />
        </mesh>
      </ExplodablePart>

      {/* 7. Rear plastic end bell with external solder terminals */}
      <ExplodablePart part={findPart(data.parts, 'end-bell')} explode={explode}>
        <mesh geometry={geos.endBell} castShadow receiveShadow>
          <meshPhysicalMaterial color="#1F2227" roughness={0.55} metalness={0} />
        </mesh>
        {/* Two solder terminals (+ / −) */}
        <mesh position={[-15.2, 4.2, 0]} castShadow>
          <boxGeometry args={[3.4, 0.7, 2.4]} />
          <meshPhysicalMaterial color="#D9B15E" roughness={0.22} metalness={1} />
        </mesh>
        <mesh position={[-15.2, -4.2, 0]} castShadow>
          <boxGeometry args={[3.4, 0.7, 2.4]} />
          <meshPhysicalMaterial color="#D9B15E" roughness={0.22} metalness={1} />
        </mesh>
      </ExplodablePart>
    </group>
  );
}
