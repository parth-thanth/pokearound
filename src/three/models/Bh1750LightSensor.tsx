import { useEffect, useMemo } from 'react';
import * as THREE from 'three';
import { getComponentById } from '../../data/components';
import { ExplodablePart, findPart } from './partMaterials';
import { ModelProps } from './CarbonFilmResistor';

export function Bh1750LightSensor({ explode }: ModelProps) {
  const data = getComponentById('bh1750-light-sensor');

  // Blue GY-302 PCB silkscreen texture
  const pcbTex = useMemo(() => {
    const c = document.createElement('canvas');
    c.width = 512;
    c.height = 384;
    const ctx = c.getContext('2d')!;
    ctx.fillStyle = '#15477A';
    ctx.fillRect(0, 0, 512, 384);

    // Subtle copper trace lines
    ctx.strokeStyle = 'rgba(86, 152, 214, 0.35)';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(256, 180);
    ctx.lineTo(140, 290);
    ctx.lineTo(140, 345);
    ctx.moveTo(256, 180);
    ctx.lineTo(256, 345);
    ctx.moveTo(256, 180);
    ctx.lineTo(360, 290);
    ctx.lineTo(360, 345);
    ctx.stroke();

    // Crisp silkscreen labels
    ctx.fillStyle = '#F0F4F8';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.font = '700 32px "JetBrains Mono", monospace';
    ctx.fillText('GY-302 · BH1750', 256, 56);

    const pins = ['VCC', 'GND', 'SCL', 'SDA', 'ADD'];
    ctx.font = '700 22px "JetBrains Mono", monospace';
    pins.forEach((p, i) => {
      const x = 92 + i * 82;
      ctx.fillText(p, x, 316);
      ctx.beginPath();
      ctx.arc(x, 352, 13, 0, Math.PI * 2);
      ctx.fillStyle = '#D4AF37';
      ctx.fill();
      ctx.beginPath();
      ctx.arc(x, 352, 6, 0, Math.PI * 2);
      ctx.fillStyle = '#0F172A';
      ctx.fill();
      ctx.fillStyle = '#F0F4F8';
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
      {/* 1. Clear optical dome window */}
      <ExplodablePart part={findPart(data.parts, 'sensor-dome')} explode={explode}>
        <mesh position={[0, 3.05, -0.8]} castShadow>
          <sphereGeometry args={[2.15, 28, 16, 0, Math.PI * 2, 0, Math.PI / 2]} />
          <meshPhysicalMaterial
            color="#FFFFFF"
            roughness={0.08}
            metalness={0}
            transmission={0.8}
            thickness={1.0}
            ior={1.52}
            userData={{ baseTransmission: 0.8 }}
          />
        </mesh>
        <mesh position={[0, 2.8, -0.8]}>
          <boxGeometry args={[4.4, 0.45, 3.6]} />
          <meshPhysicalMaterial color="#1E293B" roughness={0.4} metalness={0.1} />
        </mesh>
      </ExplodablePart>

      {/* 2. BH1750FVI sensor IC */}
      <ExplodablePart part={findPart(data.parts, 'bh1750-ic')} explode={explode}>
        <mesh position={[0, 2.1, -0.8]} castShadow>
          <boxGeometry args={[3.2, 0.75, 2.4]} />
          <meshPhysicalMaterial color="#1D2026" roughness={0.38} metalness={0} />
        </mesh>
        {/* Active photodiode window */}
        <mesh position={[0, 2.5, -0.8]}>
          <boxGeometry args={[1.6, 0.08, 1.3]} />
          <meshPhysicalMaterial color="#0EA5E9" roughness={0.16} metalness={0.75} />
        </mesh>
      </ExplodablePart>

      {/* 3. On-board 3.3 V SOT-23 regulator */}
      <ExplodablePart part={findPart(data.parts, 'voltage-regulator')} explode={explode}>
        <mesh position={[-4.5, 2.25, 1.8]} castShadow>
          <boxGeometry args={[2.9, 1.05, 1.6]} />
          <meshPhysicalMaterial color="#1F2227" roughness={0.42} metalness={0} />
        </mesh>
        {[-0.95, 0.95].map((dx) => (
          <mesh key={dx} position={[-4.5 + dx, 1.82, 2.85]}>
            <boxGeometry args={[0.45, 0.25, 0.7]} />
            <meshPhysicalMaterial color="#D4DCE5" roughness={0.25} metalness={1} />
          </mesh>
        ))}
        <mesh position={[-4.5, 1.82, 0.75]}>
          <boxGeometry args={[0.45, 0.25, 0.7]} />
          <meshPhysicalMaterial color="#D4DCE5" roughness={0.25} metalness={1} />
        </mesh>
      </ExplodablePart>

      {/* 4. SMD pull-up resistors */}
      <ExplodablePart part={findPart(data.parts, 'pullup-resistors')} explode={explode}>
        {[0.8, 2.3, 3.8].map((z) => (
          <group key={z} position={[4.5, 2.05, z]}>
            <mesh castShadow>
              <boxGeometry args={[1.6, 0.55, 0.85]} />
              <meshPhysicalMaterial color="#21242B" roughness={0.45} metalness={0} />
            </mesh>
            <mesh position={[-0.78, 0, 0]}>
              <boxGeometry args={[0.28, 0.56, 0.86]} />
              <meshPhysicalMaterial color="#D4DCE5" roughness={0.24} metalness={1} />
            </mesh>
            <mesh position={[0.78, 0, 0]}>
              <boxGeometry args={[0.28, 0.56, 0.86]} />
              <meshPhysicalMaterial color="#D4DCE5" roughness={0.24} metalness={1} />
            </mesh>
          </group>
        ))}
      </ExplodablePart>

      {/* 5. Blue PCB substrate (18.5 × 1.6 × 14.0 mm) */}
      <ExplodablePart part={findPart(data.parts, 'pcb-substrate')} explode={explode}>
        <mesh position={[0, 0.8, 0]} castShadow receiveShadow>
          <boxGeometry args={[18.5, 1.6, 14.0]} />
          <meshPhysicalMaterial color="#15477A" roughness={0.48} metalness={0.05} />
        </mesh>
        <mesh position={[0, 1.62, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[18.2, 13.7]} />
          <meshPhysicalMaterial map={pcbTex} roughness={0.46} metalness={0.05} />
        </mesh>
      </ExplodablePart>

      {/* 6. 5-pin I2C header */}
      <ExplodablePart part={findPart(data.parts, 'header-pins')} explode={explode}>
        <mesh position={[0, -0.95, 5.4]} castShadow>
          <boxGeometry args={[12.8, 2.2, 2.5]} />
          <meshPhysicalMaterial color="#1D2026" roughness={0.62} metalness={0} />
        </mesh>
        {[-5.08, -2.54, 0, 2.54, 5.08].map((x) => (
          <mesh key={x} position={[x, -2.8, 5.4]} castShadow>
            <boxGeometry args={[0.64, 7.6, 0.64]} />
            <meshPhysicalMaterial color="#D9B15E" roughness={0.22} metalness={1} />
          </mesh>
        ))}
      </ExplodablePart>
    </group>
  );
}
