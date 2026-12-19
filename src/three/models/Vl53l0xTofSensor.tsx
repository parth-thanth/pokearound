import { useEffect, useMemo } from 'react';
import * as THREE from 'three';
import { getComponentById } from '../../data/components';
import { ExplodablePart, findPart } from './partMaterials';
import { ModelProps } from './CarbonFilmResistor';

export function Vl53l0xTofSensor({ explode }: ModelProps) {
  const data = getComponentById('vl53l0x-tof-sensor');

  // Sleek purple VL53L0X breakout silkscreen
  const pcbTex = useMemo(() => {
    const c = document.createElement('canvas');
    c.width = 768;
    c.height = 320;
    const ctx = c.getContext('2d')!;
    ctx.fillStyle = '#4C2A6E';
    ctx.fillRect(0, 0, 768, 320);

    ctx.fillStyle = '#F5F5F3';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.font = '700 36px "JetBrains Mono", monospace';
    ctx.fillText('VL53L0X ToF', 384, 58);

    const pins = ['VIN', 'GND', 'SCL', 'SDA', 'GPI', 'XSH'];
    ctx.font = '700 24px "JetBrains Mono", monospace';
    pins.forEach((p, i) => {
      const x = 152 + i * 92;
      ctx.fillText(p, x, 240);
      ctx.beginPath();
      ctx.arc(x, 282, 14, 0, Math.PI * 2);
      ctx.fillStyle = '#D4AF37';
      ctx.fill();
      ctx.beginPath();
      ctx.arc(x, 282, 6, 0, Math.PI * 2);
      ctx.fillStyle = '#18141E';
      ctx.fill();
      ctx.fillStyle = '#F5F5F3';
    });

    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = 4;
    return tex;
  }, []);

  useEffect(() => {
    return () => {
      pcbTex.dispose();
    };
  }, [pcbTex]);

  return (
    <group>
      {/* 1. Dual-aperture IR optical cover window */}
      <ExplodablePart part={findPart(data.parts, 'optical-window')} explode={explode}>
        <mesh position={[0, 3.3, -0.4]} castShadow>
          <boxGeometry args={[4.4, 0.35, 2.4]} />
          <meshPhysicalMaterial color="#18121E" roughness={0.2} metalness={0.35} />
        </mesh>
        {/* Two recessed IR filter windows */}
        <mesh position={[-1.05, 3.49, -0.4]}>
          <cylinderGeometry args={[0.72, 0.72, 0.06, 24]} />
          <meshPhysicalMaterial color="#450A1F" roughness={0.08} metalness={0.4} />
        </mesh>
        <mesh position={[1.05, 3.49, -0.4]}>
          <cylinderGeometry args={[0.72, 0.72, 0.06, 24]} />
          <meshPhysicalMaterial color="#0F172A" roughness={0.08} metalness={0.4} />
        </mesh>
      </ExplodablePart>

      {/* 2. VCSEL 940 nm infrared laser emitter */}
      <ExplodablePart part={findPart(data.parts, 'vcsel-emitter')} explode={explode}>
        <mesh position={[-1.05, 2.45, -0.4]} castShadow>
          <boxGeometry args={[1.3, 0.65, 1.3]} />
          <meshPhysicalMaterial color="#27272A" roughness={0.25} metalness={0.7} />
        </mesh>
        <mesh position={[-1.05, 2.8, -0.4]}>
          <cylinderGeometry args={[0.38, 0.38, 0.08, 20]} />
          <meshPhysicalMaterial color="#E11D48" roughness={0.12} metalness={0.3} />
        </mesh>
      </ExplodablePart>

      {/* 3. SPAD photon detector array */}
      <ExplodablePart part={findPart(data.parts, 'spad-detector')} explode={explode}>
        <mesh position={[1.05, 2.45, -0.4]} castShadow>
          <boxGeometry args={[1.35, 0.65, 1.35]} />
          <meshPhysicalMaterial color="#1E293B" roughness={0.2} metalness={0.85} />
        </mesh>
        <mesh position={[1.05, 2.8, -0.4]}>
          <boxGeometry args={[0.92, 0.08, 0.92]} />
          <meshPhysicalMaterial color="#0284C7" roughness={0.15} metalness={0.7} />
        </mesh>
      </ExplodablePart>

      {/* 4. Compact opaque sensor housing (4.4 × 2.4 × 1.0 mm) */}
      <ExplodablePart part={findPart(data.parts, 'module-housing')} explode={explode}>
        <mesh position={[0, 2.15, -0.4]} castShadow receiveShadow>
          <boxGeometry args={[4.4, 1.15, 2.4]} />
          <meshPhysicalMaterial color="#27272A" roughness={0.55} metalness={0.1} />
        </mesh>
        {/* Dividing optical barrier */}
        <mesh position={[0, 2.75, -0.4]}>
          <boxGeometry args={[0.4, 0.65, 2.2]} />
          <meshPhysicalMaterial color="#18181B" roughness={0.6} metalness={0} />
        </mesh>
      </ExplodablePart>

      {/* 5. Purple breakout PCB (25 × 1.6 × 10.5 mm) */}
      <ExplodablePart part={findPart(data.parts, 'pcb-breakout')} explode={explode}>
        <mesh position={[0, 0.8, 0]} castShadow receiveShadow>
          <boxGeometry args={[25.0, 1.6, 10.5]} />
          <meshPhysicalMaterial color="#4C2A6E" roughness={0.48} metalness={0.05} />
        </mesh>
        <mesh position={[0, 1.62, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[24.6, 10.1]} />
          <meshPhysicalMaterial map={pcbTex} roughness={0.46} metalness={0.05} />
        </mesh>
      </ExplodablePart>

      {/* 6. 6-pin I2C header */}
      <ExplodablePart part={findPart(data.parts, 'header-pins')} explode={explode}>
        <mesh position={[0, -0.95, 3.8]} castShadow>
          <boxGeometry args={[15.4, 2.2, 2.5]} />
          <meshPhysicalMaterial color="#1D2026" roughness={0.62} metalness={0} />
        </mesh>
        {[-6.35, -3.81, -1.27, 1.27, 3.81, 6.35].map((x) => (
          <mesh key={x} position={[x, -2.8, 3.8]} castShadow>
            <boxGeometry args={[0.64, 7.6, 0.64]} />
            <meshPhysicalMaterial color="#D9B15E" roughness={0.22} metalness={1} />
          </mesh>
        ))}
      </ExplodablePart>
    </group>
  );
}
