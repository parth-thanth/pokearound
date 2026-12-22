import { useEffect, useMemo, useRef } from 'react';
import { useFrame, useThree, ThreeEvent } from '@react-three/fiber';
import { Line } from '@react-three/drei';
import * as THREE from 'three';
import { ACCENT_CYAN, CLICK_DRAG_TOLERANCE_PX, DIMMED_PART_OPACITY } from '../../config/constants';
import { PartSpec } from '../../data/types';
import { computePartExplodeProgress, computePartRevealOpacity } from '../../data/menu';
import { useLabStore } from '../../store/useLabStore';
import { usePrefersReducedMotion } from '../hooks/isSoftwareGl';

export interface ExplodablePartProps {
  part: PartSpec;
  explode: number;
  basePosition?: [number, number, number];
  showLeader?: boolean;
  children: React.ReactNode;
}

const OUTLINE_FADE_DURATION = 0.2; // 200 ms cyan outline fade-in/out
const OUTLINE_THICKNESS_PX = 2.0; // crisp 2 px selection outline
const NUDGE_DURATION_S = 0.25; // 250 ms quick springy nudge when opened
const NUDGE_PEAK_SCALE = 0.04; // peaks at 1.04x then returns to 1.0x

const OUTLINE_VERTEX = /* glsl */ `
  uniform float uThickness;
  uniform vec2 uViewport;
  void main() {
    vec4 tPos = vec4(position, 1.0);
    vec4 tNorm = vec4(normalize(normal), 0.0);
    #ifdef USE_INSTANCING
      tPos = instanceMatrix * tPos;
      tNorm = instanceMatrix * tNorm;
    #endif
    vec4 clipPos = projectionMatrix * modelViewMatrix * tPos;
    vec4 clipNorm = projectionMatrix * modelViewMatrix * tNorm;
    vec2 dir = clipNorm.xy;
    float len = length(dir);
    if (len > 0.0001) {
      dir /= len;
      vec2 offset = dir * (uThickness * 2.0 / max(uViewport, vec2(1.0))) * clipPos.w;
      clipPos.xy += offset;
    }
    gl_Position = clipPos;
  }
`;

const OUTLINE_FRAGMENT = /* glsl */ `
  uniform vec3 uColor;
  uniform float uOpacity;
  void main() {
    if (uOpacity <= 0.005) discard;
    gl_FragColor = vec4(uColor, uOpacity);
  }
`;

/**
 * Computes smoothed vertex normals on a cloned geometry so sharp boxes and
 * cylinders produce continuous, gap-free 2 px silhouette outlines.
 */
function buildSmoothOutlineGeometry(source: THREE.BufferGeometry): THREE.BufferGeometry {
  const geo = source.clone();
  const posAttr = geo.getAttribute('position');
  if (!posAttr) return geo;

  const normAttr = geo.getAttribute('normal');
  if (!normAttr) {
    geo.computeVertexNormals();
  }
  const nAttr = geo.getAttribute('normal');
  const accum = new Map<string, THREE.Vector3>();
  const v = new THREE.Vector3();
  const n = new THREE.Vector3();

  for (let i = 0; i < posAttr.count; i++) {
    v.fromBufferAttribute(posAttr, i);
    n.fromBufferAttribute(nAttr, i);
    const key = `${Math.round(v.x * 1000)}_${Math.round(v.y * 1000)}_${Math.round(v.z * 1000)}`;
    const existing = accum.get(key);
    if (existing) {
      existing.add(n);
    } else {
      accum.set(key, n.clone());
    }
  }

  const smoothNormals = new Float32Array(posAttr.count * 3);
  for (let i = 0; i < posAttr.count; i++) {
    v.fromBufferAttribute(posAttr, i);
    const key = `${Math.round(v.x * 1000)}_${Math.round(v.y * 1000)}_${Math.round(v.z * 1000)}`;
    const avg = accum.get(key)!.clone().normalize();
    smoothNormals[i * 3] = avg.x;
    smoothNormals[i * 3 + 1] = avg.y;
    smoothNormals[i * 3 + 2] = avg.z;
  }
  geo.setAttribute('normal', new THREE.BufferAttribute(smoothNormals, 3));
  return geo;
}

/**
 * Wraps each factual 3D sub-part to provide:
 * - Staggered peeling motion along its explodeVector
 * - Inner-part reveal fade at revealThreshold
 * - Raycast hover 2 px cyan outline fading in over 200 ms + dimming (55%) of other parts
 * - Subtle thin leader line when exploded
 */
