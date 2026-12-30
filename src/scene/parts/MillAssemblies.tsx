import { Html } from '@react-three/drei';
import { useFrame, type ThreeEvent } from '@react-three/fiber';
import { useMemo, useRef } from 'react';
import * as THREE from 'three';
import { STAGES } from '../../data/machineSpec';
import { useTrainerStore } from '../../store/useTrainerStore';
import type { StageId } from '../../types';
import {
  createEmeryTexture,
  createLowFlowTexture,
  createNameplateTexture,
  createNumberDecalTexture,
  createScreenTexture,
} from '../textures';

const TEAL = '#0e9a98';
const TEAL_DARK = '#0a7472';
const OFFWHITE = '#eff2f2';
const STEEL = '#b9c4c9';
const DARK_IRON = '#283236';
const RUBBER = '#222629';
const SPRING_BLUE = '#1d69c4';

interface StageWrapperProps {
  id: StageId;
  children: React.ReactNode;
  onSelect: (id: StageId) => void;
}

function StageWrapper({ id, children, onSelect }: StageWrapperProps) {
  const groupRef = useRef<THREE.Group>(null);
  const viewStyle = useTrainerStore((s) => s.viewStyle);
  const selectedStage = useTrainerStore((s) => s.selectedStage);
  const showPins = useTrainerStore((s) => s.showPins);
  const mode = useTrainerStore((s) => s.mode);
  const quizWaitingForPick = useTrainerStore((s) => s.quizWaitingForPick);

  const stage = STAGES.find((s) => s.id === id)!;
  const targetVec = useMemo(() => new THREE.Vector3(), []);

  useFrame((_, delta) => {
    if (!groupRef.current) return;
    if (viewStyle === 'exploded') {
      targetVec.set(...stage.explodeOffset);
    } else {
      targetVec.set(0, 0, 0);
    }
    groupRef.current.position.lerp(targetVec, Math.min(1, delta * 5.5));
  });

  const handleClick = (e: ThreeEvent<MouseEvent>) => {
    e.stopPropagation();
    onSelect(id);
  };

  const isActive = selectedStage === id && mode === 'explore';

  return (
    <group ref={groupRef} onClick={handleClick}>
      {children}
      {showPins && (
        <Html
          position={stage.pinPos}
          center
          distanceFactor={9}
          zIndexRange={[1, 8]}
          style={{ pointerEvents: 'auto' }}
        >
          <button
            type="button"
            className={`stage-pin ${isActive ? 'active' : ''} ${quizWaitingForPick ? 'highlight' : ''}`}
            onClick={(e) => {
              e.stopPropagation();
              onSelect(id);
            }}
            aria-label={`${stage.number}: ${stage.shortName.en}`}
          >
            {stage.number}
          </button>
        </Html>
      )}
    </group>
  );
}

/** Shared hook computing smooth opacity/highlight for shells in cutaway mode */
function useShellProps(id: StageId) {
  const viewStyle = useTrainerStore((s) => s.viewStyle);
  const selectedStage = useTrainerStore((s) => s.selectedStage);
  const mode = useTrainerStore((s) => s.mode);
  const isCutaway = viewStyle === 'cutaway';
  const isHighlighted = mode === 'explore' && selectedStage === id;

  return {
    isCutaway,
    transparent: isCutaway,
    opacity: isCutaway ? 0.24 : 1,
    depthWrite: !isCutaway,
    emissive: isHighlighted ? '#0e9a98' : '#000000',
    emissiveIntensity: isHighlighted ? 0.14 : 0,
  };
}

