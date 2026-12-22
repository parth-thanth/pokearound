import { useEffect, useMemo, useRef, useState } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { Environment, Lightformer, OrbitControls } from '@react-three/drei';
import type { OrbitControls as OrbitControlsImpl } from 'three-stdlib';
import * as THREE from 'three';
import { ComponentDefinition } from '../../data/types';
import { useLabStore } from '../../store/useLabStore';
import { ComponentModel } from '../models/ModelRegistry';
import { detectSoftwareGl, usePrefersReducedMotion } from '../hooks/isSoftwareGl';
import { StageCursor } from '../../components/StageCursor';

interface StudioStageProps {
  component: ComponentDefinition;
  explode: number;
  heroMode?: boolean;
  className?: string;
}

/**
 * Procedural soft radial shadow disc texture so the ground shadow always
 * reads cleanly without external assets or heavy multi-pass contact shaders.
 */
function useGroundShadowTexture(isDark: boolean): THREE.CanvasTexture {
  const tex = useMemo(() => {
    const size = 512;
    const canvas = document.createElement('canvas');
    canvas.width = size;
    canvas.height = size;
    const ctx = canvas.getContext('2d');
    if (ctx) {
      const grad = ctx.createRadialGradient(
        size / 2,
        size / 2,
        size * 0.04,
        size / 2,
        size / 2,
        size * 0.48
      );
      if (isDark) {
        grad.addColorStop(0, 'rgba(0, 0, 0, 0.46)');
        grad.addColorStop(0.55, 'rgba(0, 0, 0, 0.18)');
        grad.addColorStop(1, 'rgba(0, 0, 0, 0)');
      } else {
        grad.addColorStop(0, 'rgba(17, 17, 17, 0.22)');
        grad.addColorStop(0.52, 'rgba(17, 17, 17, 0.08)');
        grad.addColorStop(1, 'rgba(17, 17, 17, 0)');
      }
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, size, size);
    }
    const texture = new THREE.CanvasTexture(canvas);
    texture.needsUpdate = true;
    return texture;
  }, [isDark]);

  useEffect(() => {
    return () => {
      tex.dispose();
    };
  }, [tex]);

  return tex;
}

interface InnerSceneProps {
  component: ComponentDefinition;
  explode: number;
  heroMode: boolean;
  isDark: boolean;
  resetSignal: number;
  onUserInteract: () => void;
  userInteracted: boolean;
  isSoftwareGl: boolean;
}

