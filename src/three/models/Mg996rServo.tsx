import { useEffect, useMemo } from 'react';
import * as THREE from 'three';
import { getComponentById } from '../../data/components';
import { ExplodablePart, findPart } from './partMaterials';
import { ModelProps } from './CarbonFilmResistor';

function makeMetalGear(
  outerR: number,
  rootR: number,
  teeth: number,
  height: number,
  boreR = 1.4
): THREE.ExtrudeGeometry {
  const s = new THREE.Shape();
  for (let i = 0; i < teeth; i++) {
    const a0 = (i / teeth) * Math.PI * 2;
    const a1 = ((i + 0.25) / teeth) * Math.PI * 2;
    const a2 = ((i + 0.5) / teeth) * Math.PI * 2;
    const a3 = ((i + 0.75) / teeth) * Math.PI * 2;
    const pt = (r: number, a: number): [number, number] => [Math.cos(a) * r, Math.sin(a) * r];
    const [x0, y0] = pt(rootR, a0);
    const [x1, y1] = pt(outerR, a1);
    const [x2, y2] = pt(outerR, a2);
    const [x3, y3] = pt(rootR, a3);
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

export function Mg996rServo({ explode }: ModelProps) {
  const data = getComponentById('mg996r-servo');

  const labelTex = useMemo(() => {
    const c = document.createElement('canvas');
    c.width = 512;
    c.height = 256;
    const ctx = c.getContext('2d')!;
    ctx.fillStyle = '#14161A';
    ctx.fillRect(0, 0, 512, 256);
    ctx.strokeStyle = '#D4AF37';
    ctx.lineWidth = 6;
    ctx.strokeRect(16, 16, 480, 224);
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = '#F5F5F3';
    ctx.font = '800 72px "Inter", sans-serif';
    ctx.fillText('MG996R', 256, 108);
    ctx.fillStyle = '#D4AF37';
    ctx.font = '600 32px "JetBrains Mono", monospace';
    ctx.fillText('DIGITAL · METAL GEAR', 256, 178);
    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = 4;
    return tex;
  }, []);

  const gears = useMemo(
    () => ({
      output: makeMetalGear(8.2, 6.8, 22, 3.6, 2.0),
      mid: makeMetalGear(6.2, 5.1, 18, 3.2, 1.4),
      pinion: makeMetalGear(4.2, 3.3, 14, 3.4, 1.1),
      drive: makeMetalGear(2.8, 2.0, 11, 3.8, 0.8),
    }),
    []
  );

  const wireGeos = useMemo(() => {
    const mk = (zOff: number) =>
      new THREE.TubeGeometry(
        new THREE.CatmullRomCurve3([
          new THREE.Vector3(-20.3, 6.0, zOff),
          new THREE.Vector3(-28.0, 4.5, zOff),
          new THREE.Vector3(-34.0, 2.0, zOff),
        ]),
        16,
        0.9,
        8,
        false
      );
    return { orange: mk(-1.8), red: mk(0), brown: mk(1.8) };
  }, []);

  useEffect(() => {
    return () => {
      labelTex.dispose();
      Object.values(gears).forEach((g) => g.dispose());
      Object.values(wireGeos).forEach((g) => g.dispose());
    };
  }, [labelTex, gears, wireGeos]);

  return (
    <group>
      {/* 1. Double-arm servo horn */}
      <ExplodablePart part={findPart(data.parts, 'servo-horn')} explode={explode}>
        <group position={[10.0, 41.2, 0]}>
          <mesh castShadow>
            <cylinderGeometry args={[4.6, 4.6, 3.2, 28]} />
            <meshPhysicalMaterial color="#1E2025" roughness={0.4} metalness={0.1} />
          </mesh>
          <mesh castShadow>
            <boxGeometry args={[28.0, 2.2, 5.2]} />
            <meshPhysicalMaterial color="#1E2025" roughness={0.4} metalness={0.1} />
          </mesh>
          <mesh position={[0, 1.7, 0]}>
            <cylinderGeometry args={[1.8, 1.8, 0.6, 20]} />
            <meshPhysicalMaterial color="#D4DCE5" roughness={0.2} metalness={1} />
          </mesh>
        </group>
      </ExplodablePart>

      {/* 2. Top case and 25T metal output spline */}
      <ExplodablePart part={findPart(data.parts, 'top-case')} explode={explode}>
        <mesh position={[0, 32.2, 0]} castShadow receiveShadow>
          <boxGeometry args={[40.7, 8.8, 19.7]} />
          <meshPhysicalMaterial color="#1B1E24" roughness={0.42} metalness={0.05} />
        </mesh>
        {/* Brass output spline */}
        <mesh position={[10.0, 38.0, 0]} castShadow>
          <cylinderGeometry args={[2.9, 2.9, 4.2, 24]} />
          <meshPhysicalMaterial color="#D4AF37" roughness={0.22} metalness={1} />
        </mesh>
      </ExplodablePart>

      {/* 3. Brass & steel metal gear train */}
      <ExplodablePart part={findPart(data.parts, 'metal-gears')} explode={explode}>
        <mesh geometry={gears.output} position={[10.0, 28.0, 0]} castShadow>
          <meshPhysicalMaterial color="#D4AF37" roughness={0.24} metalness={1} />
        </mesh>
        <mesh geometry={gears.mid} position={[0.4, 26.2, 2.0]} castShadow>
          <meshPhysicalMaterial color="#C8D0DA" roughness={0.24} metalness={1} />
        </mesh>
        <mesh geometry={gears.pinion} position={[-6.8, 27.6, -2.0]} castShadow>
          <meshPhysicalMaterial color="#D4AF37" roughness={0.24} metalness={1} />
        </mesh>
        <mesh geometry={gears.drive} position={[-12.2, 25.8, 0]} castShadow>
          <meshPhysicalMaterial color="#DCE2E9" roughness={0.22} metalness={1} />
        </mesh>
      </ExplodablePart>

      {/* 4. Feedback potentiometer */}
      <ExplodablePart part={findPart(data.parts, 'potentiometer')} explode={explode}>
        <group position={[10.0, 17.5, 0]}>
          <mesh castShadow>
            <cylinderGeometry args={[5.4, 5.4, 5.2, 28]} />
            <meshPhysicalMaterial color="#94A3B8" roughness={0.34} metalness={0.75} />
          </mesh>
          <mesh position={[0, 4.8, 0]}>
            <cylinderGeometry args={[1.4, 1.4, 5.8, 18]} />
            <meshPhysicalMaterial color="#DCE2E9" roughness={0.22} metalness={1} />
          </mesh>
        </group>
      </ExplodablePart>

      {/* 5. High-torque DC motor */}
      <ExplodablePart part={findPart(data.parts, 'dc-motor')} explode={explode}>
        <mesh position={[-9.5, 16.5, 0]} castShadow>
          <cylinderGeometry args={[7.4, 7.4, 16.5, 32]} />
          <meshPhysicalMaterial color="#CFD7E0" roughness={0.25} metalness={0.95} />
        </mesh>
        <mesh position={[-9.5, 25.4, 0]}>
          <cylinderGeometry args={[1.0, 1.0, 2.8, 16]} />
          <meshPhysicalMaterial color="#E4E9EF" roughness={0.22} metalness={1} />
        </mesh>
      </ExplodablePart>

      {/* 6. Digital control PCB */}
      <ExplodablePart part={findPart(data.parts, 'control-pcb')} explode={explode}>
        <mesh position={[0, 6.8, 0]} castShadow>
          <boxGeometry args={[34.0, 1.6, 15.5]} />
          <meshPhysicalMaterial color="#14532D" roughness={0.48} metalness={0.05} />
        </mesh>
        <mesh position={[0, 8.2, 0]}>
          <boxGeometry args={[8.5, 1.4, 6.2]} />
          <meshPhysicalMaterial color="#181A1F" roughness={0.4} metalness={0} />
        </mesh>
      </ExplodablePart>

      {/* 7. Bottom case with mounting ears, gold label, and 3-wire cable */}
      <ExplodablePart part={findPart(data.parts, 'bottom-case')} explode={explode}>
        <mesh position={[0, 14.2, 0]} castShadow receiveShadow>
          <boxGeometry args={[40.7, 27.6, 19.7]} />
          <meshPhysicalMaterial color="#191C22" roughness={0.44} metalness={0.05} />
        </mesh>
        {/* Front branding plate */}
        <mesh position={[0, 15.0, 9.88]}>
          <planeGeometry args={[28.0, 14.0]} />
          <meshPhysicalMaterial map={labelTex} roughness={0.38} metalness={0.1} />
        </mesh>
        {/* Mounting ears */}
        <mesh position={[-24.2, 26.2, 0]} castShadow>
          <boxGeometry args={[8.0, 3.2, 19.7]} />
          <meshPhysicalMaterial color="#14161A" roughness={0.45} metalness={0.05} />
        </mesh>
        <mesh position={[24.2, 26.2, 0]} castShadow>
          <boxGeometry args={[8.0, 3.2, 19.7]} />
          <meshPhysicalMaterial color="#14161A" roughness={0.45} metalness={0.05} />
        </mesh>
        {/* 3-wire cable */}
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