/** Stage 1: Feed Hopper & Single Bucket Elevator */
function IntakeAssembly({ onSelect }: { onSelect: (id: StageId) => void }) {
  const shell = useShellProps('intake');
  const motors = useTrainerStore((s) => s.motors);
  const emergencyStop = useTrainerStore((s) => s.emergencyStop);
  const feedGatePct = useTrainerStore((s) => s.params.feedGatePct);
  const cupsRef = useRef<THREE.Group>(null);
  const gateRef = useRef<THREE.Mesh>(null);
  const decal1 = useMemo(() => createNumberDecalTexture(1), []);

  const running = !emergencyStop && motors.elevators;

  useFrame((_, delta) => {
    if (cupsRef.current && running) {
      cupsRef.current.children.forEach((child, i) => {
        const speed = 0.95;
        let y = child.position.y + delta * speed;
        if (y > 2.95) y = 0.35;
        child.position.y = y;
        child.position.z = i % 2 === 0 ? 0.08 : -0.08;
      });
    }
    if (gateRef.current) {
      const targetX = 2.02 + (feedGatePct / 100) * 0.24;
      gateRef.current.position.x = THREE.MathUtils.lerp(gateRef.current.position.x, targetX, delta * 8);
    }
  });

  return (
    <StageWrapper id="intake" onSelect={onSelect}>
      {/* Steel base skid under elevator */}
      <mesh position={[2.0, 0.08, -0.25]} castShadow receiveShadow>
        <boxGeometry args={[0.95, 0.16, 1.05]} />
        <meshStandardMaterial color={DARK_IRON} roughness={0.65} metalness={0.45} />
      </mesh>

      {/* Feed hopper funnel */}
      <mesh position={[2.22, 0.56, 0.1]} castShadow receiveShadow>
        <cylinderGeometry args={[0.48, 0.16, 0.62, 4]} />
        <meshStandardMaterial color={TEAL} roughness={0.38} metalness={0.18} {...shell} />
      </mesh>

      {/* Sliding feed gate plate */}
      <mesh ref={gateRef} position={[2.16, 0.38, 0.1]} castShadow>
        <boxGeometry args={[0.36, 0.03, 0.36]} />
        <meshStandardMaterial color="#e0a92b" roughness={0.4} metalness={0.35} />
      </mesh>

      {/* Vertical bucket elevator shaft */}
      <mesh position={[1.85, 1.72, -0.35]} castShadow receiveShadow>
        <boxGeometry args={[0.34, 3.15, 0.42]} />
        <meshStandardMaterial color={TEAL} roughness={0.42} metalness={0.18} {...shell} />
      </mesh>

      {/* Elevator head housing */}
      <mesh position={[1.85, 3.3, -0.35]} castShadow receiveShadow>
        <cylinderGeometry args={[0.24, 0.24, 0.36, 18]} />
        <meshStandardMaterial color={TEAL_DARK} roughness={0.4} metalness={0.25} {...shell} />
      </mesh>

      {/* Elevator drive motor */}
      <mesh position={[1.55, 3.28, -0.35]} rotation={[0, 0, Math.PI / 2]} castShadow>
        <cylinderGeometry args={[0.13, 0.13, 0.28, 16]} />
        <meshStandardMaterial color="#2f4b57" roughness={0.45} metalness={0.55} />
      </mesh>

      {/* Internal belt & moving cups */}
      <mesh position={[1.85, 1.72, -0.35]}>
        <boxGeometry args={[0.04, 2.95, 0.12]} />
        <meshStandardMaterial color={RUBBER} roughness={0.8} />
      </mesh>
      <group ref={cupsRef} position={[1.85, 0, -0.35]}>
        {Array.from({ length: 8 }).map((_, i) => (
          <mesh key={i} position={[0, 0.38 + i * 0.34, i % 2 === 0 ? 0.08 : -0.08]}>
            <boxGeometry args={[0.18, 0.11, 0.11]} />
            <meshStandardMaterial color="#d9a53d" roughness={0.35} metalness={0.45} />
          </mesh>
        ))}
      </group>

      {/* Cross chute from elevator top into Stage 2 cleaner */}
      <mesh position={[1.45, 3.05, -0.45]} rotation={[0, 0, 0.42]} castShadow>
        <boxGeometry args={[0.85, 0.18, 0.22]} />
        <meshStandardMaterial color={STEEL} roughness={0.3} metalness={0.7} />
      </mesh>

      {/* Number decal */}
      <mesh position={[1.85, 1.5, -0.13]}>
        <planeGeometry args={[0.22, 0.22]} />
        <meshBasicMaterial map={decal1} transparent />
      </mesh>
    </StageWrapper>
  );
}

