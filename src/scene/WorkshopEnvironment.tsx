import { useMemo } from 'react';
import { createWorkshopFloorTexture } from './textures';

/**
 * Bright industrial workshop lighting and grounded concrete floor.
 * Tuned for smooth performance on Android mobile GPUs (no heavy postprocessing).
 */
export function WorkshopEnvironment() {
  const floorTex = useMemo(() => createWorkshopFloorTexture(), []);

  return (
    <group>
      <color attach="background" args={['#e5ebee']} />
      <fog attach="fog" args={['#e5ebee', 22, 46]} />

      {/* Crisp daylight workshop illumination */}
      <hemisphereLight args={['#f9fcfd', '#b8c4ca', 1.15]} />
      <directionalLight
        position={[5.5, 8.5, 6]}
        intensity={1.55}
        color="#fffbf2"
        castShadow
        shadow-mapSize-width={1024}
        shadow-mapSize-height={1024}
        shadow-camera-left={-5}
        shadow-camera-right={5}
        shadow-camera-top={5}
        shadow-camera-bottom={-5}
        shadow-camera-near={1}
        shadow-camera-far={20}
        shadow-bias={-0.0005}
      />
      <directionalLight position={[-5, 4, -4]} intensity={0.45} color="#cce5eb" />

      {/* Grounded concrete slab */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]} receiveShadow>
        <planeGeometry args={[28, 28]} />
        <meshStandardMaterial map={floorTex} roughness={0.9} metalness={0.04} />
      </mesh>

      {/* Subtle safety zone perimeter pad under the machine */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.004, 0]} receiveShadow>
        <planeGeometry args={[5.9, 2.7]} />
        <meshStandardMaterial color="#cfd8dc" roughness={0.85} />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.006, 1.35]}>
        <planeGeometry args={[5.9, 0.045]} />
        <meshStandardMaterial color="#e0a92b" roughness={0.5} />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.006, -1.35]}>
        <planeGeometry args={[5.9, 0.045]} />
        <meshStandardMaterial color="#e0a92b" roughness={0.5} />
      </mesh>

      {/* Reference paddy sack near Intake (Stage 1) */}
      <group position={[2.72, 0, 0.72]} rotation={[0, -0.35, 0]}>
        <mesh position={[0, 0.28, 0]} scale={[1.05, 0.85, 0.82]} castShadow receiveShadow>
          <sphereGeometry args={[0.32, 16, 12]} />
          <meshStandardMaterial color="#e4dec9" roughness={0.95} />
        </mesh>
        <mesh position={[0, 0.56, 0]} castShadow>
          <cylinderGeometry args={[0.09, 0.14, 0.12, 12]} />
          <meshStandardMaterial color="#d8d1b8" roughness={0.95} />
        </mesh>
      </group>

      {/* Reference finished white rice sack near Grader output (Stage 6) */}
      <group position={[-2.2, 0, 0.96]} rotation={[0, 0.25, 0]}>
        <mesh position={[0, 0.26, 0]} scale={[1.0, 0.82, 0.8]} castShadow receiveShadow>
          <sphereGeometry args={[0.3, 16, 12]} />
          <meshStandardMaterial color="#f5f5f2" roughness={0.9} />
        </mesh>
        <mesh position={[0, 0.51, 0]} castShadow>
          <cylinderGeometry args={[0.08, 0.13, 0.11, 12]} />
          <meshStandardMaterial color="#ecece7" roughness={0.9} />
        </mesh>
        {/* Teal & blue sack stripe */}
        <mesh position={[0, 0.26, 0]} scale={[1.01, 0.16, 0.81]}>
          <sphereGeometry args={[0.3, 16, 8]} />
          <meshStandardMaterial color="#0e9a98" roughness={0.9} />
        </mesh>
      </group>
    </group>
  );
}
