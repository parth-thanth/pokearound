import { useMemo, useRef } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { ComponentDefinition, ComponentId } from '../../data/types';
import { useLabStore } from '../../store/useLabStore';
import { ComponentModel } from '../models/ModelRegistry';
import { detectSoftwareGl, usePrefersReducedMotion } from '../hooks/isSoftwareGl';

function RotatingPreviewModel({ componentId }: { componentId: ComponentId }) {
  const ref = useRef<THREE.Group | null>(null);
  const reducedMotion = usePrefersReducedMotion();
  useFrame((_, delta) => {
    if (!ref.current || reducedMotion) return;
    ref.current.rotation.y += Math.min(delta, 0.05) * 0.55;
  });

  return (
    <group ref={ref} rotation={[0.1, -0.35, 0]}>
      <ComponentModel componentId={componentId} explode={0.18} />
    </group>
  );
}

/**
 * Clean architectural technical vector silhouette for idle component cards.
 * Keeps WebGL context count minimal (<= 2) while mounting a live rotating 3D
 * preview on hover.
 */
function BlueprintSilhouette({ id }: { id: ComponentId }) {
  const stroke = 'currentColor';
  switch (id) {
    case 'carbon-film-resistor':
      return (
        <svg viewBox="0 0 180 110" className="w-4/5 h-4/5" fill="none" aria-hidden="true">
          <line x1="16" y1="55" x2="164" y2="55" stroke={stroke} strokeWidth="2.5" strokeOpacity="0.45" />
          <rect x="46" y="34" width="88" height="42" rx="18" fill={stroke} fillOpacity="0.06" stroke={stroke} strokeWidth="1.5" strokeOpacity="0.85" />
          <rect x="62" y="35" width="7" height="40" fill="#EA580C" fillOpacity="0.88" />
          <rect x="77" y="35" width="7" height="40" fill="#EA580C" fillOpacity="0.88" />
          <rect x="92" y="35" width="7" height="40" fill="#78350F" fillOpacity="0.88" />
          <rect x="114" y="35" width="7" height="40" fill="#D4AF37" fillOpacity="0.88" />
        </svg>
      );
    case 'electrolytic-capacitor':
      return (
        <svg viewBox="0 0 180 120" className="w-4/5 h-4/5" fill="none" aria-hidden="true">
          <line x1="78" y1="78" x2="78" y2="112" stroke={stroke} strokeWidth="2.5" strokeOpacity="0.5" />
          <line x1="102" y1="78" x2="102" y2="104" stroke={stroke} strokeWidth="2.5" strokeOpacity="0.5" />
          <rect x="62" y="18" width="56" height="62" rx="8" fill={stroke} fillOpacity="0.06" stroke={stroke} strokeWidth="1.5" strokeOpacity="0.85" />
          <rect x="100" y="19" width="12" height="60" fill={stroke} fillOpacity="0.16" />
          <ellipse cx="90" cy="20" rx="26" ry="7" fill={stroke} fillOpacity="0.08" stroke={stroke} strokeWidth="1.2" strokeOpacity="0.7" />
          <path d="M80 20 L100 20 M90 14 L90 26" stroke={stroke} strokeWidth="1.2" strokeOpacity="0.45" />
        </svg>
      );
    case 'led-5mm':
      return (
        <svg viewBox="0 0 180 120" className="w-4/5 h-4/5" fill="none" aria-hidden="true">
          <line x1="76" y1="74" x2="76" y2="104" stroke={stroke} strokeWidth="2.5" strokeOpacity="0.5" />
          <line x1="104" y1="74" x2="104" y2="114" stroke={stroke} strokeWidth="2.5" strokeOpacity="0.5" />
          <path d="M62 72 L62 42 A28 28 0 0 1 118 42 L118 72 Z" fill="#E11D48" fillOpacity="0.14" stroke={stroke} strokeWidth="1.5" strokeOpacity="0.85" />
          <rect x="56" y="68" width="68" height="8" rx="2" fill={stroke} fillOpacity="0.12" stroke={stroke} strokeWidth="1.2" strokeOpacity="0.7" />
          <path d="M74 68 L74 49 L85 45 L85 68 M104 68 L104 48 L96 48 L96 68" stroke={stroke} strokeWidth="1.3" strokeOpacity="0.6" />
          <circle cx="84" cy="43" r="3" fill="#FF3B5C" />
        </svg>
      );
    case 'diode-1n4007':
      return (
        <svg viewBox="0 0 180 110" className="w-4/5 h-4/5" fill="none" aria-hidden="true">
          <line x1="16" y1="55" x2="164" y2="55" stroke={stroke} strokeWidth="2.8" strokeOpacity="0.45" />
          <rect x="48" y="34" width="84" height="42" rx="6" fill={stroke} fillOpacity="0.1" stroke={stroke} strokeWidth="1.5" strokeOpacity="0.9" />
          <rect x="108" y="35" width="12" height="40" fill={stroke} fillOpacity="0.42" />
          <path d="M72 47 L92 55 L72 63 Z M94 47 L94 63" stroke={stroke} strokeWidth="1.4" strokeOpacity="0.55" />
        </svg>
      );
    case 'transistor-bc547':
      return (
        <svg viewBox="0 0 180 120" className="w-4/5 h-4/5" fill="none" aria-hidden="true">
          <line x1="72" y1="68" x2="72" y2="108" stroke={stroke} strokeWidth="2.4" strokeOpacity="0.5" />
          <line x1="90" y1="68" x2="90" y2="108" stroke={stroke} strokeWidth="2.4" strokeOpacity="0.5" />
          <line x1="108" y1="68" x2="108" y2="108" stroke={stroke} strokeWidth="2.4" strokeOpacity="0.5" />
          <path d="M62 24 L118 24 L118 68 L62 68 Z" fill={stroke} fillOpacity="0.1" stroke={stroke} strokeWidth="1.5" strokeOpacity="0.9" />
          <path d="M62 24 Q90 12 118 24" stroke={stroke} strokeWidth="1.4" strokeOpacity="0.65" />
          <text x="90" y="49" textAnchor="middle" fill={stroke} fillOpacity="0.7" fontSize="11" fontFamily="JetBrains Mono, monospace">BC547</text>
        </svg>
      );
    case 'esp32-devkit':
      return (
        <svg viewBox="0 0 180 110" className="w-4/5 h-4/5" fill="none" aria-hidden="true">
          <rect x="24" y="28" width="132" height="54" rx="4" fill={stroke} fillOpacity="0.06" stroke={stroke} strokeWidth="1.5" strokeOpacity="0.85" />
          <rect x="48" y="34" width="44" height="42" rx="2" fill={stroke} fillOpacity="0.14" stroke={stroke} strokeWidth="1.3" strokeOpacity="0.8" />
          <path d="M32 42 H42 V50 H32 V58 H42 V66 H32" stroke="#D4A64A" strokeWidth="1.5" />
          <rect x="142" y="44" width="18" height="22" rx="2" stroke={stroke} strokeWidth="1.3" strokeOpacity="0.7" />
          {Array.from({ length: 12 }).map((_, i) => (
            <g key={i}>
              <circle cx={38 + i * 9.2} cy="32" r="1.4" fill="#D4AF37" />
              <circle cx={38 + i * 9.2} cy="78" r="1.4" fill="#D4AF37" />
            </g>
          ))}
        </svg>
      );
    case 'arduino-uno-r3':
      return (
        <svg viewBox="0 0 180 120" className="w-4/5 h-4/5" fill="none" aria-hidden="true">
          <rect x="26" y="20" width="128" height="80" rx="5" fill="#0F6B72" fillOpacity="0.22" stroke={stroke} strokeWidth="1.5" strokeOpacity="0.85" />
          <rect x="16" y="34" width="26" height="24" rx="2" fill={stroke} fillOpacity="0.14" stroke={stroke} strokeWidth="1.3" />
          <rect x="18" y="70" width="24" height="18" rx="2" fill={stroke} fillOpacity="0.2" stroke={stroke} strokeWidth="1.3" />
          <rect x="70" y="62" width="58" height="16" rx="2" fill={stroke} fillOpacity="0.18" stroke={stroke} strokeWidth="1.3" />
          <line x1="56" y1="26" x2="142" y2="26" stroke={stroke} strokeWidth="4" strokeDasharray="3 3" strokeOpacity="0.7" />
          <line x1="64" y1="94" x2="142" y2="94" stroke={stroke} strokeWidth="4" strokeDasharray="3 3" strokeOpacity="0.7" />
        </svg>
      );
    case 'half-size-breadboard':
    default:
      return (
        <svg viewBox="0 0 180 110" className="w-4/5 h-4/5" fill="none" aria-hidden="true">
          <rect x="18" y="22" width="144" height="66" rx="4" fill={stroke} fillOpacity="0.06" stroke={stroke} strokeWidth="1.5" strokeOpacity="0.85" />
          <line x1="26" y1="28" x2="154" y2="28" stroke="#D12C2C" strokeWidth="1.6" />
          <line x1="26" y1="82" x2="154" y2="82" stroke="#1F5FC4" strokeWidth="1.6" />
          <rect x="20" y="52" width="140" height="6" fill={stroke} fillOpacity="0.08" />
          {Array.from({ length: 14 }).map((_, i) => (
            <g key={i}>
              <rect x={28 + i * 9.2} y="36" width="2.5" height="2.5" fill={stroke} fillOpacity="0.45" />
              <rect x={28 + i * 9.2} y="43" width="2.5" height="2.5" fill={stroke} fillOpacity="0.45" />
              <rect x={28 + i * 9.2} y="64" width="2.5" height="2.5" fill={stroke} fillOpacity="0.45" />
              <rect x={28 + i * 9.2} y="71" width="2.5" height="2.5" fill={stroke} fillOpacity="0.45" />
            </g>
          ))}
        </svg>
      );
  }
}