/** Stage 2: Pre-Cleaner & Suction Destoner Tower */
function CleanerAssembly({ onSelect }: { onSelect: (id: StageId) => void }) {
  const shell = useShellProps('cleaner');
  const motors = useTrainerStore((s) => s.motors);
  const emergencyStop = useTrainerStore((s) => s.emergencyStop);
  const sieveRef = useRef<THREE.Mesh>(null);
  const decal2 = useMemo(() => createNumberDecalTexture(2), []);
  const running = !emergencyStop && motors.destoner;

  useFrame(({ clock }) => {
    if (sieveRef.current && running) {
      sieveRef.current.position.x = 0.95 + Math.sin(clock.elapsedTime * 28) * 0.025;
    }
  });

  return (
    <StageWrapper id="cleaner" onSelect={onSelect}>
      {/* Supporting steel legs */}
      {[-0.35, 0.35].map((dx) => (
        <mesh key={dx} position={[0.95 + dx, 0.95, -0.58]} castShadow receiveShadow>
          <boxGeometry args={[0.08, 1.9, 0.08]} />
          <meshStandardMaterial color={DARK_IRON} roughness={0.55} metalness={0.45} />
        </mesh>
      ))}

      {/* Main white destoner tower cabinet (matches photo rear white unit) */}
      <mesh position={[0.95, 2.42, -0.45]} castShadow receiveShadow>
        <boxGeometry args={[0.92, 1.35, 0.72]} />
        <meshStandardMaterial color={OFFWHITE} roughness={0.42} metalness={0.12} {...shell} />
      </mesh>

      {/* Teal crown hood */}
      <mesh position={[0.95, 3.16, -0.45]} castShadow>
        <boxGeometry args={[0.98, 0.16, 0.78]} />
        <meshStandardMaterial color={TEAL} roughness={0.38} metalness={0.2} {...shell} />
      </mesh>

      {/* Internal oscillating sieve & ribbed stone deck */}
      <mesh ref={sieveRef} position={[0.95, 2.55, -0.45]} rotation={[0, 0, -0.16]}>
        <boxGeometry args={[0.76, 0.06, 0.56]} />
        <meshStandardMaterial color="#8fa0a8" roughness={0.4} metalness={0.65} />
      </mesh>
      <mesh position={[0.95, 2.16, -0.45]} rotation={[0, 0, 0.14]}>
        <boxGeometry args={[0.74, 0.06, 0.54]} />
        <meshStandardMaterial color="#d98a12" roughness={0.45} metalness={0.3} />
      </mesh>

      {/* Twin inspection slots on front face */}
      {[-0.18, 0.18].map((dx) => (
        <mesh key={dx} position={[0.95 + dx, 2.4, -0.08]}>
          <boxGeometry args={[0.2, 0.42, 0.02]} />
          <meshStandardMaterial color="#a8c2cc" roughness={0.15} metalness={0.2} transparent opacity={0.55} />
        </mesh>
      ))}

      {/* Twin brushed stainless steel chutes dropping into husker hopper (distinctive feature in photo 2!) */}
      {[-0.08, 0.08].map((dx) => (
        <mesh
          key={dx}
          position={[0.95 + dx, 1.98, 0.16]}
          rotation={[0.45, 0, 0]}
          castShadow
        >
          <cylinderGeometry args={[0.06, 0.06, 0.78, 12]} />
          <meshStandardMaterial color="#cfd7db" roughness={0.22} metalness={0.85} />
        </mesh>
      ))}

      {/* Stone discharge chute (rear-right small spout) */}
      <mesh position={[1.45, 1.95, -0.58]} rotation={[0, 0, -0.6]} castShadow>
        <boxGeometry args={[0.38, 0.12, 0.16]} />
        <meshStandardMaterial color="#59656b" roughness={0.5} metalness={0.5} />
      </mesh>

      {/* Destoner motor */}
      <mesh position={[0.95, 2.95, -0.92]} rotation={[Math.PI / 2, 0, 0]} castShadow>
        <cylinderGeometry args={[0.14, 0.14, 0.28, 16]} />
        <meshStandardMaterial color="#2f4b57" roughness={0.45} metalness={0.55} />
      </mesh>

      {/* Number decal */}
      <mesh position={[0.95, 2.86, -0.08]}>
        <planeGeometry args={[0.22, 0.22]} />
        <meshBasicMaterial map={decal2} transparent />
      </mesh>
    </StageWrapper>
  );
}