export function ExplodablePart({
  part,
  explode,
  basePosition = [0, 0, 0],
  showLeader = true,
  children,
}: ExplodablePartProps) {
  const { size } = useThree();
  const groupRef = useRef<THREE.Group | null>(null);
  const currentOpacityRef = useRef<number>(1);
  const outlineOpacityRef = useRef<number>(0);
  const outlineMeshesRef = useRef<THREE.Object3D[]>([]);
  const outlineGeosRef = useRef<THREE.BufferGeometry[]>([]);
  const pointerDownPosRef = useRef<{ x: number; y: number } | null>(null);
  const wasSelectedRef = useRef<boolean>(false);
  const nudgeElapsedRef = useRef<number>(-1);
  const lastAppliedScaleRef = useRef<number>(1);
  const reducedMotion = usePrefersReducedMotion();

  const setHoveredPartId = useLabStore((s) => s.setHoveredPartId);
  const setHoverChip = useLabStore((s) => s.setHoverChip);
  const openDetailCard = useLabStore((s) => s.openDetailCard);

  const outlineMaterial = useMemo(
    () =>
      new THREE.ShaderMaterial({
        vertexShader: OUTLINE_VERTEX,
        fragmentShader: OUTLINE_FRAGMENT,
        uniforms: {
          uThickness: { value: OUTLINE_THICKNESS_PX },
          uViewport: { value: new THREE.Vector2(size.width, size.height) },
          uColor: { value: new THREE.Color(ACCENT_CYAN) },
          uOpacity: { value: 0 },
        },
        side: THREE.BackSide,
        transparent: true,
        depthWrite: false,
      }),
    []
  );

  // Keep viewport uniform accurate on resize
  useEffect(() => {
    outlineMaterial.uniforms.uViewport.value.set(size.width, size.height);
  }, [size.width, size.height, outlineMaterial]);

  // Attach smooth inverted-hull 2 px cyan outline child meshes to every mesh inside this part
  useEffect(() => {
    const group = groupRef.current;
    if (!group) return;

    const sourceMeshes: THREE.Mesh[] = [];
    group.traverse((child) => {
      if (child instanceof THREE.Mesh && !child.userData.isOutlineMesh) {
        sourceMeshes.push(child);
      }
    });

    const createdMeshes: THREE.Object3D[] = [];
    const createdGeos: THREE.BufferGeometry[] = [];

    for (const mesh of sourceMeshes) {
      // Skip thin flat silkscreen planes so outlines hug solid 3D anatomy cleanly
      if (mesh.geometry instanceof THREE.PlaneGeometry) continue;

      const smoothGeo = buildSmoothOutlineGeometry(mesh.geometry);
      createdGeos.push(smoothGeo);

      let outlineObj: THREE.Mesh;
      if (mesh instanceof THREE.InstancedMesh) {
        const inst = new THREE.InstancedMesh(smoothGeo, outlineMaterial, mesh.count);
        const m4 = new THREE.Matrix4();
        for (let i = 0; i < mesh.count; i++) {
          mesh.getMatrixAt(i, m4);
          inst.setMatrixAt(i, m4);
        }
        inst.instanceMatrix.needsUpdate = true;
        outlineObj = inst;
      } else {
        outlineObj = new THREE.Mesh(smoothGeo, outlineMaterial);
      }

      outlineObj.userData.isOutlineMesh = true;
      outlineObj.visible = false;
      outlineObj.renderOrder = 2;
      mesh.add(outlineObj);
      createdMeshes.push(outlineObj);
    }

    outlineMeshesRef.current = createdMeshes;
    outlineGeosRef.current = createdGeos;

    return () => {
      for (const obj of createdMeshes) {
        obj.parent?.remove(obj);
      }
      for (const g of createdGeos) {
        g.dispose();
      }
      outlineMeshesRef.current = [];
      outlineGeosRef.current = [];
    };
  }, [outlineMaterial, children]);

  useEffect(() => {
    return () => {
      outlineMaterial.dispose();
    };
  }, [outlineMaterial]);

  const partProgress = computePartExplodeProgress(part, explode);
  const revealFactor = computePartRevealOpacity(part, explode);
  const hasVector =
    Math.abs(part.explodeVector[0]) +
      Math.abs(part.explodeVector[1]) +
      Math.abs(part.explodeVector[2]) >
    0.1;

  const leaderPoints = useMemo<[number, number, number][]>(() => {
    const start: [number, number, number] = [
      basePosition[0],
      basePosition[1],
      basePosition[2],
    ];
    const end: [number, number, number] = [
      basePosition[0] + part.explodeVector[0] * partProgress,
      basePosition[1] + part.explodeVector[1] * partProgress,
      basePosition[2] + part.explodeVector[2] * partProgress,
    ];
    return [start, end];
  }, [basePosition, part.explodeVector, partProgress]);

  const lastAppliedOpacityRef = useRef<number>(-1);
  const lastShowOutlineRef = useRef<boolean>(false);

  useFrame((_, rawDelta) => {
    const group = groupRef.current;
    if (!group) return;
    const dt = Math.min(rawDelta, 0.05);

    const state = useLabStore.getState();
    const activeId = state.selectedPartId ?? state.hoveredPartId;
    const isSelected = state.selectedPartId === part.id;
    const isHighlighted = activeId === part.id;
    const isDimmed = activeId !== null && activeId !== part.id;

    // Quick 250 ms springy nudge (scale to 1.04 and back) when description opens
    if (isSelected && !wasSelectedRef.current && !reducedMotion) {
      nudgeElapsedRef.current = 0;
    }
    wasSelectedRef.current = isSelected;

    let targetScale = 1;
    if (nudgeElapsedRef.current >= 0) {
      if (reducedMotion) {
        nudgeElapsedRef.current = -1;
      } else {
        nudgeElapsedRef.current += dt;
        const p = nudgeElapsedRef.current / NUDGE_DURATION_S;
        if (p >= 1) {
          nudgeElapsedRef.current = -1;
          targetScale = 1;
        } else {
          targetScale = 1 + NUDGE_PEAK_SCALE * Math.sin(Math.PI * Math.pow(p, 0.72));
        }
      }
    }
    if (lastAppliedScaleRef.current !== targetScale) {
      lastAppliedScaleRef.current = targetScale;
      group.scale.setScalar(targetScale);
    }

    // Position offset driven directly by staggered explode math
    const tx = basePosition[0] + part.explodeVector[0] * partProgress;
    const ty = basePosition[1] + part.explodeVector[1] * partProgress;
    const tz = basePosition[2] + part.explodeVector[2] * partProgress;
    if (group.position.x !== tx || group.position.y !== ty || group.position.z !== tz) {
      group.position.set(tx, ty, tz);
    }

    // 200 ms fade for the 2 px cyan selection outline
    const targetOutline = isHighlighted ? 1 : 0;
    const prevOutline = outlineOpacityRef.current;
    const step = dt / OUTLINE_FADE_DURATION;
    if (prevOutline < targetOutline) {
      outlineOpacityRef.current = Math.min(targetOutline, prevOutline + step);
    } else if (prevOutline > targetOutline) {
      outlineOpacityRef.current = Math.max(targetOutline, prevOutline - step);
    }
    if (outlineOpacityRef.current !== prevOutline) {
      outlineMaterial.uniforms.uOpacity.value = outlineOpacityRef.current;
    }
    const showOutline = outlineOpacityRef.current > 0.01 && revealFactor > 0.05;
    if (showOutline !== lastShowOutlineRef.current) {
      lastShowOutlineRef.current = showOutline;
      for (const obj of outlineMeshesRef.current) {
        obj.visible = showOutline;
      }
    }

    // Smooth opacity dimming (55%) for non-hovered parts over 200 ms
    const targetOpacity = revealFactor * (isDimmed ? DIMMED_PART_OPACITY : 1);
    currentOpacityRef.current = THREE.MathUtils.damp(
      currentOpacityRef.current,
      targetOpacity,
      10,
      dt
    );
    if (Math.abs(currentOpacityRef.current - targetOpacity) < 0.002) {
      currentOpacityRef.current = targetOpacity;
    }
    const nextOpacity = currentOpacityRef.current;
    group.visible = nextOpacity > 0.015;

    // Skip expensive subtree traversal when material opacity has already settled
    if (Math.abs(nextOpacity - lastAppliedOpacityRef.current) < 0.002) return;
    lastAppliedOpacityRef.current = nextOpacity;

    group.traverse((child) => {
      if (!(child instanceof THREE.Mesh) || child.userData.isOutlineMesh) return;
      const mats = Array.isArray(child.material) ? child.material : [child.material];
      for (const m of mats) {
        if (m instanceof THREE.MeshPhysicalMaterial || m instanceof THREE.MeshStandardMaterial) {
          const baseOp = typeof m.userData.baseOpacity === 'number' ? m.userData.baseOpacity : 1;
          const isTransmissive =
            m instanceof THREE.MeshPhysicalMaterial &&
            typeof m.userData.baseTransmission === 'number' &&
            m.userData.baseTransmission > 0;

          if (isTransmissive && m instanceof THREE.MeshPhysicalMaterial) {
            m.transmission = (m.userData.baseTransmission as number) * nextOpacity;
            m.opacity = 1;
          } else {
            const matOp = baseOp * nextOpacity;
            const needsTransp = matOp < 0.99 || baseOp < 0.99;
            if (m.transparent !== needsTransp) {
              m.transparent = needsTransp;
              m.needsUpdate = true;
            }
            m.opacity = matOp;
          }
        }
      }
    });
  });

  const handlePointerOver = (e: ThreeEvent<PointerEvent>) => {
    if (e.pointerType === 'touch') return;
    e.stopPropagation();
    setHoveredPartId(part.id);
    setHoverChip({
      partId: part.id,
      name: part.name,
      x: e.clientX,
      y: e.clientY,
    });
    document.body.style.cursor = 'pointer';
  };

  const handlePointerMove = (e: ThreeEvent<PointerEvent>) => {
    if (e.pointerType === 'touch') return;
    e.stopPropagation();
    const state = useLabStore.getState();
    if (state.hoveredPartId !== part.id) {
      setHoveredPartId(part.id);
    }
    if (!state.detailCard) {
      setHoverChip({
        partId: part.id,
        name: part.name,
        x: e.clientX,
        y: e.clientY,
      });
    }
  };

  const handlePointerOut = (e: ThreeEvent<PointerEvent>) => {
    if (e.pointerType === 'touch') return;
    e.stopPropagation();
    const state = useLabStore.getState();
    if (state.hoveredPartId === part.id) {
      setHoveredPartId(null);
      document.body.style.cursor = 'auto';
    }
    if (state.hoverChip?.partId === part.id) {
      setHoverChip(null);
    }
  };

  const handlePointerDown = (e: ThreeEvent<PointerEvent>) => {
    pointerDownPosRef.current = { x: e.clientX, y: e.clientY };
    if (e.pointerType === 'touch') {
      e.stopPropagation();
    }
  };

  const handlePointerUp = (e: ThreeEvent<PointerEvent>) => {
    if (e.pointerType !== 'touch') return;
    e.stopPropagation();
    const down = pointerDownPosRef.current;
    pointerDownPosRef.current = null;
    if (!down) return;
    const dist = Math.hypot(e.clientX - down.x, e.clientY - down.y);
    if (dist >= CLICK_DRAG_TOLERANCE_PX) return;
    openDetailCard({
      partId: part.id,
      name: part.name,
      description: part.description,
      source: 'touch',
      x: e.clientX,
      y: e.clientY,
    });
  };

  const handleClick = (e: ThreeEvent<MouseEvent>) => {
    e.stopPropagation();
    const down = pointerDownPosRef.current;
    pointerDownPosRef.current = null;
    if (down) {
      const dist = Math.hypot(e.clientX - down.x, e.clientY - down.y);
      if (dist >= CLICK_DRAG_TOLERANCE_PX) return;
    }
    openDetailCard({
      partId: part.id,
      name: part.name,
      description: part.description,
      source: 'pointer',
      x: e.clientX,
      y: e.clientY,
    });
  };

  const leaderVisible = showLeader && hasVector && partProgress > 0.14;

  return (
    <>
      {leaderVisible && (
        <Line
          points={leaderPoints}
          color={ACCENT_CYAN}
          lineWidth={1}
          transparent
          opacity={Math.min(0.45, partProgress * 0.55)}
        />
      )}
      <group
        ref={groupRef}
        position={basePosition}
        userData={{ partId: part.id }}
        onPointerOver={handlePointerOver}
        onPointerMove={handlePointerMove}
        onPointerOut={handlePointerOut}
        onPointerDown={handlePointerDown}
        onPointerUp={handlePointerUp}
        onPointerCancel={() => {
          pointerDownPosRef.current = null;
        }}
        onClick={handleClick}
      >
        {children}
      </group>
    </>
  );
}

/**
 * Helper to find a PartSpec by id inside a component's parts array.
 */
export function findPart(parts: readonly PartSpec[], id: string): PartSpec {
  return parts.find((p) => p.id === id) ?? parts[0];
}
