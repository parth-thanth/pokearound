import { useEffect, useMemo } from 'react';
import * as THREE from 'three';
import { getComponentById } from '../../data/components';
import { ExplodablePart, findPart } from './partMaterials';
import { ModelProps } from './CarbonFilmResistor';

export function ArduinoUnoR3({ explode }: ModelProps) {
  const data = getComponentById('arduino-uno-r3');

  // Authentic Arduino teal silkscreen PCB texture (68.6 × 53.4 mm)
  const pcbTexture = useMemo(() => {
    const canvas = document.createElement('canvas');
    canvas.width = 1024;
    canvas.height = 796;
    const ctx = canvas.getContext('2d');
    if (ctx) {
      ctx.fillStyle = '#0F6B72';
      ctx.fillRect(0, 0, 1024, 796);

      // Subtle copper ground pours & traces
      ctx.strokeStyle = '#147E86';
      ctx.lineWidth = 6;
      for (let i = 0; i < 14; i++) {
        const x = 350 + i * 38;
        ctx.beginPath();
        ctx.moveTo(x, 60);
        ctx.lineTo(x, 190);
        ctx.lineTo(x - 30, 260);
        ctx.stroke();
      }
      for (let i = 0; i < 10; i++) {
        const x = 440 + i * 38;
        ctx.beginPath();
        ctx.moveTo(x, 730);
        ctx.lineTo(x, 610);
        ctx.lineTo(x - 20, 560);
        ctx.stroke();
      }

      // White silkscreen outline and labels
      ctx.strokeStyle = 'rgba(255,255,255,0.85)';
      ctx.lineWidth = 4;
      ctx.strokeRect(20, 20, 984, 756);

      ctx.fillStyle = '#FFFFFF';
      ctx.font = '700 58px "Inter", sans-serif';
      ctx.fillText('UNO', 540, 290);
      ctx.font = '600 28px "Inter", sans-serif';
      ctx.fillText('ARDUINO R3', 540, 232);

      ctx.font = '500 20px "JetBrains Mono", monospace';
      ctx.fillText('DIGITAL (PWM~)', 430, 112);
      ctx.fillText('POWER', 400, 690);
      ctx.fillText('ANALOG IN', 670, 690);

      // Mounting holes
      const holes = [
        [200, 60],
        [980, 210],
        [980, 600],
        [220, 740],
      ];
      for (const [hx, hy] of holes) {
        ctx.fillStyle = '#D4AF37';
        ctx.beginPath();
        ctx.arc(hx, hy, 22, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#0B0B0C';
        ctx.beginPath();
        ctx.arc(hx, hy, 12, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = 4;
    return tex;
  }, []);

  // ATmega328P DIP-28 top label texture
  const chipTexture = useMemo(() => {
    const canvas = document.createElement('canvas');
    canvas.width = 512;
    canvas.height = 160;
    const ctx = canvas.getContext('2d');
    if (ctx) {
      ctx.fillStyle = '#1C1E22';
      ctx.fillRect(0, 0, 512, 160);
      ctx.fillStyle = '#333740';
      ctx.beginPath();
      ctx.arc(16, 80, 22, -Math.PI / 2, Math.PI / 2);
      ctx.fill();
      ctx.fillStyle = '#C9CFD8';
      ctx.textAlign = 'center';
      ctx.font = '700 38px "JetBrains Mono", monospace';
      ctx.fillText('ATMEGA328P-PU', 270, 74);
      ctx.font = '400 22px "JetBrains Mono", monospace';
      ctx.fillStyle = '#8F98A6';
      ctx.fillText('28-PIN DIP  16 MHz', 270, 118);
    }
    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = 4;
    return tex;
  }, []);

  // Instanced DIP-28 legs
  const dipLegMatrices = useMemo(() => {
    const list: THREE.Matrix4[] = [];
    const m = new THREE.Matrix4();
    for (let i = 0; i < 14; i++) {
      const x = -16.51 + i * 2.54;
      for (const side of [-1, 1]) {
        m.makeTranslation(x, 3.6, side * 3.81);
        list.push(m.clone());
      }
    }
    return list;
  }, []);

  const legGeo = useMemo(() => new THREE.BoxGeometry(0.55, 4.2, 0.3), []);
  const legMat = useMemo(
    () => new THREE.MeshPhysicalMaterial({ color: '#D4DCE5', roughness: 0.25, metalness: 1 }),
    []
  );

  useEffect(() => {
    return () => {
      pcbTexture.dispose();
      chipTexture.dispose();
      legMat.dispose();
    };
  }, [pcbTexture, chipTexture, legMat]);

  return (
    <group>
      {/* Socketed ATmega328P DIP-28 microcontroller */}
      <ExplodablePart part={findPart(data.parts, 'atmega328p')} explode={explode}>
        <mesh position={[9.5, 5.2, 12.2]} castShadow receiveShadow>
          <boxGeometry args={[35.5, 3.4, 6.6]} />
          <meshPhysicalMaterial color="#1A1D21" roughness={0.35} metalness={0} />
        </mesh>
        <mesh position={[9.5, 6.92, 12.2]} rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[34.6, 6.2]} />
          <meshPhysicalMaterial map={chipTexture} roughness={0.35} metalness={0} />
        </mesh>
        <instancedMesh
          args={[legGeo, legMat, dipLegMatrices.length]}
          position={[9.5, 0, 12.2]}
          castShadow
          ref={(mesh) => {
            if (!mesh) return;
            for (let i = 0; i < dipLegMatrices.length; i++) {
              mesh.setMatrixAt(i, dipLegMatrices[i]);
            }
            mesh.instanceMatrix.needsUpdate = true;
          }}
        />
      </ExplodablePart>

      {/* Stationary 28-pin DIP Socket & base board hardware */}
      <group>
        <mesh position={[9.5, 2.3, 12.2]} castShadow receiveShadow>
          <boxGeometry args={[36.2, 3.0, 9.6]} />
          <meshPhysicalMaterial color="#1F2227" roughness={0.35} metalness={0} />
        </mesh>
        <mesh position={[9.5, 3.82, 12.2]}>
          <boxGeometry args={[33.0, 0.25, 4.6]} />
          <meshPhysicalMaterial color="#111316" roughness={0.85} metalness={0} />
        </mesh>
      </group>

      {/* Female header sockets */}
      <ExplodablePart part={findPart(data.parts, 'header-sockets')} explode={explode}>
        <mesh position={[-1.0, 5.0, -24.1]} castShadow receiveShadow>
          <boxGeometry args={[25.4, 8.5, 2.6]} />
          <meshPhysicalMaterial color="#17191C" roughness={0.35} metalness={0} />
        </mesh>
        <mesh position={[23.0, 5.0, -24.1]} castShadow receiveShadow>
          <boxGeometry args={[20.3, 8.5, 2.6]} />
          <meshPhysicalMaterial color="#17191C" roughness={0.35} metalness={0} />
        </mesh>
        <mesh position={[3.0, 5.0, 24.1]} castShadow receiveShadow>
          <boxGeometry args={[20.3, 8.5, 2.6]} />
          <meshPhysicalMaterial color="#17191C" roughness={0.35} metalness={0} />
        </mesh>
        <mesh position={[22.0, 5.0, 24.1]} castShadow receiveShadow>
          <boxGeometry args={[15.2, 8.5, 2.6]} />
          <meshPhysicalMaterial color="#17191C" roughness={0.35} metalness={0} />
        </mesh>
        <mesh position={[30.5, 3.1, 0]}>
          <boxGeometry args={[5.2, 4.6, 7.6]} />
          <meshPhysicalMaterial color="#1D2024" roughness={0.35} metalness={0} />
        </mesh>
      </ExplodablePart>

      {/* USB-B host connector */}
      <ExplodablePart part={findPart(data.parts, 'usb-b')} explode={explode}>
        <mesh position={[-32.5, 6.2, -10.5]} castShadow receiveShadow>
          <boxGeometry args={[16.2, 10.9, 12.1]} />
          <meshPhysicalMaterial color="#D4DCE5" roughness={0.25} metalness={1} />
        </mesh>
        <mesh position={[-40.65, 6.2, -10.5]}>
          <boxGeometry args={[0.25, 6.6, 7.8]} />
          <meshPhysicalMaterial color="#1A1D21" roughness={0.35} metalness={0} />
        </mesh>
      </ExplodablePart>

      {/* DC Barrel Power Jack */}
      <ExplodablePart part={findPart(data.parts, 'barrel-jack')} explode={explode}>
        <mesh position={[-28.5, 6.1, 18.0]} castShadow receiveShadow>
          <boxGeometry args={[14.4, 10.8, 9.0]} />
          <meshPhysicalMaterial color="#191B1F" roughness={0.35} metalness={0} />
        </mesh>
        <mesh position={[-35.8, 6.1, 18.0]} rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[3.1, 3.1, 0.5, 20]} />
          <meshPhysicalMaterial color="#0A0B0D" roughness={0.8} metalness={0} />
        </mesh>
      </ExplodablePart>

      {/* 5 V Voltage regulator (NCP1117 SOT-223 near barrel jack) */}
      <ExplodablePart part={findPart(data.parts, 'voltage-regulator')} explode={explode}>
        <mesh position={[-17.2, 1.8, 9.0]} castShadow>
          <boxGeometry args={[6.6, 1.8, 3.6]} />
          <meshPhysicalMaterial color="#181A1F" roughness={0.35} metalness={0} />
        </mesh>
        <mesh position={[-17.2, 1.2, 11.4]}>
          <boxGeometry args={[3.2, 0.48, 1.6]} />
          <meshPhysicalMaterial color="#D4DCE5" roughness={0.25} metalness={1} />
        </mesh>
        <mesh position={[-19.2, 1.2, 6.8]}>
          <boxGeometry args={[0.85, 0.48, 1.2]} />
          <meshPhysicalMaterial color="#D4DCE5" roughness={0.25} metalness={1} />
        </mesh>
        <mesh position={[-15.2, 1.2, 6.8]}>
          <boxGeometry args={[0.85, 0.48, 1.2]} />
          <meshPhysicalMaterial color="#D4DCE5" roughness={0.25} metalness={1} />
        </mesh>
      </ExplodablePart>

      {/* 16 MHz crystal */}
      <ExplodablePart part={findPart(data.parts, 'crystal-16mhz')} explode={explode}>
        <mesh position={[-7.5, 2.5, 1.8]} castShadow>
          <boxGeometry args={[10.5, 3.4, 4.4]} />
          <meshPhysicalMaterial color="#D4DCE5" roughness={0.25} metalness={1} />
        </mesh>
      </ExplodablePart>

      {/* Reset button */}
      <ExplodablePart part={findPart(data.parts, 'reset-button')} explode={explode}>
        <group position={[-29.2, 2.2, -21.8]}>
          <mesh castShadow>
            <boxGeometry args={[6.2, 2.6, 6.2]} />
            <meshPhysicalMaterial color="#D4DCE5" roughness={0.25} metalness={1} />
          </mesh>
          <mesh position={[0, 1.75, 0]}>
            <cylinderGeometry args={[1.65, 1.65, 1.2, 20]} />
            <meshPhysicalMaterial color="#E11D48" roughness={0.35} metalness={0} />
          </mesh>
        </group>
      </ExplodablePart>

      {/* USB-to-serial bridge chip (ATmega16U2) */}
      <ExplodablePart part={findPart(data.parts, 'usb-serial-chip')} explode={explode}>
        <mesh position={[-16.0, 1.45, -10.5]} castShadow>
          <boxGeometry args={[5.5, 1.2, 5.5]} />
          <meshPhysicalMaterial color="#1B1E23" roughness={0.35} metalness={0} />
        </mesh>
        <mesh position={[-16.0, 1.0, -10.5]}>
          <boxGeometry args={[6.5, 0.28, 6.5]} />
          <meshPhysicalMaterial color="#D4DCE5" roughness={0.25} metalness={1} />
        </mesh>
      </ExplodablePart>

      {/* Status LEDs (ON, TX, RX, L) */}
      <ExplodablePart part={findPart(data.parts, 'status-leds')} explode={explode}>
        {[
          { x: 2.0, z: -13.5, color: '#F59E0B' },
          { x: 2.0, z: -9.8, color: '#F59E0B' },
          { x: 2.0, z: -6.1, color: '#F59E0B' },
          { x: 22.0, z: -6.1, color: '#22C55E' },
        ].map((led, idx) => (
          <mesh key={idx} position={[led.x, 1.28, led.z]}>
            <boxGeometry args={[2.0, 0.85, 1.25]} />
            <meshPhysicalMaterial
              color={led.color}
              emissive={led.color}
              emissiveIntensity={1.1}
              roughness={0.25}
              metalness={0}
              userData={{ baseEmissiveIntensity: 1.1 }}
            />
          </mesh>
        ))}
      </ExplodablePart>

      {/* Stationary Arduino Teal Matte PCB & decoupling capacitors (68.6 × 1.6 × 53.4 mm) */}
      <group>
        <mesh castShadow receiveShadow>
          <boxGeometry args={[68.6, 1.6, 53.4]} />
          <meshPhysicalMaterial color="#0D5C62" roughness={0.82} metalness={0} />
        </mesh>
        <mesh position={[0, 0.82, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
          <planeGeometry args={[68.4, 53.2]} />
          <meshPhysicalMaterial map={pcbTexture} roughness={0.82} metalness={0} />
        </mesh>
        {([-11.0, -3.5] as const).map((xPos, i) => (
          <mesh key={i} position={[xPos, 4.0, 17.5]} castShadow>
            <cylinderGeometry args={[3.15, 3.15, 6.2, 24]} />
            <meshPhysicalMaterial color="#D4DCE5" roughness={0.25} metalness={1} />
          </mesh>
        ))}
      </group>
    </group>
  );
}