/** Stage 3: Rubber-Roller Paddy Husker (Photo 2 right-center white housing) */
function HuskerAssembly({ onSelect }: { onSelect: (id: StageId) => void }) {
  const shell = useShellProps('husker');
  const motors = useTrainerStore((s) => s.motors);
  const emergencyStop = useTrainerStore((s) => s.emergencyStop);
  const rollerGapMm = useTrainerStore((s) => s.params.rollerGapMm);
  const rollARef = useRef<THREE.Mesh>(null);
  const rollBRef = useRef<THREE.Mesh>(null);
  const wheelRef = useRef<THREE.Group>(null);
  const decal3 = useMemo(() => createNumberDecalTexture(3), []);
  const running = !emergencyStop && motors.husker;

  useFrame((_, delta) => {
    if (running) {
      // Differential speed counter-rotation
      if (rollARef.current) rollARef.current.rotation.z += delta * 14.5;
      if (rollBRef.current) rollBRef.current.rotation.z -= delta * 10.2;
    }
    if (rollBRef.current) {
      // Visually animate gap narrowing/widening as trainee adjusts slider
      const visualOffset = 0.205 + (rollerGapMm - 0.5) * 0.095;
      rollBRef.current.position.x = THREE.MathUtils.lerp(rollBRef.current.position.x, visualOffset, delta * 8);
    }
    if (wheelRef.current) {
      wheelRef.current.rotation.z = -(rollerGapMm - 0.5) * Math.PI * 3;
    }
  });

  return (
    <StageWrapper id="husker" onSelect={onSelect}>
      {/* Teal base cabinet under husker */}
      <mesh position={[0.92, 0.45, 0.15]} castShadow receiveShadow>
        <boxGeometry args={[1.1, 0.9, 0.88]} />
        <meshStandardMaterial color={OFFWHITE} roughness={0.42} metalness={0.12} {...shell} />
      </mesh>
      {/* Teal cabinet front service door */}
      <mesh position={[0.92, 0.48, 0.6]} castShadow>
        <boxGeometry args={[0.78, 0.58, 0.04]} />
        <meshStandardMaterial color={TEAL} roughness={0.38} metalness={0.18} />
      </mesh>

      {/* Teal funnel hopper on top of husker */}
      <mesh position={[0.92, 1.72, 0.15]} castShadow receiveShadow>
        <cylinderGeometry args={[0.48, 0.22, 0.34, 4]} />
        <meshStandardMaterial color={TEAL} roughness={0.36} metalness={0.18} {...shell} />
      </mesh>

      {/* White curved husker chamber housing */}
      <mesh position={[0.92, 1.28, 0.15]} rotation={[Math.PI / 2, 0, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[0.44, 0.44, 0.68, 20]} />
        <meshStandardMaterial color={OFFWHITE} roughness={0.4} metalness={0.14} {...shell} />
      </mesh>

      {/* Internal twin counter-rotating 6-inch rubber rollers */}
      <group position={[0.82, 1.28, 0.15]}>
        <mesh ref={rollARef} position={[-0.16, 0, 0]} rotation={[Math.PI / 2, 0, 0]} castShadow>
          <cylinderGeometry args={[0.175, 0.175, 0.38, 24]} />
          <meshStandardMaterial color={RUBBER} roughness={0.82} metalness={0.08} />
        </mesh>
        <mesh ref={rollBRef} position={[0.23, 0, 0]} rotation={[Math.PI / 2, 0, 0]} castShadow>
          <cylinderGeometry args={[0.175, 0.175, 0.38, 24]} />
          <meshStandardMaterial color="#31373a" roughness={0.82} metalness={0.08} />
        </mesh>
        {/* Steel hubs */}
        <mesh position={[-0.16, 0, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.05, 0.05, 0.44, 12]} />
          <meshStandardMaterial color={STEEL} roughness={0.25} metalness={0.8} />
        </mesh>
      </group>

      {/* Distinctive blue tension spring (matches Photo 2!) */}
      <mesh position={[0.62, 1.38, 0.52]} rotation={[0, 0, Math.PI / 2]} castShadow>
        <cylinderGeometry args={[0.045, 0.045, 0.24, 12]} />
        <meshStandardMaterial color={SPRING_BLUE} roughness={0.35} metalness={0.4} />
      </mesh>

      {/* Chrome handwheels for roller gap & feed gate */}
      <group ref={wheelRef} position={[0.98, 1.36, 0.56]}>
        <mesh>
          <torusGeometry args={[0.11, 0.016, 10, 22]} />
          <meshStandardMaterial color="#d2d9dc" roughness={0.2} metalness={0.85} />
        </mesh>
        <mesh>
          <boxGeometry args={[0.21, 0.02, 0.02]} />
          <meshStandardMaterial color="#d2d9dc" roughness={0.2} metalness={0.85} />
        </mesh>
        <mesh rotation={[0, 0, Math.PI / 2]}>
          <boxGeometry args={[0.21, 0.02, 0.02]} />
          <meshStandardMaterial color="#d2d9dc" roughness={0.2} metalness={0.85} />
        </mesh>
      </group>
      <group position={[0.92, 1.06, 0.55]}>
        <mesh>
          <torusGeometry args={[0.085, 0.014, 10, 20]} />
          <meshStandardMaterial color="#d2d9dc" roughness={0.2} metalness={0.85} />
        </mesh>
      </group>

      {/* Teal belt guard linking husker to drive pulley */}
      <mesh position={[0.36, 1.32, 0.02]} rotation={[0, 0, 0.35]} castShadow>
        <boxGeometry args={[0.26, 0.58, 0.52]} />
        <meshStandardMaterial color={TEAL} roughness={0.38} metalness={0.2} {...shell} />
      </mesh>

      {/* Husk exhaust outlet duct to rear-right */}
      <mesh position={[1.45, 0.85, -0.25]} rotation={[0, 0, -0.35]} castShadow>
        <cylinderGeometry args={[0.12, 0.14, 0.9, 14]} />
        <meshStandardMaterial color={TEAL_DARK} roughness={0.4} metalness={0.25} {...shell} />
      </mesh>

      {/* 4 kW motor behind husker */}
      <mesh position={[0.92, 0.52, -0.58]} rotation={[0, 0, Math.PI / 2]} castShadow>
        <cylinderGeometry args={[0.18, 0.18, 0.44, 16]} />
        <meshStandardMaterial color="#2f4b57" roughness={0.45} metalness={0.55} />
      </mesh>

      {/* Number decal */}
      <mesh position={[1.34, 1.5, 0.44]}>
        <planeGeometry args={[0.2, 0.2]} />
        <meshBasicMaterial map={decal3} transparent />
      </mesh>
    </StageWrapper>
  );
}

/** Stage 4: Gravity Paddy Separator (Photo 2 angled white tray with clear windows) */
function SeparatorAssembly({ onSelect }: { onSelect: (id: StageId) => void }) {
  const shell = useShellProps('separator');
  const motors = useTrainerStore((s) => s.motors);
  const emergencyStop = useTrainerStore((s) => s.emergencyStop);
  const trayRef = useRef<THREE.Group>(null);
  const decal4 = useMemo(() => createNumberDecalTexture(4), []);
  const running = !emergencyStop && motors.separator;

  useFrame(({ clock }) => {
    if (trayRef.current && running) {
      trayRef.current.position.x = -0.82 + Math.sin(clock.elapsedTime * 20) * 0.032;
    }
  });

  return (
    <StageWrapper id="separator" onSelect={onSelect}>
      {/* Double bucket elevator rear linking Husker -> Separator & return loop */}
      <mesh position={[0.12, 1.92, -0.55]} castShadow receiveShadow>
        <boxGeometry args={[0.42, 2.75, 0.34]} />
        <meshStandardMaterial color={TEAL} roughness={0.4} metalness={0.2} {...shell} />
      </mesh>

      {/* Angled white reciprocating separator box */}
      <group ref={trayRef} position={[-0.82, 1.9, 0.2]} rotation={[0.18, 0, 0.24]}>
        <mesh castShadow receiveShadow>
          <boxGeometry args={[1.35, 0.62, 0.66]} />
          <meshStandardMaterial color={OFFWHITE} roughness={0.38} metalness={0.12} {...shell} />
        </mesh>

        {/* Internal staggered divider plates (clearly visible in X-Ray & windows!) */}
        {[-0.18, -0.06, 0.06, 0.18].map((dz) => (
          <mesh key={dz} position={[0, 0, dz]}>
            <boxGeometry args={[1.18, 0.04, 0.05]} />
            <meshStandardMaterial color="#b09152" roughness={0.45} metalness={0.3} />
          </mesh>
        ))}

        {/* Two clear glass viewing windows matching Photo 2! */}
        {[-0.32, 0.26].map((dx) => (
          <mesh key={dx} position={[dx, 0.08, 0.335]}>
            <boxGeometry args={[0.42, 0.24, 0.015]} />
            <meshStandardMaterial
              color="#cce3eb"
              roughness={0.08}
              metalness={0.1}
              transparent
              opacity={0.42}
            />
          </mesh>
        ))}

        {/* Black adjustment knobs on front */}
        {[-0.54, 0.56].map((dx) => (
          <mesh key={dx} position={[dx, -0.1, 0.36]} rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[0.055, 0.055, 0.05, 14]} />
            <meshStandardMaterial color="#1d2224" roughness={0.45} />
          </mesh>
        ))}
      </group>

      {/* Brown-rice return chute down into Stage 5 Whitener hopper */}
      <mesh position={[-0.95, 1.44, 0.2]} castShadow>
        <boxGeometry args={[0.46, 0.36, 0.44]} />
        <meshStandardMaterial color={STEEL} roughness={0.28} metalness={0.72} />
      </mesh>

      {/* Re-husking stainless return pipe from separator back to double elevator */}
      <mesh position={[-0.12, 2.38, -0.1]} rotation={[0, 0, -0.78]} castShadow>
        <cylinderGeometry args={[0.055, 0.055, 1.05, 12]} />
        <meshStandardMaterial color="#cfd7db" roughness={0.22} metalness={0.85} />
      </mesh>

      {/* Number decal */}
      <mesh position={[-1.42, 2.02, 0.54]}>
        <planeGeometry args={[0.2, 0.2]} />
        <meshBasicMaterial map={decal4} transparent />
      </mesh>
    </StageWrapper>
  );
}