export function CardPreview({
  component,
  active,
}: {
  component: ComponentDefinition;
  active: boolean;
}) {
  const theme = useLabStore((s) => s.theme);
  const isDark = theme === 'dark';
  const isSoftwareGl = useMemo(() => detectSoftwareGl(), []);

  // Keep WebGL context count low on software GL; live-mount 3D canvas strictly on hover
  const showLive3d = active && !isSoftwareGl;

  return (
    <div className="relative w-full h-full flex items-center justify-center overflow-hidden">
      <div
        className={`w-full h-full flex items-center justify-center transition-opacity duration-300 ${
          showLive3d ? 'opacity-0 pointer-events-none' : 'opacity-100'
        } ${isDark ? 'text-[#F5F5F3]' : 'text-[#111111]'}`}
      >
        <BlueprintSilhouette id={component.id} />
      </div>

      {showLive3d && (
        <div className="absolute inset-0">
          <Canvas
            dpr={1}
            camera={{
              position: [
                component.camera.position[0] * 1.15,
                component.camera.position[1] * 1.12,
                component.camera.position[2] * 1.15,
              ],
              fov: 34,
              near: 0.2,
              far: 1000,
            }}
            gl={{ antialias: true, alpha: true }}
            style={{ background: 'transparent' }}
          >
            <hemisphereLight args={['#FFFFFF', '#D8D8D2', isDark ? 1.1 : 1.3]} />
            <directionalLight position={[40, 60, 50]} intensity={2.2} />
            <directionalLight position={[-40, 20, -30]} intensity={1.1} />
            <RotatingPreviewModel componentId={component.id} />
          </Canvas>
        </div>
      )}
    </div>
  );
}
