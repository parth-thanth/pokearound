import { useEffect, useMemo } from 'react';
import * as THREE from 'three';
import { getComponentById } from '../../data/components';
import { ExplodablePart, findPart } from './partMaterials';
import { ModelProps } from './CarbonFilmResistor';

export function Regulator7805({ explode }: ModelProps) {
  const data = getComponentById('regulator-7805');

  // Metal heat-sink tab with authentic Ø3.2 mm mounting hole (10.16 × 15.6 × 1.25 mm)
  const tabGeo = useMemo(() => {
    const s = new THREE.Shape();
    const hw = 5.08;
    s.moveTo(-hw, 0);
    s.lineTo(hw, 0);
    s.lineTo(hw, 14.9);
    s.quadraticCurveTo(hw, 15.6, hw - 0.7, 15.6);
    s.lineTo(-hw + 0.7, 15.6);
    s.quadraticCurveTo(-hw, 15.6, -hw, 14.9);
    s.closePath();

    const hole = new THREE.Path();
    hole.absarc(0, 12.6, 1.85, 0, Math.PI * 2, true);
    s.holes.push(hole);

    const g = new THREE.ExtrudeGeometry(s, {
      depth: 1.25,
      bevelEnabled: true,
      bevelThickness: 0.08,
      bevelSize: 0.06,
      bevelSegments: 2,
      curveSegments: 24,
    });
    g.translate(0, 0, -2.25);
    g.computeVertexNormals();
    return g;
  }, []);

  // Crisp laser-etched TO-220 front face plate
  const faceTex = useMemo(() => {
    const c = document.createElement('canvas');
    c.width = 512;
    c.height = 512;
    const ctx = c.getContext('2d')!;
    ctx.fillStyle = '#1B1D22';
    ctx.fillRect(0, 0, 512, 512);

    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = '#D5DCE4';
    ctx.font = '700 84px "Inter", sans-serif';
    ctx.fillText('L7805CV', 256, 180);

    ctx.fillStyle = '#A0A9B5';
    ctx.font = '600 50px "JetBrains Mono", monospace';
    ctx.fillText('5 V · 1 A', 256, 286);

    ctx.fillStyle = '#737D8B';
    ctx.font = '500 32px "JetBrains Mono", monospace';
    ctx.fillText('IN    GND    OUT', 256, 420);

    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = 4;
    return tex;
  }, []);

  // Fine gold bond wires connecting die pads to IN / GND / OUT lead fingers
  const bondWires = useMemo(() => {
    const cIn = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-0.7, 4.9, -0.55),
      new THREE.Vector3(-1.5, 5.4, 0.35),
      new THREE.Vector3(-2.54, 3.2, -0.4),
    ]);
    const cGnd = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0.0, 4.7, -0.55),
      new THREE.Vector3(0.0, 4.9, 0.2),
      new THREE.Vector3(0.0, 3.1, -0.5),
    ]);
    const cOut = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0.7, 4.9, -0.55),
      new THREE.Vector3(1.5, 5.4, 0.35),
      new THREE.Vector3(2.54, 3.2, -0.4),
    ]);
    return {
      inWire: new THREE.TubeGeometry(cIn, 20, 0.065, 8, false),
      gndWire: new THREE.TubeGeometry(cGnd, 20, 0.065, 8, false),
      outWire: new THREE.TubeGeometry(cOut, 20, 0.065, 8, false),
    };
  }, []);

  useEffect(() => {
    return () => {
      tabGeo.dispose();
      faceTex.dispose();
      Object.values(bondWires).forEach((g) => g.dispose());
    };
  }, [tabGeo, faceTex, bondWires]);

  return (
    <group>
      {/* 1. Metal heat-sink tab with mounting hole (connected to ground) */}
      <ExplodablePart part={findPart(data.parts, 'heat-sink-tab')} explode={explode}>
        <mesh geometry={tabGeo} castShadow receiveShadow>
          <meshPhysicalMaterial color="#CFD7E0" roughness={0.25} metalness={0.98} />
        </mesh>
      </ExplodablePart>

      {/* 2. Molded plastic epoxy body (10.16 × 9.15 × 3.25 mm in front of tab) */}
      <ExplodablePart part={findPart(data.parts, 'plastic-body')} explode={explode}>
        <mesh position={[0, 4.58, 0.65]} castShadow receiveShadow>
          <boxGeometry args={[10.16, 9.15, 3.2]} />
          <meshPhysicalMaterial color="#1D2026" roughness={0.38} metalness={0} />
        </mesh>
        {/* Front laser-etched marking panel */}
        <mesh position={[0, 4.58, 2.27]}>
          <planeGeometry args={[9.4, 8.4]} />
          <meshPhysicalMaterial map={faceTex} roughness={0.38} metalness={0} />
        </mesh>
      </ExplodablePart>

      {/* 3. Silicon die (reference + control IC mounted on tab paddle) */}
      <ExplodablePart part={findPart(data.parts, 'silicon-die')} explode={explode}>
        <mesh position={[0, 4.85, -0.78]} castShadow>
          <boxGeometry args={[2.55, 2.55, 0.34]} />
          <meshPhysicalMaterial color="#2C3E50" roughness={0.2} metalness={0.82} />
        </mesh>
        <mesh position={[0, 4.85, -0.58]}>
          <boxGeometry args={[1.95, 1.95, 0.06]} />
          <meshPhysicalMaterial color="#8EA0B4" roughness={0.22} metalness={1} />
        </mesh>
        {/* Gold bonding pads */}
        <mesh position={[-0.65, 4.85, -0.53]}>
          <boxGeometry args={[0.32, 0.32, 0.04]} />
          <meshPhysicalMaterial color="#F0BE52" roughness={0.2} metalness={1} />
        </mesh>
        <mesh position={[0, 4.7, -0.53]}>
          <boxGeometry args={[0.32, 0.32, 0.04]} />
          <meshPhysicalMaterial color="#F0BE52" roughness={0.2} metalness={1} />
        </mesh>
        <mesh position={[0.65, 4.85, -0.53]}>
          <boxGeometry args={[0.32, 0.32, 0.04]} />
          <meshPhysicalMaterial color="#F0BE52" roughness={0.2} metalness={1} />
        </mesh>
      </ExplodablePart>

      {/* 4. Gold bond wires */}
      <ExplodablePart part={findPart(data.parts, 'bond-wires')} explode={explode}>
        <mesh geometry={bondWires.inWire}>
          <meshPhysicalMaterial color="#F0BE52" roughness={0.2} metalness={1} />
        </mesh>
        <mesh geometry={bondWires.gndWire}>
          <meshPhysicalMaterial color="#F0BE52" roughness={0.2} metalness={1} />
        </mesh>
        <mesh geometry={bondWires.outWire}>
          <meshPhysicalMaterial color="#F0BE52" roughness={0.2} metalness={1} />
        </mesh>
      </ExplodablePart>

      {/* 5. Input lead (left pin, 2.54 mm left of center) */}
      <ExplodablePart part={findPart(data.parts, 'input-lead')} explode={explode}>
        <mesh position={[-2.54, 1.8, -0.4]} castShadow>
          <boxGeometry args={[1.35, 3.6, 0.52]} />
          <meshPhysicalMaterial color="#D4DCE5" roughness={0.24} metalness={1} />
        </mesh>
        <mesh position={[-2.54, -6.7, -0.4]} castShadow>
          <boxGeometry args={[0.82, 13.4, 0.48]} />
          <meshPhysicalMaterial color="#DCE2E9" roughness={0.22} metalness={1} />
        </mesh>
      </ExplodablePart>

      {/* 6. Ground lead (middle pin) */}
      <ExplodablePart part={findPart(data.parts, 'ground-lead')} explode={explode}>
        <mesh position={[0, 1.8, -0.5]} castShadow>
          <boxGeometry args={[1.35, 3.6, 0.52]} />
          <meshPhysicalMaterial color="#D4DCE5" roughness={0.24} metalness={1} />
        </mesh>
        <mesh position={[0, -6.7, -0.4]} castShadow>
          <boxGeometry args={[0.82, 13.4, 0.48]} />
          <meshPhysicalMaterial color="#DCE2E9" roughness={0.22} metalness={1} />
        </mesh>
      </ExplodablePart>

      {/* 7. Output lead (right pin, 2.54 mm right of center) */}
      <ExplodablePart part={findPart(data.parts, 'output-lead')} explode={explode}>
        <mesh position={[2.54, 1.8, -0.4]} castShadow>
          <boxGeometry args={[1.35, 3.6, 0.52]} />
          <meshPhysicalMaterial color="#D4DCE5" roughness={0.24} metalness={1} />
        </mesh>
        <mesh position={[2.54, -6.7, -0.4]} castShadow>
          <boxGeometry args={[0.82, 13.4, 0.48]} />
          <meshPhysicalMaterial color="#DCE2E9" roughness={0.22} metalness={1} />
        </mesh>
      </ExplodablePart>
    </group>
  );
}