/** Stage 5: Jet-Air Emery Roller Whitener (Photo 2 lower-left teal unit + brass nameplate) */
function WhitenerAssembly({ onSelect }: { onSelect: (id: StageId) => void }) {
  const shell = useShellProps('whitener');
  const motors = useTrainerStore((s) => s.motors);
  const emergencyStop = useTrainerStore((s) => s.emergencyStop);
  const telemetry = useTrainerStore((s) => s.telemetry);
  const pressure = useTrainerStore((s) => s.params.whitenerPressurePct);
  const airSuction = useTrainerStore((s) => s.params.airSuctionPct);

  const emeryRef = useRef<THREE.Mesh>(null);
  const airRef = useRef<THREE.Mesh>(null);
  const leverRef = useRef<THREE.Mesh>(null);

  const nameplateTex = useMemo(() => createNameplateTexture(), []);
  const lowFlowTex = useMemo(() => createLowFlowTexture(), []);
  const decal5 = useMemo(() => createNumberDecalTexture(5), []);
  const screenTex = useMemo(() => createScreenTexture(), []);
  const emeryTex = useMemo(() => createEmeryTexture(), []);

  const running = !emergencyStop && motors.whitener;

  useFrame(({ clock }, delta) => {
    if (emeryRef.current && running) {
      emeryRef.current.rotation.z -= delta * 20;
    }
    if (airRef.current) {
      const pulse = running ? 0.2 + (airSuction / 100) * 0.45 + Math.sin(clock.elapsedTime * 12) * 0.06 : 0;
      (airRef.current.material as THREE.MeshBasicMaterial).opacity = pulse;
    }
    if (leverRef.current) {
      leverRef.current.rotation.z = -0.35 + (pressure / 100) * 0.9;
    }
  });

  // Glow warm red/orange if overloaded
  const overloadEmissive = telemetry.overloaded ? '#d43728' : shell.emissive;
  const overloadIntensity = telemetry.overloaded ? 0.28 : shell.emissiveIntensity;

  return (
    <StageWrapper id="whitener" onSelect={onSelect}>
      {/* White structural lower base frame */}
      <mesh position={[-0.95, 0.32, 0.15]} castShadow receiveShadow>
        <boxGeometry args={[1.65, 0.64, 0.92]} />
        <meshStandardMaterial color={OFFWHITE} roughness={0.44} metalness={0.12} {...shell} />
      </mesh>

      {/* Main teal upper milling housing (matches Photo 2!) */}
      <mesh position={[-0.95, 0.96, 0.15]} castShadow receiveShadow>
        <boxGeometry args={[1.58, 0.66, 0.86]} />
        <meshStandardMaterial
          color={TEAL}
          roughness={0.36}
          metalness={0.18}
          transparent={shell.transparent}
          opacity={shell.opacity}
          depthWrite={shell.depthWrite}
          emissive={overloadEmissive}
          emissiveIntensity={overloadIntensity}
        />
      </mesh>

      {/* Teal curved front service door */}
      <mesh position={[-0.95, 0.42, 0.62]} castShadow>
        <boxGeometry args={[1.05, 0.42, 0.05]} />
        <meshStandardMaterial color={TEAL} roughness={0.38} metalness={0.2} {...shell} />
      </mesh>
      {/* Door handle */}
      <mesh position={[-0.95, 0.42, 0.66]} rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[0.028, 0.028, 0.05, 10]} />
        <meshStandardMaterial color="#d2d9dc" roughness={0.2} metalness={0.85} />
      </mesh>

      {/* Brass white-label nameplate mounted right on front-right teal panel */}
      <mesh position={[-0.54, 1.06, 0.59]} castShadow>
        <planeGeometry args={[0.56, 0.33]} />
        <meshStandardMaterial map={nameplateTex} roughness={0.35} metalness={0.45} />
      </mesh>

      {/* Yellow LOW FLOW arrow sticker */}
      <mesh position={[-0.54, 0.78, 0.592]}>
        <planeGeometry args={[0.16, 0.16]} />
        <meshBasicMaterial map={lowFlowTex} />
      </mesh>

      {/* Number decal 5 */}
      <mesh position={[-0.24, 0.84, 0.592]}>
        <planeGeometry args={[0.18, 0.18]} />
        <meshBasicMaterial map={decal5} transparent />
      </mesh>

      {/* Pressure gate lever handle */}
      <mesh ref={leverRef} position={[-1.42, 1.04, 0.61]}>
        <boxGeometry args={[0.24, 0.036, 0.036]} />
        <meshStandardMaterial color="#1f2629" roughness={0.45} />
      </mesh>

      {/* Internal perforated steel bran screen */}
      <mesh position={[-0.95, 0.96, 0.15]} rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[0.24, 0.24, 0.84, 24, 1, true]} />
        <meshStandardMaterial
          map={screenTex}
          roughness={0.4}
          metalness={0.65}
          side={THREE.DoubleSide}
          transparent
          opacity={shell.isCutaway ? 0.55 : 0.9}
        />
      </mesh>

      {/* Internal spinning abrasive emery roller (Ø150×400 proportional) */}
      <mesh ref={emeryRef} position={[-0.95, 0.96, 0.15]} rotation={[0, 0, Math.PI / 2]} castShadow>
        <cylinderGeometry args={[0.155, 0.155, 0.82, 24]} />
        <meshStandardMaterial map={emeryTex} roughness={0.85} metalness={0.18} />
      </mesh>

      {/* Animated jet-air cooling stream inside whitener */}
      <mesh ref={airRef} position={[-0.95, 0.96, 0.15]} rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[0.2, 0.2, 0.86, 16, 1, true]} />
        <meshBasicMaterial color="#3bd6f5" transparent opacity={0.3} side={THREE.DoubleSide} />
      </mesh>

      {/* Heavy 15 kW electric motor mounted behind whitener */}
      <mesh position={[-0.95, 0.44, -0.58]} rotation={[0, 0, Math.PI / 2]} castShadow>
        <cylinderGeometry args={[0.24, 0.24, 0.62, 18]} />
        <meshStandardMaterial color="#214654" roughness={0.45} metalness={0.58} />
      </mesh>
    </StageWrapper>
  );
}

