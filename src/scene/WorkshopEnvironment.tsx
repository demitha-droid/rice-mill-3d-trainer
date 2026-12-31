import { ContactShadows, Environment, Lightformer } from '@react-three/drei';
import { useMemo } from 'react';
import {
  createCorrugatedWallTexture,
  createSackTexture,
  createWorkshopFloorTexture,
} from './textures';

/**
 * Bright industrial rice mill workshop studio with offline procedural HDRI reflections,
 * corrugated steel shed wall, concrete floor with safety perimeter, and woven grain sacks.
 */
export function WorkshopEnvironment() {
  const floorTex = useMemo(() => createWorkshopFloorTexture(), []);
  const wallTex = useMemo(() => createCorrugatedWallTexture(), []);
  const paddySackTex = useMemo(() => createSackTexture('#d9a53d'), []);
  const riceSackTex = useMemo(() => createSackTexture('#0e9a98'), []);
  const branSackTex = useMemo(() => createSackTexture('#b89854'), []);

  return (
    <group>
      <color attach="background" args={['#dfe6e9']} />
      <fog attach="fog" args={['#dfe6e9', 20, 44]} />

      {/* Offline procedural softbox environment for authentic metallic & powder-coat reflections */}
      <Environment resolution={256} frames={1} environmentIntensity={0.85}>
        <Lightformer
          form="rect"
          intensity={2.6}
          color="#fffaf0"
          position={[0, 8, 4]}
          rotation={[Math.PI / 2, 0, 0]}
          scale={[14, 8, 1]}
        />
        <Lightformer
          form="rect"
          intensity={2.2}
          color="#f4f9fc"
          position={[9, 4, 6]}
          rotation={[0, -Math.PI / 3, 0]}
          scale={[8, 6, 1]}
        />
        <Lightformer
          form="rect"
          intensity={1.4}
          color="#d8eef2"
          position={[-9, 3, 2]}
          rotation={[0, Math.PI / 2.2, 0]}
          scale={[10, 5, 1]}
        />
        <Lightformer
          form="ring"
          intensity={1.5}
          color="#ffffff"
          position={[0, 4, -8]}
          rotation={[0, 0, 0]}
          scale={8}
        />
        <Lightformer
          form="rect"
          intensity={0.7}
          color="#9aa8b0"
          position={[0, -4, 0]}
          rotation={[-Math.PI / 2, 0, 0]}
          scale={[24, 24, 1]}
        />
      </Environment>

      {/* Key + bounce daylight illumination */}
      <hemisphereLight args={['#f6fafc', '#9da9b0', 0.85]} />
      <directionalLight
        position={[5.5, 9.0, 7.0]}
        intensity={1.75}
        color="#fff9ee"
        castShadow
        shadow-mapSize-width={2048}
        shadow-mapSize-height={2048}
        shadow-camera-left={-5.5}
        shadow-camera-right={5.5}
        shadow-camera-top={5.5}
        shadow-camera-bottom={-5.5}
        shadow-camera-near={1}
        shadow-camera-far={24}
        shadow-bias={-0.0004}
        shadow-normalBias={0.025}
      />
      <directionalLight position={[-6, 4.5, -3.5]} intensity={0.55} color="#cce4eb" />

      {/* Grounded contact shadows right under the machine legs & sacks */}
      <ContactShadows
        position={[0, 0.008, 0]}
        opacity={0.42}
        scale={11}
        blur={2.1}
        far={4.5}
        color="#1f2d33"
      />

      {/* Concrete workshop floor */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]} receiveShadow>
        <planeGeometry args={[32, 32]} />
        <meshStandardMaterial map={floorTex} roughness={0.86} metalness={0.05} />
      </mesh>

      {/* Painted concrete mounting plinth & yellow industrial safety perimeter */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.003, 0]} receiveShadow>
        <planeGeometry args={[6.3, 2.9]} />
        <meshStandardMaterial color="#c4ced3" roughness={0.82} />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.006, 1.45]}>
        <planeGeometry args={[6.3, 0.055]} />
        <meshStandardMaterial color="#e0a92b" roughness={0.45} />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.006, -1.45]}>
        <planeGeometry args={[6.3, 0.055]} />
        <meshStandardMaterial color="#e0a92b" roughness={0.45} />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[-3.15, 0.006, 0]}>
        <planeGeometry args={[0.055, 2.95]} />
        <meshStandardMaterial color="#e0a92b" roughness={0.45} />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[3.15, 0.006, 0]}>
        <planeGeometry args={[0.055, 2.95]} />
        <meshStandardMaterial color="#e0a92b" roughness={0.45} />
      </mesh>

      {/* Corrugated metal warehouse back wall with dark steel purlins (echoes Photo 2!) */}
      <group position={[0, 0, -4.4]}>
        <mesh position={[0, 3.0, 0]} receiveShadow>
          <planeGeometry args={[20, 6.2]} />
          <meshStandardMaterial map={wallTex} roughness={0.62} metalness={0.28} />
        </mesh>
        {[1.1, 2.5, 3.9].map((y) => (
          <mesh key={y} position={[0, y, 0.06]} receiveShadow>
            <boxGeometry args={[20, 0.08, 0.08]} />
            <meshStandardMaterial color="#2a3338" roughness={0.55} metalness={0.6} />
          </mesh>
        ))}
        {[-6, -2, 2, 6].map((x) => (
          <mesh key={x} position={[x, 3.0, 0.08]}>
            <boxGeometry args={[0.12, 6.2, 0.14]} />
            <meshStandardMaterial color="#263035" roughness={0.55} metalness={0.65} />
          </mesh>
        ))}
      </group>

      {/* Woven raw paddy sack near Stage 1 Intake */}
      <group position={[2.76, 0, 0.62]} rotation={[0, -0.35, 0]}>
        <mesh position={[0, 0.28, 0]} scale={[1.08, 0.88, 0.86]} castShadow receiveShadow>
          <sphereGeometry args={[0.31, 20, 14]} />
          <meshStandardMaterial map={paddySackTex} roughness={0.92} />
        </mesh>
        <mesh position={[0, 0.56, 0]} rotation={[0, 0.2, 0.06]} castShadow>
          <cylinderGeometry args={[0.075, 0.135, 0.14, 14]} />
          <meshStandardMaterial map={paddySackTex} roughness={0.92} />
        </mesh>
        {/* Subtle hemp tie cord */}
        <mesh position={[0, 0.52, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[0.105, 0.012, 8, 18]} />
          <meshStandardMaterial color="#7d6438" roughness={0.9} />
        </mesh>
      </group>

      {/* Woven white rice output sack near Stage 6 Grader */}
      <group position={[-2.22, 0, 0.96]} rotation={[0, 0.28, 0]}>
        <mesh position={[0, 0.27, 0]} scale={[1.02, 0.84, 0.82]} castShadow receiveShadow>
          <sphereGeometry args={[0.3, 20, 14]} />
          <meshStandardMaterial map={riceSackTex} roughness={0.9} />
        </mesh>
        <mesh position={[0, 0.52, 0]} castShadow>
          <cylinderGeometry args={[0.09, 0.13, 0.12, 14]} />
          <meshStandardMaterial color="#f5f5f2" roughness={0.9} />
        </mesh>
        {/* Open top white rice mound inside sack */}
        <mesh position={[0, 0.56, 0]} scale={[1, 0.45, 1]}>
          <sphereGeometry args={[0.088, 14, 10]} />
          <meshStandardMaterial color="#f9faf7" roughness={0.75} />
        </mesh>
      </group>

      {/* Woven bran sack under Cyclone collector */}
      <group position={[-2.62, 0, -0.58]}>
        <mesh position={[0, 0.26, 0]} scale={[1.04, 0.86, 1.04]} castShadow receiveShadow>
          <sphereGeometry args={[0.28, 20, 14]} />
          <meshStandardMaterial map={branSackTex} roughness={0.94} />
        </mesh>
        <mesh position={[0, 0.5, 0]} castShadow>
          <cylinderGeometry args={[0.095, 0.12, 0.12, 14]} />
          <meshStandardMaterial map={branSackTex} roughness={0.94} />
        </mesh>
      </group>
    </group>
  );
}
