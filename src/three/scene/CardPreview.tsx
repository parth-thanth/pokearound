import { memo, useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { ArrowDownRight } from 'lucide-react';
import * as THREE from 'three';
import { ComponentDefinition, ComponentId } from '../../data/types';
import { useLabStore } from '../../store/useLabStore';
import { ComponentModel } from '../models/ModelRegistry';
import { detectSoftwareGl, usePrefersReducedMotion } from '../hooks/isSoftwareGl';

export interface PreviewHoverTarget {
  component: ComponentDefinition;
  tileEl: HTMLElement;
  pointerRef: React.MutableRefObject<{ x: number; y: number }>;
}

const PREVIEW_HEADER_HEIGHT_PX = 72;
const HOVER_SWAP_DEBOUNCE_MS = 45;

function RotatingPreviewModel({
  component,
  pointerRef,
  onReady,
}: {
  component: ComponentDefinition;
  pointerRef: React.MutableRefObject<{ x: number; y: number }>;
  onReady: (id: ComponentId) => void;
}) {
  const { camera, invalidate } = useThree();
  const ref = useRef<THREE.Group | null>(null);
  const spinYRef = useRef(-0.35);
  const tiltXRef = useRef(0.1);
  const tiltOffsetYRef = useRef(0);
  const readyStateRef = useRef<{ id: ComponentId; reported: boolean }>({
    id: component.id,
    reported: false,
  });
  const reducedMotion = usePrefersReducedMotion();

  // Snap camera and rotation before the first frame of the newly hovered component renders
  useLayoutEffect(() => {
    const [cx, cy, cz] = component.camera.position;
    camera.position.set(cx * 1.15, cy * 1.12, cz * 1.15);
    camera.lookAt(0, 0, 0);
    camera.updateProjectionMatrix();

    spinYRef.current = -0.35;
    tiltXRef.current = 0.1;
    tiltOffsetYRef.current = 0;

    if (ref.current) {
      ref.current.rotation.set(0.1, -0.35, 0);
    }

    readyStateRef.current = { id: component.id, reported: false };
    invalidate();
  }, [component.id, component.camera.position, camera, invalidate]);

  useFrame((_, delta) => {
    const rs = readyStateRef.current;
    if (rs.id === component.id && !rs.reported) {
      rs.reported = true;
      onReady(component.id);
    }

    if (!ref.current || reducedMotion) return;
    const dt = Math.min(delta, 0.05);
    spinYRef.current += dt * 0.45;
    const px = pointerRef.current.x;
    const py = pointerRef.current.y;
    tiltOffsetYRef.current = THREE.MathUtils.damp(tiltOffsetYRef.current, px * 0.34, 8, dt);
    tiltXRef.current = THREE.MathUtils.damp(tiltXRef.current, 0.1 + py * 0.18, 8, dt);
    ref.current.rotation.y = spinYRef.current + tiltOffsetYRef.current;
    ref.current.rotation.x = tiltXRef.current;
  });

  return (
    <group ref={ref} rotation={[0.1, -0.35, 0]}>
      <ComponentModel componentId={component.id} explode={0.18} />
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
    case 'aa-alkaline-battery':
      return (
        <svg viewBox="0 0 180 120" className="w-4/5 h-4/5" fill="none" aria-hidden="true">
          <rect x="78" y="12" width="24" height="8" rx="2" fill={stroke} fillOpacity="0.22" stroke={stroke} strokeWidth="1.4" />
          <rect x="66" y="20" width="48" height="86" rx="4" fill={stroke} fillOpacity="0.06" stroke={stroke} strokeWidth="1.5" strokeOpacity="0.85" />
          <rect x="66" y="20" width="48" height="24" fill="#C98A52" fillOpacity="0.45" />
          <line x1="66" y1="44" x2="114" y2="44" stroke={stroke} strokeWidth="1.2" strokeOpacity="0.6" />
          <text x="90" y="36" textAnchor="middle" fill={stroke} fillOpacity="0.8" fontSize="11" fontFamily="JetBrains Mono, monospace">+</text>
          <text x="90" y="72" textAnchor="middle" fill={stroke} fillOpacity="0.75" fontSize="13" fontFamily="Manrope, sans-serif" fontWeight="700">AA</text>
          <text x="90" y="88" textAnchor="middle" fill={stroke} fillOpacity="0.55" fontSize="9" fontFamily="JetBrains Mono, monospace">1.5 V</text>
        </svg>
      );
    case 'battery-9v':
      return (
        <svg viewBox="0 0 180 120" className="w-4/5 h-4/5" fill="none" aria-hidden="true">
          <rect x="72" y="14" width="12" height="9" rx="2" fill={stroke} fillOpacity="0.22" stroke={stroke} strokeWidth="1.3" />
          <polygon points="104,13 112,18 112,24 104,26 96,24 96,18" fill={stroke} fillOpacity="0.16" stroke={stroke} strokeWidth="1.3" />
          <rect x="60" y="24" width="60" height="84" rx="5" fill={stroke} fillOpacity="0.06" stroke={stroke} strokeWidth="1.5" strokeOpacity="0.85" />
          <rect x="60" y="24" width="60" height="22" fill="#C98A52" fillOpacity="0.42" />
          <text x="90" y="74" textAnchor="middle" fill={stroke} fillOpacity="0.8" fontSize="18" fontFamily="Manrope, sans-serif" fontWeight="700">9V</text>
          <text x="90" y="90" textAnchor="middle" fill={stroke} fillOpacity="0.55" fontSize="8.5" fontFamily="JetBrains Mono, monospace">6LR61</text>
        </svg>
      );
    case 'cr2032-coin-cell':
      return (
        <svg viewBox="0 0 180 120" className="w-4/5 h-4/5" fill="none" aria-hidden="true">
          <ellipse cx="90" cy="66" rx="46" ry="30" fill={stroke} fillOpacity="0.06" stroke={stroke} strokeWidth="1.3" strokeOpacity="0.45" />
          <ellipse cx="90" cy="56" rx="46" ry="30" fill={stroke} fillOpacity="0.12" stroke={stroke} strokeWidth="1.5" strokeOpacity="0.9" />
          <ellipse cx="90" cy="56" rx="38" ry="24" stroke={stroke} strokeWidth="1" strokeOpacity="0.3" />
          <text x="90" y="45" textAnchor="middle" fill={stroke} fillOpacity="0.7" fontSize="11" fontFamily="Manrope, sans-serif" fontWeight="700">+</text>
          <text x="90" y="61" textAnchor="middle" fill={stroke} fillOpacity="0.75" fontSize="11" fontFamily="JetBrains Mono, monospace" fontWeight="700">CR2032</text>
          <text x="90" y="73" textAnchor="middle" fill={stroke} fillOpacity="0.5" fontSize="8" fontFamily="JetBrains Mono, monospace">3V</text>
        </svg>
      );
    case 'regulator-7805':
      return (
        <svg viewBox="0 0 180 120" className="w-4/5 h-4/5" fill="none" aria-hidden="true">
          <line x1="72" y1="68" x2="72" y2="108" stroke={stroke} strokeWidth="3" strokeOpacity="0.55" />
          <line x1="90" y1="68" x2="90" y2="108" stroke={stroke} strokeWidth="3" strokeOpacity="0.55" />
          <line x1="108" y1="68" x2="108" y2="108" stroke={stroke} strokeWidth="3" strokeOpacity="0.55" />
          <rect x="64" y="16" width="52" height="22" rx="2" fill={stroke} fillOpacity="0.14" stroke={stroke} strokeWidth="1.3" strokeOpacity="0.8" />
          <circle cx="90" cy="25" r="5" fill="#F5F5F3" fillOpacity="0.8" stroke={stroke} strokeWidth="1.2" />
          <rect x="64" y="34" width="52" height="36" rx="2" fill={stroke} fillOpacity="0.16" stroke={stroke} strokeWidth="1.5" strokeOpacity="0.9" />
          <text x="90" y="55" textAnchor="middle" fill={stroke} fillOpacity="0.75" fontSize="11" fontFamily="JetBrains Mono, monospace" fontWeight="700">7805</text>
        </svg>
      );
    case 'ldr-photoresistor':
      return (
        <svg viewBox="0 0 180 120" className="w-4/5 h-4/5" fill="none" aria-hidden="true">
          <line x1="76" y1="74" x2="76" y2="108" stroke={stroke} strokeWidth="2.5" strokeOpacity="0.5" />
          <line x1="104" y1="74" x2="104" y2="108" stroke={stroke} strokeWidth="2.5" strokeOpacity="0.5" />
          <circle cx="90" cy="48" r="28" fill="#E6DFCE" fillOpacity="0.24" stroke={stroke} strokeWidth="1.5" strokeOpacity="0.88" />
          <path d="M72 34 H108 V42 H72 V50 H108 V58 H72 V64 H104" stroke="#C95A2B" strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      );
    case 'ir-photodiode':
      return (
        <svg viewBox="0 0 180 120" className="w-4/5 h-4/5" fill="none" aria-hidden="true">
          <line x1="76" y1="74" x2="76" y2="104" stroke={stroke} strokeWidth="2.5" strokeOpacity="0.5" />
          <line x1="104" y1="74" x2="104" y2="114" stroke={stroke} strokeWidth="2.5" strokeOpacity="0.5" />
          <path d="M62 72 L62 42 A28 28 0 0 1 118 42 L118 72 Z" fill="#38BDF8" fillOpacity="0.1" stroke={stroke} strokeWidth="1.5" strokeOpacity="0.85" />
          <rect x="56" y="68" width="68" height="8" rx="2" fill={stroke} fillOpacity="0.1" stroke={stroke} strokeWidth="1.2" strokeOpacity="0.7" />
          <path d="M74 68 L74 49 L85 45 L85 68 M104 68 L104 48 L96 48 L96 68" stroke={stroke} strokeWidth="1.3" strokeOpacity="0.6" />
          <circle cx="84" cy="43" r="3" fill="#38BDF8" />
        </svg>
      );
    case 'bh1750-light-sensor':
      return (
        <svg viewBox="0 0 180 120" className="w-4/5 h-4/5" fill="none" aria-hidden="true">
          <rect x="38" y="24" width="104" height="72" rx="4" fill="#15477A" fillOpacity="0.24" stroke={stroke} strokeWidth="1.5" strokeOpacity="0.88" />
          <circle cx="90" cy="52" r="14" fill="#0EA5E9" fillOpacity="0.2" stroke={stroke} strokeWidth="1.3" />
          <rect x="82" y="45" width="16" height="14" rx="1" fill={stroke} fillOpacity="0.25" />
          {Array.from({ length: 5 }).map((_, i) => (
            <circle key={i} cx={62 + i * 14} cy="84" r="3" fill="#D4AF37" fillOpacity="0.85" />
          ))}
        </svg>
      );
    case 'hc-sr04-ultrasonic':
      return (
        <svg viewBox="0 0 180 120" className="w-4/5 h-4/5" fill="none" aria-hidden="true">
          <rect x="24" y="28" width="132" height="60" rx="4" fill="#164E8A" fillOpacity="0.24" stroke={stroke} strokeWidth="1.5" strokeOpacity="0.88" />
          <circle cx="58" cy="58" r="21" fill={stroke} fillOpacity="0.12" stroke={stroke} strokeWidth="1.6" />
          <circle cx="58" cy="58" r="15" stroke={stroke} strokeWidth="1" strokeDasharray="3 3" strokeOpacity="0.55" />
          <circle cx="122" cy="58" r="21" fill={stroke} fillOpacity="0.12" stroke={stroke} strokeWidth="1.6" />
          <circle cx="122" cy="58" r="15" stroke={stroke} strokeWidth="1" strokeDasharray="3 3" strokeOpacity="0.55" />
          {Array.from({ length: 4 }).map((_, i) => (
            <line key={i} x1={78 + i * 8} y1="88" x2={78 + i * 8} y2="108" stroke="#D9B15E" strokeWidth="2.4" />
          ))}
        </svg>
      );
    case 'vl53l0x-tof-sensor':
      return (
        <svg viewBox="0 0 180 120" className="w-4/5 h-4/5" fill="none" aria-hidden="true">
          <rect x="24" y="36" width="132" height="48" rx="4" fill="#4C2A6E" fillOpacity="0.26" stroke={stroke} strokeWidth="1.5" strokeOpacity="0.88" />
          <rect x="74" y="47" width="32" height="18" rx="2" fill={stroke} fillOpacity="0.24" stroke={stroke} strokeWidth="1.2" />
          <circle cx="83" cy="56" r="4" fill="#E11D48" fillOpacity="0.85" />
          <circle cx="97" cy="56" r="4" fill="#0284C7" fillOpacity="0.85" />
          {Array.from({ length: 6 }).map((_, i) => (
            <circle key={i} cx={55 + i * 14} cy="75" r="2.6" fill="#D4AF37" fillOpacity="0.85" />
          ))}
        </svg>
      );
    case 'sg90-micro-servo':
      return (
        <svg viewBox="0 0 180 120" className="w-4/5 h-4/5" fill="none" aria-hidden="true">
          <rect x="58" y="40" width="64" height="58" rx="3" fill="#2563EB" fillOpacity="0.24" stroke={stroke} strokeWidth="1.5" strokeOpacity="0.88" />
          <rect x="44" y="54" width="92" height="9" rx="2" fill="#2563EB" fillOpacity="0.3" stroke={stroke} strokeWidth="1.2" />
          <rect x="92" y="28" width="24" height="12" rx="2" fill="#2563EB" fillOpacity="0.28" stroke={stroke} strokeWidth="1.2" />
          <rect x="98" y="20" width="44" height="8" rx="4" fill="#F3F4F6" fillOpacity="0.85" stroke={stroke} strokeWidth="1.2" />
          <line x1="58" y1="88" x2="28" y2="96" stroke="#F97316" strokeWidth="2.4" />
        </svg>
      );
    case 'mg996r-servo':
      return (
        <svg viewBox="0 0 180 120" className="w-4/5 h-4/5" fill="none" aria-hidden="true">
          <rect x="46" y="38" width="88" height="62" rx="3" fill={stroke} fillOpacity="0.16" stroke={stroke} strokeWidth="1.5" strokeOpacity="0.9" />
          <rect x="30" y="50" width="120" height="10" rx="2" fill={stroke} fillOpacity="0.2" stroke={stroke} strokeWidth="1.2" />
          <rect x="98" y="26" width="18" height="12" fill="#D4AF37" fillOpacity="0.7" stroke={stroke} strokeWidth="1.2" />
          <rect x="74" y="18" width="66" height="8" rx="4" fill={stroke} fillOpacity="0.28" stroke={stroke} strokeWidth="1.2" />
          <text x="90" y="79" textAnchor="middle" fill={stroke} fillOpacity="0.75" fontSize="11" fontFamily="JetBrains Mono, monospace" fontWeight="700">MG996R</text>
        </svg>
      );
    case 'dc-hobby-motor-130':
      return (
        <svg viewBox="0 0 180 120" className="w-4/5 h-4/5" fill="none" aria-hidden="true">
          <rect x="46" y="34" width="76" height="52" rx="6" fill={stroke} fillOpacity="0.12" stroke={stroke} strokeWidth="1.5" strokeOpacity="0.88" />
          <rect x="30" y="36" width="16" height="48" rx="3" fill={stroke} fillOpacity="0.24" stroke={stroke} strokeWidth="1.4" />
          <rect x="122" y="48" width="10" height="24" rx="2" fill={stroke} fillOpacity="0.18" stroke={stroke} strokeWidth="1.2" />
          <line x1="132" y1="60" x2="162" y2="60" stroke={stroke} strokeWidth="4" strokeLinecap="round" strokeOpacity="0.8" />
          <line x1="20" y1="46" x2="30" y2="46" stroke="#D9B15E" strokeWidth="3" />
          <line x1="20" y1="74" x2="30" y2="74" stroke="#D9B15E" strokeWidth="3" />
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

export const CardPreview = memo(function CardPreview({
  component,
  is3dReady = false,
}: {
  component: ComponentDefinition;
  is3dReady?: boolean;
}) {
  const theme = useLabStore((s) => s.theme);
  const isDark = theme === 'dark';
  const reducedMotion = usePrefersReducedMotion();

  return (
    <div className="relative w-full h-full flex items-center justify-center overflow-hidden">
      <div
        data-preview-tilt="true"
        className={`w-full h-full flex items-center justify-center ${
          reducedMotion
            ? 'transition-opacity duration-150'
            : 'transition-[opacity,transform] duration-200 ease-[cubic-bezier(0.22,1,0.36,1)]'
        } ${
          is3dReady ? 'opacity-0 pointer-events-none' : 'opacity-100'
        } ${isDark ? 'text-[#F5F5F3]' : 'text-[#111111]'}`}
      >
        <BlueprintSilhouette id={component.id} />
      </div>
    </div>
  );
});

/**
 * Single pre-warmed shared WebGL preview Canvas for all component cards.
 * - Mounts once after the hero paints (never recreated on hover)
 * - Debounces rapid sweeps across cards (45 ms) so throwaway models never stall the main thread
 * - Runs at dpr={1} for consistent 60 fps and low GPU fill rate
 * - Keeps the card blueprint visible until the first WebGL frame finishes rendering
 * - Pauses the render loop (frameloop="demand") when idle
 */
export function SharedCardPreviewHost({
  target,
  ready,
  onReady,
}: {
  target: PreviewHoverTarget | null;
  ready: boolean;
  onReady: (id: ComponentId) => void;
}) {
  const theme = useLabStore((s) => s.theme);
  const isDark = theme === 'dark';
  const isSoftwareGl = useMemo(() => detectSoftwareGl(), []);
  const reducedMotion = usePrefersReducedMotion();

  const overlayRef = useRef<HTMLDivElement | null>(null);
  const lastSizeRef = useRef<{ w: number; h: number }>({ w: 280, h: 210 });
  const activeIdRef = useRef<ComponentId | null>(null);
  const [canvasMounted, setCanvasMounted] = useState(false);
  const [settledTarget, setSettledTarget] = useState<PreviewHoverTarget | null>(null);

  activeIdRef.current = target?.component.id ?? null;

  // Debounce rapid mouse sweeps across cards so we don't compile models you only brush past
  useEffect(() => {
    if (!target) {
      setSettledTarget(null);
      return;
    }
    const timer = window.setTimeout(() => {
      setSettledTarget(target);
    }, HOVER_SWAP_DEBOUNCE_MS);
    return () => window.clearTimeout(timer);
  }, [target]);

  // Pre-warm the single shared WebGL context once idle so first hover is fast
  useEffect(() => {
    if (isSoftwareGl) return;
    let cancelled = false;
    const mount = () => {
      if (!cancelled) setCanvasMounted(true);
    };

    const ric = (window as Window & {
      requestIdleCallback?: (cb: () => void, opts?: { timeout: number }) => number;
      cancelIdleCallback?: (id: number) => void;
    }).requestIdleCallback;

    if (ric) {
      const id = ric(mount, { timeout: 900 });
      return () => {
        cancelled = true;
        (window as Window & { cancelIdleCallback?: (id: number) => void }).cancelIdleCallback?.(id);
      };
    }
    const timer = window.setTimeout(mount, 400);
    return () => {
      cancelled = true;
      window.clearTimeout(timer);
    };
  }, [isSoftwareGl]);

  // Mount immediately if user hovers before the idle timer fires
  useEffect(() => {
    if (target && !isSoftwareGl && !canvasMounted) {
      setCanvasMounted(true);
    }
  }, [target, isSoftwareGl, canvasMounted]);

  const syncRect = useCallback(() => {
    const el = overlayRef.current;
    const tile = target?.tileEl;
    if (!el || !tile) return;
    const rect = tile.getBoundingClientRect();
    const w = Math.round(rect.width);
    const h = Math.round(rect.height);
    if (w !== lastSizeRef.current.w || h !== lastSizeRef.current.h) {
      lastSizeRef.current.w = w;
      lastSizeRef.current.h = h;
      el.style.width = `${w}px`;
      el.style.height = `${h}px`;
    }
    const clipTop = Math.max(0, PREVIEW_HEADER_HEIGHT_PX - rect.top);
    el.style.transform = `translate3d(${rect.left}px, ${rect.top}px, 0)`;
    el.style.clipPath = clipTop > 0 ? `inset(${clipTop}px 0px 0px 0px)` : 'none';
  }, [target]);

  // Position overlay once on hover start and once when ready (zero per-frame layout polling)
  useLayoutEffect(() => {
    if (!target) return;
    syncRect();

    let rafId: number | null = null;
    const scheduleSync = () => {
      if (rafId !== null) return;
      rafId = window.requestAnimationFrame(() => {
        rafId = null;
        syncRect();
      });
    };

    const settledTimer = window.setTimeout(syncRect, 210);
    window.addEventListener('scroll', scheduleSync, { passive: true });
    window.addEventListener('resize', scheduleSync, { passive: true });
    return () => {
      window.clearTimeout(settledTimer);
      window.removeEventListener('scroll', scheduleSync);
      window.removeEventListener('resize', scheduleSync);
      if (rafId !== null) window.cancelAnimationFrame(rafId);
    };
  }, [target, ready, syncRect]);

  const handleModelReady = useCallback(
    (id: ComponentId) => {
      window.requestAnimationFrame(() => {
        if (activeIdRef.current === id) {
          onReady(id);
        }
      });
    },
    [onReady]
  );

  if (isSoftwareGl || !canvasMounted) return null;

  const isVisible = target !== null && settledTarget?.component.id === target.component.id && ready;

  return (
    <div
      ref={overlayRef}
      aria-hidden="true"
      data-testid="shared-card-preview"
      className={`fixed top-0 left-0 z-20 pointer-events-none overflow-hidden ${
        isVisible
          ? reducedMotion
            ? 'opacity-100 visible transition-opacity duration-150'
            : 'opacity-100 visible transition-opacity duration-180 ease-[cubic-bezier(0.22,1,0.36,1)]'
          : target !== null
            ? 'opacity-0 visible transition-none'
            : 'opacity-0 invisible transition-none'
      }`}
      style={{
        width: 280,
        height: 210,
        transform: 'translate3d(-9999px, -9999px, 0)',
      }}
    >
      <div className="w-full h-full pointer-events-none [&>div]:!pointer-events-none">
        <Canvas
          dpr={1}
          frameloop={settledTarget ? 'always' : 'demand'}
          camera={{ fov: 34, near: 0.2, far: 1000, position: [20, 14, 24] }}
          gl={{
            antialias: true,
            alpha: true,
            powerPreference: 'high-performance',
          }}
          onCreated={({ gl }) => {
            gl.setClearColor(0x000000, 0);
            gl.domElement.style.pointerEvents = 'none';
          }}
          style={{ background: 'transparent', pointerEvents: 'none' }}
        >
          <hemisphereLight args={['#FFFFFF', '#D8D8D2', isDark ? 1.15 : 1.35]} />
          <directionalLight position={[40, 60, 50]} intensity={2.2} />
          <directionalLight position={[-40, 20, -30]} intensity={1.1} />
          {settledTarget && (
            <RotatingPreviewModel
              key={settledTarget.component.id}
              component={settledTarget.component}
              pointerRef={settledTarget.pointerRef}
              onReady={handleModelReady}
            />
          )}
        </Canvas>
      </div>
      <div
        className={`absolute bottom-3 right-3 text-[#22D3EE] transition-opacity duration-150 ${
          isVisible ? 'opacity-100' : 'opacity-0'
        }`}
      >
        <ArrowDownRight size={18} />
      </div>
    </div>
  );
}