/** Stage 6: Rice Grader Sifter & Cyclone Bran Collector */
function GraderAssembly({ onSelect }: { onSelect: (id: StageId) => void }) {
  const shell = useShellProps('grader');
  const motors = useTrainerStore((s) => s.motors);
  const emergencyStop = useTrainerStore((s) => s.emergencyStop);
  const fanRef = useRef<THREE.Mesh>(null);
  const sifterRef = useRef<THREE.Group>(null);
  const decal6 = useMemo(() => createNumberDecalTexture(6), []);
  const runningFan = !emergencyStop && motors.fan;
  const runningGrader = !emergencyStop && motors.grader;

  useFrame(({ clock }, delta) => {
    if (fanRef.current && runningFan) {
      fanRef.current.rotation.z += delta * 24;
    }
    if (sifterRef.current && runningGrader) {
      sifterRef.current.position.z = 0.25 + Math.sin(clock.elapsedTime * 22) * 0.018;
    }
  });

  return (
    <StageWrapper id="grader" onSelect={onSelect}>
      {/* Compact grader sifter box on left end of whitener */}
      <group ref={sifterRef} position={[-2.18, 0.62, 0.25]}>
        <mesh castShadow receiveShadow>
          <boxGeometry args={[0.72, 0.56, 0.72]} />
          <meshStandardMaterial color={OFFWHITE} roughness={0.42} metalness={0.14} {...shell} />
        </mesh>
        {/* Perforated grader screen inside */}
        <mesh position={[0, 0.04, 0]} rotation={[0.15, 0, 0]}>
          <boxGeometry args={[0.62, 0.03, 0.56]} />
          <meshStandardMaterial color="#8d9ca3" roughness={0.35} metalness={0.7} />
        </mesh>
        {/* Whole white rice discharge chute */}
        <mesh position={[-0.08, -0.22, 0.44]} rotation={[0.5, 0, 0]} castShadow>
          <boxGeometry args={[0.24, 0.14, 0.34]} />
          <meshStandardMaterial color={STEEL} roughness={0.28} metalness={0.72} />
        </mesh>
        {/* Broken rice side chute */}
        <mesh position={[-0.44, -0.18, 0.0]} rotation={[0, 0, 0.45]} castShadow>
          <boxGeometry args={[0.24, 0.12, 0.24]} />
          <meshStandardMaterial color="#c97f0e" roughness={0.45} metalness={0.35} />
        </mesh>
      </group>

      {/* Support stand under grader */}
      <mesh position={[-2.18, 0.18, 0.25]} castShadow receiveShadow>
        <boxGeometry args={[0.62, 0.36, 0.62]} />
        <meshStandardMaterial color={DARK_IRON} roughness={0.6} metalness={0.45} />
      </mesh>

      {/* Centrifugal suction fan housing (TF32A) */}
      <group position={[-2.05, 1.55, -0.58]}>
        <mesh rotation={[Math.PI / 2, 0, 0]} castShadow>
          <cylinderGeometry args={[0.36, 0.36, 0.26, 20]} />
          <meshStandardMaterial color={TEAL_DARK} roughness={0.4} metalness={0.3} {...shell} />
        </mesh>
        <mesh ref={fanRef} rotation={[Math.PI / 2, 0, 0]}>
          <boxGeometry args={[0.54, 0.08, 0.14]} />
          <meshStandardMaterial color="#d2d9dc" roughness={0.3} metalness={0.75} />
        </mesh>
      </group>

      {/* Bran duct pipe connecting whitener suction hood -> centrifugal fan -> cyclone */}
      <mesh position={[-1.55, 1.28, -0.45]} rotation={[0, 0, -0.55]} castShadow>
        <cylinderGeometry args={[0.1, 0.1, 1.15, 12]} />
        <meshStandardMaterial color="#588e94" roughness={0.42} metalness={0.4} {...shell} />
      </mesh>

      {/* Cyclone bran collector cone */}
      <group position={[-2.62, 1.85, -0.58]}>
        <mesh position={[0, 0.38, 0]} castShadow>
          <cylinderGeometry args={[0.32, 0.32, 0.56, 20]} />
          <meshStandardMaterial color={TEAL} roughness={0.38} metalness={0.22} {...shell} />
        </mesh>
        <mesh position={[0, -0.32, 0]} castShadow>
          <cylinderGeometry args={[0.32, 0.09, 0.86, 20]} />
          <meshStandardMaterial color={TEAL} roughness={0.38} metalness={0.22} {...shell} />
        </mesh>
        {/* Exhaust stack */}
        <mesh position={[0, 0.84, 0]} castShadow>
          <cylinderGeometry args={[0.11, 0.11, 0.42, 14]} />
          <meshStandardMaterial color={STEEL} roughness={0.3} metalness={0.7} />
        </mesh>
        {/* Bran collection bag underneath */}
        <mesh position={[0, -1.06, 0]} scale={[1, 0.9, 1]} castShadow receiveShadow>
          <sphereGeometry args={[0.25, 14, 12]} />
          <meshStandardMaterial color="#d2be96" roughness={0.95} />
        </mesh>
      </group>

      {/* Number decal */}
      <mesh position={[-2.62, 2.24, -0.25]}>
        <planeGeometry args={[0.2, 0.2]} />
        <meshBasicMaterial map={decal6} transparent />
      </mesh>
    </StageWrapper>
  );
}