function StudioInnerScene({
  component,
  explode,
  heroMode,
  isDark,
  resetSignal,
  onUserInteract,
  userInteracted,
  isSoftwareGl,
}: InnerSceneProps) {
  const { camera } = useThree();
  const controlsRef = useRef<OrbitControlsImpl | null>(null);
  const turntableRef = useRef<THREE.Group | null>(null);
  const reducedMotion = usePrefersReducedMotion();
  const shadowTex = useGroundShadowTexture(isDark);

  const desiredPosRef = useRef<THREE.Vector3>(new THREE.Vector3(...component.camera.position));
  const desiredTargetRef = useRef<THREE.Vector3>(new THREE.Vector3(...component.camera.target));
  const transitionActiveRef = useRef<boolean>(true);
  const entryScaleRef = useRef<number>(0.96);

  // Reset camera with gentle 8% dolly-in ease on first load / component change / double-click
  useEffect(() => {
    const camPos = component.camera.position;
    const tgt = component.camera.target;
    desiredTargetRef.current.set(tgt[0], tgt[1], tgt[2]);
    desiredPosRef.current.set(camPos[0], camPos[1], camPos[2]);

    if (!reducedMotion) {
      const startVec = new THREE.Vector3(
        tgt[0] + (camPos[0] - tgt[0]) * 1.2,
        tgt[1] + (camPos[1] - tgt[1]) * 1.2,
        tgt[2] + (camPos[2] - tgt[2]) * 1.2
      );
      camera.position.copy(startVec);
      if (controlsRef.current) {
        controlsRef.current.target.copy(desiredTargetRef.current);
        controlsRef.current.update();
      }
    }

    transitionActiveRef.current = true;
    entryScaleRef.current = 0.96;
  }, [component.id, component.camera.position, component.camera.target, resetSignal, camera, reducedMotion]);

  // Adjust vertical centering per component so exploded layers stay symmetrically framed
  const modelBaseY = useMemo(() => {
    if (component.id === 'carbon-film-resistor' || component.id === 'diode-1n4007') return 0.5;
    if (component.id === 'electrolytic-capacitor') return 0.2;
    if (component.id === 'led-5mm') return 0.4;
    if (component.id === 'transistor-bc547') return 0.6;
    if (component.id === 'esp32-devkit') return -1.5;
    if (component.id === 'arduino-uno-r3') return -1.0;
    return -0.8;
  }, [component.id]);

  const groundSize = useMemo(() => {
    const [w, , d] = component.dimensionsMm;
    return Math.max(w, d) * 1.9 + 10;
  }, [component.dimensionsMm]);

  const groundY = useMemo(() => {
    if (component.id === 'carbon-film-resistor' || component.id === 'diode-1n4007') return -6.8;
    if (component.id === 'electrolytic-capacitor') return -12.2;
    if (component.id === 'led-5mm') return -11.5;
    if (component.id === 'transistor-bc547') return -9.6;
    if (component.id === 'esp32-devkit') return -14.0;
    if (component.id === 'arduino-uno-r3') return -6.5;
    return -5.8;
  }, [component.id]);

  // Scale light positions proportional to object dimensions so lighting reads identically at 5 mm and 83 mm
  const lightScale = useMemo(() => {
    const [w, h, d] = component.dimensionsMm;
    return Math.max(w, h, d, 10) * 1.4;
  }, [component.dimensionsMm]);

  useFrame((_, rawDelta) => {
    const dt = Math.min(rawDelta, 0.05);

    // Gentle entrance scale-in when switching components
    if (turntableRef.current) {
      entryScaleRef.current = THREE.MathUtils.damp(entryScaleRef.current, 1, 7.5, dt);
      turntableRef.current.scale.setScalar(reducedMotion ? 1 : entryScaleRef.current);

      const activeId = useLabStore.getState().selectedPartId ?? useLabStore.getState().hoveredPartId;
      const shouldRotate = !reducedMotion && (heroMode || (!userInteracted && !activeId));
      if (shouldRotate) {
        turntableRef.current.rotation.y += dt * (heroMode ? 0.18 : 0.12);
      }
    }

    // Smooth camera lerp for the 8% dolly-in and double-click reset
    const controls = controlsRef.current;
    if (transitionActiveRef.current && controls) {
      if (reducedMotion) {
        camera.position.copy(desiredPosRef.current);
        controls.target.copy(desiredTargetRef.current);
        controls.update();
        transitionActiveRef.current = false;
      } else {
        const smoothFactor = 1 - Math.exp(-5.0 * dt);
        camera.position.lerp(desiredPosRef.current, smoothFactor);
        controls.target.lerp(desiredTargetRef.current, smoothFactor);
        controls.update();
        if (
          camera.position.distanceTo(desiredPosRef.current) < 0.08 &&
          controls.target.distanceTo(desiredTargetRef.current) < 0.08
        ) {
          transitionActiveRef.current = false;
        }
      }
    }
  });

  const keyIntensity = isDark ? 2.5 : 2.3;
  const fillIntensity = isDark ? 1.25 : 1.15;
  const rimIntensity = isDark ? 2.0 : 1.45;
  const hemiIntensity = isDark ? 1.05 : 1.25;

  return (
    <>
      {/* 100% procedural studio softbox reflections (zero external HDRI files) */}
      <Environment resolution={128} frames={1} environmentIntensity={isDark ? 0.95 : 1.15}>
        <Lightformer
          form="rect"
          intensity={2.6}
          color="#FFFFFF"
          position={[0, 8, 2]}
          rotation={[Math.PI / 2, 0, 0]}
          scale={[18, 12, 1]}
        />
        <Lightformer
          form="rect"
          intensity={2.0}
          color="#FFF7EB"
          position={[10, 4, 8]}
          rotation={[0, -Math.PI / 3, 0]}
          scale={[10, 8, 1]}
        />
        <Lightformer
          form="rect"
          intensity={1.7}
          color="#E6F1FF"
          position={[-10, 3, 6]}
          rotation={[0, Math.PI / 3, 0]}
          scale={[10, 8, 1]}
        />
        <Lightformer
          form="ring"
          intensity={1.9}
          color="#FFFFFF"
          position={[0, 4, -10]}
          rotation={[0, 0, 0]}
          scale={12}
        />
        <Lightformer
          form="rect"
          intensity={0.9}
          color={isDark ? '#2B313C' : '#F2F1ED'}
          position={[0, -6, 0]}
          rotation={[-Math.PI / 2, 0, 0]}
          scale={[24, 24, 1]}
        />
      </Environment>

      {/* Studio light rig */}
      <hemisphereLight
        args={[isDark ? '#ECF2FB' : '#FFFFFF', isDark ? '#32353E' : '#E5E4DE', hemiIntensity]}
      />
      <ambientLight intensity={isDark ? 0.42 : 0.48} />
      <directionalLight
        position={[lightScale * 0.9, lightScale * 1.4, lightScale * 1.0]}
        intensity={keyIntensity}
        color="#FFFDF8"
        castShadow={!isSoftwareGl}
        shadow-mapSize-width={1024}
        shadow-mapSize-height={1024}
        shadow-camera-near={1}
        shadow-camera-far={lightScale * 5}
        shadow-camera-left={-lightScale}
        shadow-camera-right={lightScale}
        shadow-camera-top={lightScale}
        shadow-camera-bottom={-lightScale}
        shadow-bias={-0.0005}
      />
      <directionalLight
        position={[-lightScale * 1.1, lightScale * 0.65, lightScale * 0.6]}
        intensity={fillIntensity}
        color={isDark ? '#BFD7F5' : '#EEF4FB'}
      />
      <directionalLight
        position={[0, lightScale * 0.9, -lightScale * 1.25]}
        intensity={rimIntensity}
        color={isDark ? '#DFF6FF' : '#FFFFFF'}
      />

      {/* Active procedural 3D component */}
      <group
        ref={turntableRef}
        position={[0, modelBaseY, 0]}
        rotation={heroMode ? [0.06, -0.42, 0] : [0, 0, 0]}
      >
        <ComponentModel componentId={component.id} explode={explode} />
      </group>

      {/* Faint circular contact shadow only (no visible floor plane) */}
      <mesh position={[0, groundY, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <circleGeometry args={[groundSize * 0.48, 48]} />
        <meshBasicMaterial
          map={shadowTex}
          transparent
          opacity={Math.max(0.22, (isDark ? 0.72 : 0.6) - explode * 0.34)}
          depthWrite={false}
        />
      </mesh>

      <OrbitControls
        ref={controlsRef}
        makeDefault
        enableDamping
        dampingFactor={0.07}
        enablePan={false}
        enableZoom={!heroMode}
        minDistance={component.camera.minDistance}
        maxDistance={component.camera.maxDistance}
        minPolarAngle={0.08}
        maxPolarAngle={Math.PI * 0.62}
        onStart={() => {
          transitionActiveRef.current = false;
          if (!heroMode) {
            useLabStore.getState().closeDetailCard();
            useLabStore.getState().setHoverChip(null);
          }
          onUserInteract();
        }}
      />
    </>
  );
}

export function StudioStage({
  component,
  explode,
  heroMode = false,
  className = '',
}: StudioStageProps) {
  const theme = useLabStore((s) => s.theme);
  const setHoveredPartId = useLabStore((s) => s.setHoveredPartId);
  const setHoverChip = useLabStore((s) => s.setHoverChip);
  const closeDetailCard = useLabStore((s) => s.closeDetailCard);

  const isDark = theme === 'dark';
  const reducedMotion = usePrefersReducedMotion();
  const stageRef = useRef<HTMLDivElement | null>(null);
  const [resetSignal, setResetSignal] = useState(0);
  const [userInteracted, setUserInteracted] = useState(false);
  const [stageRevealed, setStageRevealed] = useState(reducedMotion);
  const [heroInView, setHeroInView] = useState(true);
  const isSoftwareGl = useMemo(() => detectSoftwareGl(), []);

  // Pause hero WebGL render loop while scrolled offscreen so the component grid stays at 60 fps
  useEffect(() => {
    if (!heroMode || !stageRef.current || typeof IntersectionObserver === 'undefined') return;
    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (entry) setHeroInView(entry.isIntersecting);
      },
      { threshold: 0.01 }
    );
    observer.observe(stageRef.current);
    return () => observer.disconnect();
  }, [heroMode]);

  // Fade stage cleanly in from black over 500 ms to avoid any procedural mount pop (skip if reduced motion)
  useEffect(() => {
    if (reducedMotion) {
      setStageRevealed(true);
      return;
    }
    setStageRevealed(false);
    const id = window.requestAnimationFrame(() => {
      window.requestAnimationFrame(() => {
        setStageRevealed(true);
      });
    });
    return () => window.cancelAnimationFrame(id);
  }, [component.id, reducedMotion]);

  // Reset idle rotation lock when changing component
  useEffect(() => {
    setUserInteracted(false);
  }, [component.id]);

  // Close open description card on Escape
  useEffect(() => {
    if (heroMode) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        closeDetailCard();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [heroMode, closeDetailCard]);

  const handlePointerMissed = () => {
    if (heroMode) return;
    setHoveredPartId(null);
    setHoverChip(null);
    closeDetailCard();
    document.body.style.cursor = 'auto';
  };

  return (
    <div
      ref={stageRef}
      onPointerLeave={() => {
        if (heroMode) return;
        setHoveredPartId(null);
        setHoverChip(null);
        document.body.style.cursor = 'auto';
      }}
      className={`relative w-full h-full select-none overflow-hidden ${
        isDark ? 'stage-vignette-dark' : 'stage-vignette-light'
      } ${className}`}
      onDoubleClick={() => {
        setResetSignal((n) => n + 1);
        setUserInteracted(false);
      }}
      data-testid={heroMode ? 'hero-stage' : 'component-stage'}
    >
      <Canvas
        frameloop={heroMode && !heroInView ? 'demand' : 'always'}
        shadows={!isSoftwareGl}
        dpr={isSoftwareGl ? 1 : [1, 2]}
        camera={{
          position: [...component.camera.position],
          fov: 35,
          near: 0.2,
          far: 1200,
        }}
        gl={{
          antialias: true,
          alpha: true,
          powerPreference: 'high-performance',
          toneMapping: THREE.ACESFilmicToneMapping,
          toneMappingExposure: isDark ? 1.05 : 1.0,
        }}
        onPointerMissed={handlePointerMissed}
        style={{ background: 'transparent' }}
      >
        <StudioInnerScene
          component={component}
          explode={explode}
          heroMode={heroMode}
          isDark={isDark}
          resetSignal={resetSignal}
          onUserInteract={() => setUserInteracted(true)}
          userInteracted={userInteracted}
          isSoftwareGl={isSoftwareGl}
        />
      </Canvas>

      {/* Desktop-only trailing 10 px cyan dot over the 3D stage */}
      <StageCursor active={!heroMode} containerRef={stageRef} />

      {/* 500 ms smooth fade-in from black on stage load to eliminate mount pop */}
      <div
        aria-hidden="true"
        className={`pointer-events-none absolute inset-0 z-20 bg-black transition-opacity duration-500 ease-out ${
          stageRevealed ? 'opacity-0' : 'opacity-100'
        }`}
      />
    </div>
  );
}
