import { useEffect, useMemo } from 'react';
import * as THREE from 'three';
import { getComponentById } from '../../data/components';
import { ExplodablePart, findPart } from './partMaterials';
import { ModelProps } from './CarbonFilmResistor';

export function HcSr04Ultrasonic({ explode }: ModelProps) {
  const data = getComponentById('hc-sr04-ultrasonic');

  // Woven metallic mesh grille texture for ultrasonic transducer faces
  const meshTex = useMemo(() => {
    const c = document.createElement('canvas');
    c.width = 256;
    c.height = 256;
    const ctx = c.getContext('2d')!;
    ctx.fillStyle = '#2B313B';
    ctx.fillRect(0, 0, 256, 256);
    ctx.strokeStyle = '#BAC4D0';
    ctx.lineWidth = 4;
    for (let i = 0; i <= 256; i += 14) {
      ctx.beginPath();
      ctx.moveTo(i, 0);
      ctx.lineTo(i, 256);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(0, i);
      ctx.lineTo(256, i);
      ctx.stroke();
    }
    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = 4;
    return tex;
  }, []);

  // Front blue PCB silkscreen texture
  const pcbTex = useMemo(() => {
    const c = document.createElement('canvas');
    c.width = 1024;
    c.height = 460;
    const ctx = c.getContext('2d')!;
    ctx.fillStyle = '#164E8A';
    ctx.fillRect(0, 0, 1024, 460);
    ctx.fillStyle = '#F5F5F3';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.font = '700 46px "JetBrains Mono", monospace';
    ctx.fillText('HC-SR04', 512, 365);
    ctx.font = '700 44px "Inter", sans-serif';
    ctx.fillText('T', 200, 395);
    ctx.fillText('R', 824, 395);
    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  }, []);

  // Hollow aluminum transducer cans (Ø16 × 12 mm)
  const canGeo = useMemo(() => {
    const s = new THREE.Shape();
    s.absarc(0, 0, 8.0, 0, Math.PI * 2, false);
    const hole = new THREE.Path();
    hole.absarc(0, 0, 6.85, 0, Math.PI * 2, true);
    s.holes.push(hole);
    const g = new THREE.ExtrudeGeometry(s, {
      depth: 11.4,
      bevelEnabled: true,
      bevelSize: 0.16,
      bevelThickness: 0.16,
      bevelSegments: 2,
      curveSegments: 40,
    });
    g.computeVertexNormals();
    return g;
  }, []);

  useEffect(() => {
    return () => {
      meshTex.dispose();
      pcbTex.dispose();
      canGeo.dispose();
    };
  }, [meshTex, pcbTex, canGeo]);

  return (
    <group>
      {/* 1. Protective wire mesh grilles */}
      <ExplodablePart part={findPart(data.parts, 'mesh-grilles')} explode={explode}>
        {[-13.0, 13.0].map((x) => (
          <mesh key={x} position={[x, 1.0, 12.6]} rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[6.9, 6.9, 0.35, 36]} />
            <meshPhysicalMaterial map={meshTex} roughness={0.34} metalness={0.85} />
          </mesh>
        ))}
      </ExplodablePart>

      {/* 2. Two aluminum transducer housings (T and R) */}
      <ExplodablePart part={findPart(data.parts, 'transducer-cans')} explode={explode}>
        {[-13.0, 13.0].map((x) => (
          <mesh key={x} geometry={canGeo} position={[x, 1.0, 0.85]} castShadow receiveShadow>
            <meshPhysicalMaterial color="#D4DCE5" roughness={0.22} metalness={0.96} />
          </mesh>
        ))}
      </ExplodablePart>

      {/* 3. Piezoelectric ceramic discs inside the cans */}
      <ExplodablePart part={findPart(data.parts, 'piezo-discs')} explode={explode}>
        {[-13.0, 13.0].map((x) => (
          <group key={x} position={[x, 1.0, 2.2]}>
            <mesh rotation={[Math.PI / 2, 0, 0]} castShadow>
              <cylinderGeometry args={[6.3, 6.3, 0.65, 36]} />
              <meshPhysicalMaterial color="#E5BE5C" roughness={0.28} metalness={0.95} />
            </mesh>
            <mesh position={[0, 0, 0.42]} rotation={[Math.PI / 2, 0, 0]}>
              <cylinderGeometry args={[4.4, 4.4, 0.28, 32]} />
              <meshPhysicalMaterial color="#E9E5DC" roughness={0.62} metalness={0} />
            </mesh>
          </group>
        ))}
      </ExplodablePart>

      {/* 4. Silver 4 MHz timing crystal between cans */}
      <ExplodablePart part={findPart(data.parts, 'crystal-4mhz')} explode={explode}>
        <group position={[0, 4.5, 2.45]}>
          <mesh castShadow>
            <boxGeometry args={[4.2, 9.8, 3.2]} />
            <meshPhysicalMaterial color="#DCE3EC" roughness={0.34} metalness={0.72} />
          </mesh>
          <mesh position={[0, -5.0, 0]}>
            <boxGeometry args={[4.7, 0.8, 3.7]} />
            <meshPhysicalMaterial color="#BCC7D4" roughness={0.38} metalness={0.68} />
          </mesh>
        </group>
      </ExplodablePart>

      {/* 5. Back-side driver and echo timing ICs */}
      <ExplodablePart part={findPart(data.parts, 'control-ics')} explode={explode}>
        {[-10.5, 0, 10.5].map((x, idx) => (
          <mesh key={x} position={[x, 2.0, -1.75]} castShadow>
            <boxGeometry args={[idx === 1 ? 6.2 : 9.4, 4.2, 1.5]} />
            <meshPhysicalMaterial color="#1D2026" roughness={0.4} metalness={0} />
          </mesh>
        ))}
      </ExplodablePart>

      {/* 6. Double-sided blue PCB (45 × 20 × 1.6 mm) */}
      <ExplodablePart part={findPart(data.parts, 'pcb-board')} explode={explode}>
        <mesh position={[0, 0, 0]} castShadow receiveShadow>
          <boxGeometry args={[45.0, 20.0, 1.6]} />
          <meshPhysicalMaterial color="#164E8A" roughness={0.48} metalness={0.05} />
        </mesh>
        <mesh position={[0, 0, 0.82]}>
          <planeGeometry args={[44.6, 19.6]} />
          <meshPhysicalMaterial map={pcbTex} roughness={0.45} metalness={0.05} />
        </mesh>
      </ExplodablePart>

      {/* 7. 4-pin header (VCC, Trig, Echo, GND) */}
      <ExplodablePart part={findPart(data.parts, 'pin-header')} explode={explode}>
        <mesh position={[0, -9.2, -2.0]} castShadow>
          <boxGeometry args={[10.4, 2.5, 2.5]} />
          <meshPhysicalMaterial color="#1D2026" roughness={0.62} metalness={0} />
        </mesh>
        {[-3.81, -1.27, 1.27, 3.81].map((x) => (
          <mesh key={x} position={[x, -12.6, -2.0]} castShadow>
            <boxGeometry args={[0.64, 7.6, 0.64]} />
            <meshPhysicalMaterial color="#D9B15E" roughness={0.22} metalness={1} />
          </mesh>
        ))}
      </ExplodablePart>
    </group>
  );
}