/** Interactive 3D Control Console sitting between Husker and Whitener (exact spot in Photo 2!) */
export function ControlPanel3D() {
  const emergencyStop = useTrainerStore((s) => s.emergencyStop);
  const toggleEmergencyStop = useTrainerStore((s) => s.toggleEmergencyStop);
  const telemetry = useTrainerStore((s) => s.telemetry);
  const startAllMotors = useTrainerStore((s) => s.startAllMotors);
  const stopAllMotors = useTrainerStore((s) => s.stopAllMotors);

  return (
    <group position={[0.04, 1.08, 0.46]} rotation={[-0.28, 0, 0]}>
      {/* Teal sloped control cabinet */}
      <mesh castShadow receiveShadow>
        <boxGeometry args={[0.68, 0.34, 0.42]} />
        <meshStandardMaterial color={TEAL} roughness={0.36} metalness={0.22} />
      </mesh>

      {/* Dark LED meter windows */}
      {[-0.18, 0.18].map((dx) => (
        <mesh key={dx} position={[dx, 0.08, 0.215]}>
          <planeGeometry args={[0.22, 0.09]} />
          <meshBasicMaterial color="#141819" />
        </mesh>
      ))}
      {/* Glowing LED bar inside meters */}
      <mesh position={[-0.18, 0.08, 0.218]}>
        <planeGeometry args={[0.14 * Math.min(1, telemetry.whitenerAmps / 28 + 0.12), 0.032]} />
        <meshBasicMaterial color={telemetry.overloaded ? '#ff3326' : '#ff6a33'} />
      </mesh>
      <mesh position={[0.18, 0.08, 0.218]}>
        <planeGeometry args={[0.14 * Math.min(1, telemetry.huskerAmps / 8 + 0.12), 0.032]} />
        <meshBasicMaterial color="#ff5533" />
      </mesh>

      {/* Clickable Red Mushroom Emergency Stop Button */}
      <group
        position={[0, 0.06, 0.23]}
        onClick={(e) => {
          e.stopPropagation();
          toggleEmergencyStop();
        }}
      >
        <mesh rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.062, 0.062, 0.02, 16]} />
          <meshStandardMaterial color="#f5d242" roughness={0.35} />
        </mesh>
        <mesh position={[0, 0, emergencyStop ? 0.014 : 0.036]} rotation={[Math.PI / 2, 0, 0]} castShadow>
          <cylinderGeometry args={[0.048, 0.04, 0.034, 18]} />
          <meshStandardMaterial color={emergencyStop ? '#961f16' : '#e03527'} roughness={0.3} />
        </mesh>
      </group>

      {/* Green Start & Black Stop switches */}
      <mesh
        position={[-0.18, -0.07, 0.22]}
        rotation={[Math.PI / 2, 0, 0]}
        onClick={(e) => {
          e.stopPropagation();
          startAllMotors();
        }}
      >
        <cylinderGeometry args={[0.03, 0.03, 0.025, 14]} />
        <meshStandardMaterial color="#1ea861" roughness={0.35} />
      </mesh>
      <mesh
        position={[0.18, -0.07, 0.22]}
        rotation={[Math.PI / 2, 0, 0]}
        onClick={(e) => {
          e.stopPropagation();
          stopAllMotors();
        }}
      >
        <cylinderGeometry args={[0.03, 0.03, 0.025, 14]} />
        <meshStandardMaterial color="#1d2224" roughness={0.45} />
      </mesh>
    </group>
  );
}

/** Complete machine group combining all 6 assemblies + central frame */
export function RiceMillAssemblies({ onSelectStage }: { onSelectStage: (id: StageId) => void }) {
  return (
    <group>
      {/* Heavy connecting center pedestal between Husker & Whitener */}
      <mesh position={[0.04, 0.45, 0.1]} castShadow receiveShadow>
        <boxGeometry args={[0.68, 0.9, 0.84]} />
        <meshStandardMaterial color={OFFWHITE} roughness={0.44} metalness={0.14} />
      </mesh>

      <IntakeAssembly onSelect={onSelectStage} />
      <CleanerAssembly onSelect={onSelectStage} />
      <HuskerAssembly onSelect={onSelectStage} />
      <SeparatorAssembly onSelect={onSelectStage} />
      <WhitenerAssembly onSelect={onSelectStage} />
      <GraderAssembly onSelect={onSelectStage} />
      <ControlPanel3D />
    </group>
  );
}
