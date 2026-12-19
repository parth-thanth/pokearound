import { useEffect, useMemo } from 'react';
import * as THREE from 'three';
import { getComponentById } from '../../data/components';
import { ExplodablePart, findPart } from './partMaterials';
import { ModelProps } from './CarbonFilmResistor';

export function TransistorBC547({ explode }: ModelProps) {
  const data = getComponentById('transistor-bc547');

  // TO-92 flat-front half-cylinder body (width 4.58, height 4.58, depth 3.45 mm)
  const caseGeo = useMemo(() => {
    const r = 2.29;
    const flatZ = 1.16; // flat face offset forward from center
    const shape = new THREE.Shape();
    const startAngle = Math.asin(-flatZ / r);
    const endAngle = Math.PI - startAngle;
    shape.absarc(0, 0, r, endAngle, startAngle + Math.PI * 2, false);
    shape.closePath();

    const geo = new THREE.ExtrudeGeometry(shape, {
      depth: 4.58,
      bevelEnabled: true,
      bevelThickness: 0.14,
      bevelSize: 0.1,
      bevelSegments: 3,
      curveSegments: 32,
    });
    // Orient flat face toward +Z (toward viewer) and extrude upward along +Y
    geo.rotateX(-Math.PI / 2);
    geo.rotateY(Math.PI);
    geo.translate(0, 0.14, 0);
    geo.computeVertexNormals();
    return geo;
  }, []);

  // Crisp laser-etched TO-92 face plate texture
  const faceTexture = useMemo(() => {
    const canvas = document.createElement('canvas');
    canvas.width = 512;
    canvas.height = 512;
    const ctx = canvas.getContext('2d');
    if (ctx) {
      ctx.fillStyle = '#1E2126';
      ctx.fillRect(0, 0, 512, 512);
      ctx.fillStyle = '#C8CFD8';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.font = '700 84px "Inter", sans-serif';
      ctx.fillText('BC547', 256, 185);
      ctx.font = '500 56px "JetBrains Mono", monospace';
      ctx.fillStyle = '#9AA3AF';
      ctx.fillText('NPN  B', 256, 275);
      ctx.font = '400 38px "JetBrains Mono", monospace';
      ctx.fillStyle = '#737B88';
      ctx.fillText('C · B · E', 256, 360);
    }
    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = 4;
    return tex;
  }, []);

  // Fine gold bond wires arching from Base & Emitter leads to the NPN die pads
  const bondWiresGeo = useMemo(() => {
    const baseCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, 2.05, 0.35),
      new THREE.Vector3(0.0, 2.85, 0.45),
      new THREE.Vector3(0.08, 2.75, 0.05),
      new THREE.Vector3(0.12, 2.38, -0.02),
    ]);
    const emitterCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(1.27, 2.05, 0.25),
      new THREE.Vector3(0.95, 2.95, 0.38),
      new THREE.Vector3(0.42, 2.78, 0.08),
      new THREE.Vector3(0.22, 2.38, -0.08),
    ]);
    return {
      base: new THREE.TubeGeometry(baseCurve, 22, 0.045, 8, false),
      emitter: new THREE.TubeGeometry(emitterCurve, 22, 0.045, 8, false),
    };
  }, []);

  useEffect(() => {
    return () => {
      faceTexture.dispose();
    };
  }, [faceTexture]);

  return (
    <group>
      {/* Flat-front TO-92 molded epoxy case */}
      <ExplodablePart part={findPart(data.parts, 'plastic-body')} explode={explode}>
        <mesh geometry={caseGeo} castShadow receiveShadow>
          <meshPhysicalMaterial color="#1F2228" roughness={0.35} metalness={0} />
        </mesh>
        {/* Flat face marking panel offset cleanly to avoid Z-fighting */}
        <mesh position={[0, 2.42, 1.28]}>
          <planeGeometry args={[3.55, 3.85]} />
          <meshPhysicalMaterial map={faceTexture} roughness={0.35} metalness={0} />
        </mesh>
      </ExplodablePart>

      {/* Gold bond wires */}
      <ExplodablePart part={findPart(data.parts, 'bond-wires')} explode={explode}>
        <mesh geometry={bondWiresGeo.base}>
          <meshPhysicalMaterial color="#F0BE52" roughness={0.22} metalness={1} />
        </mesh>
        <mesh geometry={bondWiresGeo.emitter}>
          <meshPhysicalMaterial color="#F0BE52" roughness={0.22} metalness={1} />
        </mesh>
      </ExplodablePart>

      {/* NPN silicon die with visible contact pads */}
      <ExplodablePart part={findPart(data.parts, 'silicon-die')} explode={explode}>
        <mesh position={[0, 2.25, -0.04]} castShadow>
          <boxGeometry args={[0.92, 0.22, 0.92]} />
          <meshPhysicalMaterial color="#2C3E50" roughness={0.22} metalness={0.78} />
        </mesh>
        <mesh position={[0.0, 2.38, -0.04]}>
          <boxGeometry args={[0.58, 0.04, 0.58]} />
          <meshPhysicalMaterial color="#94A3B8" roughness={0.25} metalness={1} />
        </mesh>
        {/* Warm gold metallization pads */}
        <mesh position={[-0.14, 2.41, -0.02]}>
          <boxGeometry args={[0.16, 0.025, 0.16]} />
          <meshPhysicalMaterial color="#F0BE52" roughness={0.22} metalness={1} />
        </mesh>
        <mesh position={[0.16, 2.41, -0.08]}>
          <boxGeometry args={[0.16, 0.025, 0.16]} />
          <meshPhysicalMaterial color="#F0BE52" roughness={0.22} metalness={1} />
        </mesh>
      </ExplodablePart>

      {/* Collector lead (left pin facing flat front) + internal die-mount paddle */}
      <ExplodablePart part={findPart(data.parts, 'collector-lead')} explode={explode}>
        <mesh position={[0, 1.98, -0.14]} castShadow>
          <boxGeometry args={[2.05, 0.24, 1.55]} />
          <meshPhysicalMaterial color="#D4DCE5" roughness={0.25} metalness={1} />
        </mesh>
        <mesh position={[-0.95, 1.12, -0.08]}>
          <boxGeometry args={[0.55, 1.65, 0.28]} />
          <meshPhysicalMaterial color="#D4DCE5" roughness={0.25} metalness={1} />
        </mesh>
        <mesh position={[-1.27, -3.55, 0]} castShadow>
          <boxGeometry args={[0.45, 7.6, 0.36]} />
          <meshPhysicalMaterial color="#DCE2E9" roughness={0.25} metalness={1} />
        </mesh>
      </ExplodablePart>

      {/* Base lead (middle pin) */}
      <ExplodablePart part={findPart(data.parts, 'base-lead')} explode={explode}>
        <mesh position={[0, 1.18, 0.34]}>
          <boxGeometry args={[0.52, 1.75, 0.26]} />
          <meshPhysicalMaterial color="#D4DCE5" roughness={0.25} metalness={1} />
        </mesh>
        <mesh position={[0, -3.55, 0]} castShadow>
          <boxGeometry args={[0.45, 7.6, 0.36]} />
          <meshPhysicalMaterial color="#DCE2E9" roughness={0.25} metalness={1} />
        </mesh>
      </ExplodablePart>

      {/* Emitter lead (right pin) */}
      <ExplodablePart part={findPart(data.parts, 'emitter-lead')} explode={explode}>
        <mesh position={[1.27, 1.18, 0.24]}>
          <boxGeometry args={[0.52, 1.75, 0.26]} />
          <meshPhysicalMaterial color="#D4DCE5" roughness={0.25} metalness={1} />
        </mesh>
        <mesh position={[1.27, -3.55, 0]} castShadow>
          <boxGeometry args={[0.45, 7.6, 0.36]} />
          <meshPhysicalMaterial color="#DCE2E9" roughness={0.25} metalness={1} />
        </mesh>
      </ExplodablePart>
    </group>
  );
}
