import { getComponentById } from '../../data/components';
import { ExplodablePart, findPart } from './partMaterials';
import { ModelProps } from './CarbonFilmResistor';

export function Diode1N4007({ explode }: ModelProps) {
  const data = getComponentById('diode-1n4007');
  const slugShift = explode * 2.8;
  const leadShift = explode * 3.6;

  return (
    <group>
      {/* Black molded DO-41 epoxy body (5.2 × Ø2.7 mm) */}
      <ExplodablePart part={findPart(data.parts, 'epoxy-body')} explode={explode}>
        <mesh rotation={[0, 0, Math.PI / 2]} castShadow receiveShadow>
          <cylinderGeometry args={[1.35, 1.35, 5.2, 36]} />
          <meshPhysicalMaterial color="#18181B" roughness={0.35} metalness={0} />
        </mesh>
      </ExplodablePart>

      {/* Silver cathode polarity band */}
      <ExplodablePart part={findPart(data.parts, 'cathode-band')} explode={explode}>
        <mesh position={[1.65, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[1.38, 1.38, 0.85, 36]} />
          <meshPhysicalMaterial color="#E2E8F0" roughness={0.25} metalness={1} />
        </mesh>
      </ExplodablePart>

      {/* Silicon P–N junction die */}
      <ExplodablePart part={findPart(data.parts, 'silicon-die')} explode={explode}>
        <mesh castShadow>
          <boxGeometry args={[0.38, 1.65, 1.65]} />
          <meshPhysicalMaterial
            color="#38BDF8"
            roughness={0.18}
            metalness={0.7}
            emissive="#0EA5E9"
            emissiveIntensity={0.25}
            userData={{ baseEmissiveIntensity: 0.25 }}
          />
        </mesh>
      </ExplodablePart>

      {/* Opposing internal copper contact slugs */}
      <ExplodablePart part={findPart(data.parts, 'internal-contacts')} explode={explode}>
        <mesh position={[-1.05 - slugShift, 0, 0]} rotation={[0, 0, Math.PI / 2]} castShadow>
          <cylinderGeometry args={[0.92, 0.92, 1.6, 28]} />
          <meshPhysicalMaterial color="#DF9352" roughness={0.25} metalness={1} />
        </mesh>
        <mesh position={[1.05 + slugShift, 0, 0]} rotation={[0, 0, Math.PI / 2]} castShadow>
          <cylinderGeometry args={[0.92, 0.92, 1.6, 28]} />
          <meshPhysicalMaterial color="#DF9352" roughness={0.25} metalness={1} />
        </mesh>
      </ExplodablePart>

      {/* 0.8 mm tinned axial leads */}
      <ExplodablePart part={findPart(data.parts, 'leads')} explode={explode}>
        <mesh position={[-5.1 - leadShift, 0, 0]} rotation={[0, 0, Math.PI / 2]} castShadow>
          <cylinderGeometry args={[0.4, 0.4, 5.2, 20]} />
          <meshPhysicalMaterial color="#DCE2E9" roughness={0.25} metalness={1} />
        </mesh>
        <mesh position={[5.1 + leadShift, 0, 0]} rotation={[0, 0, Math.PI / 2]} castShadow>
          <cylinderGeometry args={[0.4, 0.4, 5.2, 20]} />
          <meshPhysicalMaterial color="#DCE2E9" roughness={0.25} metalness={1} />
        </mesh>
      </ExplodablePart>
    </group>
  );
}
