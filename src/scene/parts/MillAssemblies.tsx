import { Html } from '@react-three/drei';
import { useFrame, type ThreeEvent } from '@react-three/fiber';
import { useEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import { STAGES } from '../../data/machineSpec';
import { useTrainerStore } from '../../store/useTrainerStore';
import type { StageId } from '../../types';
import {
  createArchPedestalGeo,
  createBeltGuardGeo,
  createBeveledBoxGeo,
  createCorrugatedHoseGeo,
  createHelixSpringGeo,
  createHuskerHousingGeo,
  createPipeGeo,
} from '../geometry';
import {
  createBrushedMetalTexture,
  createDirectionScaleTexture,
  createEmeryTexture,
  createGrainWindowTexture,
  createLowFlowTexture,
  createNameplateTexture,
  createNumberDecalTexture,
  createPowderCoatBump,
  createRubberBumpTexture,
  createScreenTexture,
  createWarningDecalTexture,
  drawLedMeter,
} from '../textures';

const TEAL = '#0b9391';
const TEAL_DARK = '#076b69';
const OFFWHITE = '#eef1f0';
const STEEL = '#cbd4d8';
const DARK_IRON = '#263034';
const MOTOR_BLUE = '#1e4254';
const RUBBER = '#1f2326';
const SPRING_BLUE = '#1c63c9';
const BOLT_ZINC = '#c2bc9d';
const HOSE_GREEN = '#1d9e59';

interface SharedMaps {
  coatBump: THREE.CanvasTexture;
  brushed: THREE.CanvasTexture;
  rubberBump: THREE.CanvasTexture;
  warningDecal: THREE.CanvasTexture;
  scaleDecal: THREE.CanvasTexture;
  grainWin: THREE.CanvasTexture;
}

interface ShellState {
  isCutaway: boolean;
  emissive: string;
  emissiveIntensity: number;
}

/** Shared state for outer housing shells (solid PBR vs. true transparent X-Ray) */
function useShellProps(id: StageId): ShellState {
  const viewStyle = useTrainerStore((s) => s.viewStyle);
  const selectedStage = useTrainerStore((s) => s.selectedStage);
  const mode = useTrainerStore((s) => s.mode);
  const isCutaway = viewStyle === 'cutaway';
  const isHighlighted = mode === 'explore' && selectedStage === id;

  return {
    isCutaway,
    emissive: isHighlighted ? '#0b9391' : '#000000',
    emissiveIntensity: isHighlighted ? 0.14 : 0,
  };
}

/**
 * Switches cleanly between glossy opaque PBR (Solid) and a separate keyed
 * transparent material (X-Ray) so Three.js always recompiles the WebGL shader.
 */
function ShellMat({
  shell,
  color,
  bumpMap,
  bumpScale,
  roughness = 0.34,
  metalness = 0.18,
  clearcoat = 0.32,
  clearcoatRoughness = 0.26,
  emissive,
  emissiveIntensity,
}: {
  shell: ShellState;
  color: string;
  bumpMap?: THREE.Texture;
  bumpScale?: number;
  roughness?: number;
  metalness?: number;
  clearcoat?: number;
  clearcoatRoughness?: number;
  emissive?: string;
  emissiveIntensity?: number;
}) {
  if (shell.isCutaway) {
    return (
      <meshStandardMaterial
        key="xray"
        color={color}
        transparent
        opacity={0.14}
        roughness={0.25}
        metalness={0.1}
        depthWrite={false}
        emissive={emissive ?? shell.emissive}
        emissiveIntensity={emissiveIntensity ?? 0.06}
      />
    );
  }
  return (
    <meshPhysicalMaterial
      key="solid"
      color={color}
      bumpMap={bumpMap}
      bumpScale={bumpScale}
      roughness={roughness}
      metalness={metalness}
      clearcoat={clearcoat}
      clearcoatRoughness={clearcoatRoughness}
      emissive={emissive ?? shell.emissive}
      emissiveIntensity={emissiveIntensity ?? shell.emissiveIntensity}
    />
  );
}

/** Industrial spoked chrome handwheel with central hub nut and spinning black grip */
function SpokedHandwheel({
  position,
  radius = 0.11,
  rotationZ = 0,
  wheelRef,
}: {
  position: [number, number, number];
  radius?: number;
  rotationZ?: number;
  wheelRef?: React.RefObject<THREE.Group | null>;
}) {
  return (
    <group ref={wheelRef} position={position} rotation={[0, 0, rotationZ]}>
      <mesh castShadow>
        <torusGeometry args={[radius, radius * 0.135, 12, 28]} />
        <meshStandardMaterial color="#d8e0e4" roughness={0.18} metalness={0.92} />
      </mesh>
      {[0, (Math.PI * 2) / 3, (Math.PI * 4) / 3].map((ang, i) => (
        <mesh
          key={i}
          position={[Math.cos(ang) * radius * 0.48, Math.sin(ang) * radius * 0.48, 0]}
          rotation={[0, 0, ang]}
          castShadow
        >
          <boxGeometry args={[radius * 0.94, radius * 0.13, radius * 0.13]} />
          <meshStandardMaterial color="#cfd7dc" roughness={0.22} metalness={0.9} />
        </mesh>
      ))}
      {/* Center chrome boss & brass lock nut */}
      <mesh rotation={[Math.PI / 2, 0, 0]} castShadow>
        <cylinderGeometry args={[radius * 0.24, radius * 0.27, radius * 0.36, 16]} />
        <meshStandardMaterial color="#bcc6cb" roughness={0.24} metalness={0.88} />
      </mesh>
      <mesh position={[0, 0, radius * 0.22]} rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[radius * 0.12, radius * 0.12, radius * 0.14, 6]} />
        <meshStandardMaterial color={BOLT_ZINC} roughness={0.32} metalness={0.82} />
      </mesh>
      {/* Offset spinning handle knob */}
      <mesh position={[radius, 0, radius * 0.34]} rotation={[Math.PI / 2, 0, 0]} castShadow>
        <cylinderGeometry args={[radius * 0.11, radius * 0.095, radius * 0.56, 12]} />
        <meshStandardMaterial color="#1d2224" roughness={0.5} />
      </mesh>
    </group>
  );
}

/** Realistic finned 3-phase industrial electric motor with junction box & feet */
function FinnedMotor({
  position,
  rotation = [0, 0, Math.PI / 2],
  radius = 0.18,
  length = 0.46,
}: {
  position: [number, number, number];
  rotation?: [number, number, number];
  radius?: number;
  length?: number;
}) {
  const finCount = 8;
  return (
    <group position={position} rotation={rotation}>
      {/* Stator body */}
      <mesh castShadow receiveShadow>
        <cylinderGeometry args={[radius, radius, length, 24]} />
        <meshStandardMaterial color={MOTOR_BLUE} roughness={0.36} metalness={0.62} />
      </mesh>
      {/* Cooling fins */}
      {Array.from({ length: finCount }).map((_, i) => (
        <mesh key={i} position={[0, (i / (finCount - 1) - 0.5) * (length * 0.72), 0]} castShadow>
          <cylinderGeometry args={[radius * 1.11, radius * 1.11, 0.014, 24]} />
          <meshStandardMaterial color={MOTOR_BLUE} roughness={0.38} metalness={0.64} />
        </mesh>
      ))}
      {/* End bells */}
      {[-1, 1].map((s) => (
        <mesh key={s} position={[0, s * length * 0.52, 0]} castShadow>
          <cylinderGeometry args={[radius * 0.94, radius * 0.76, length * 0.16, 20]} />
          <meshStandardMaterial color="#1a3745" roughness={0.38} metalness={0.62} />
        </mesh>
      ))}
      {/* Terminal junction box */}
      <mesh position={[radius * 1.05, 0, 0]} castShadow>
        <boxGeometry args={[radius * 0.52, length * 0.34, radius * 0.62]} />
        <meshStandardMaterial color="#16313e" roughness={0.4} metalness={0.58} />
      </mesh>
      {/* Drive pulley stub */}
      <mesh position={[0, length * 0.66, 0]}>
        <cylinderGeometry args={[radius * 0.38, radius * 0.38, length * 0.14, 18]} />
        <meshStandardMaterial color="#8f9ca2" roughness={0.3} metalness={0.85} />
      </mesh>
    </group>
  );
}

/** Small hex bolt head with washer */
function HexBolt({
  position,
  rotation = [Math.PI / 2, 0, 0],
  scale = 1,
  color = BOLT_ZINC,
}: {
  position: [number, number, number];
  rotation?: [number, number, number];
  scale?: number;
  color?: string;
}) {
  return (
    <group position={position} rotation={rotation} scale={scale}>
      <mesh>
        <cylinderGeometry args={[0.022, 0.022, 0.008, 12]} />
        <meshStandardMaterial color="#9ea8ad" roughness={0.3} metalness={0.85} />
      </mesh>
      <mesh position={[0, 0.011, 0]}>
        <cylinderGeometry args={[0.015, 0.015, 0.016, 6]} />
        <meshStandardMaterial color={color} roughness={0.28} metalness={0.86} />
      </mesh>
    </group>
  );
}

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
    if (viewStyle === 'exploded') targetVec.set(...stage.explodeOffset);
    else targetVec.set(0, 0, 0);
    groupRef.current.position.lerp(targetVec, Math.min(1, delta * 5.5));
  });

  const handleClick = (e: ThreeEvent<MouseEvent>) => {
    // Ignore pointer releases that were actually drag-rotations (touch or mouse)
    if (e.delta > 6) return;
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

/** Stage 1: Feed Hopper & Single Bucket Elevator */
function IntakeAssembly({
  onSelect,
  maps,
}: {
  onSelect: (id: StageId) => void;
  maps: SharedMaps;
}) {
  const shell = useShellProps('intake');
  const motors = useTrainerStore((s) => s.motors);
  const emergencyStop = useTrainerStore((s) => s.emergencyStop);
  const feedGatePct = useTrainerStore((s) => s.params.feedGatePct);
  const cupsRef = useRef<THREE.Group>(null);
  const gateRef = useRef<THREE.Mesh>(null);
  const decal1 = useMemo(() => createNumberDecalTexture(1), []);
  const shaftGeo = useMemo(() => createBeveledBoxGeo(0.36, 3.16, 0.44, 0.03, 0.014), []);
  const topChuteGeo = useMemo(
    () =>
      createPipeGeo(
        [
          new THREE.Vector3(1.85, 3.2, -0.35),
          new THREE.Vector3(1.52, 3.04, -0.38),
          new THREE.Vector3(1.18, 2.94, -0.45),
        ],
        0.095,
        20
      ),
    []
  );

  const running = !emergencyStop && motors.elevators;

  useFrame((_, delta) => {
    if (cupsRef.current && running) {
      cupsRef.current.children.forEach((child, i) => {
        let y = child.position.y + delta * 0.95;
        if (y > 3.0) y = 0.35;
        child.position.y = y;
        child.position.z = i % 2 === 0 ? 0.09 : -0.09;
      });
    }
    if (gateRef.current) {
      const targetX = 2.04 + (feedGatePct / 100) * 0.24;
      gateRef.current.position.x = THREE.MathUtils.lerp(gateRef.current.position.x, targetX, delta * 8);
    }
  });

  return (
    <StageWrapper id="intake" onSelect={onSelect}>
      {/* Bolted heavy steel base skid */}
      <mesh position={[2.02, 0.07, -0.22]} castShadow receiveShadow>
        <boxGeometry args={[0.98, 0.14, 1.08]} />
        <meshStandardMaterial color={DARK_IRON} roughness={0.6} metalness={0.55} />
      </mesh>
      {[
        [1.62, 0.145, 0.24],
        [2.42, 0.145, 0.24],
        [1.62, 0.145, -0.68],
        [2.42, 0.145, -0.68],
      ].map((p, i) => (
        <HexBolt key={i} position={p as [number, number, number]} rotation={[0, 0, 0]} scale={1.15} />
      ))}

      {/* Flared hopper funnel with rolled lip */}
      <mesh position={[2.24, 0.56, 0.1]} rotation={[0, Math.PI / 4, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[0.52, 0.17, 0.62, 4]} />
        <ShellMat shell={shell} color={TEAL} bumpMap={maps.coatBump} bumpScale={0.004} roughness={0.34} metalness={0.18} clearcoat={0.35} clearcoatRoughness={0.28} />
      </mesh>
      {/* Rolled rim trim on hopper */}
      <mesh position={[2.24, 0.87, 0.1]} rotation={[Math.PI / 2, 0, 0]}>
        <boxGeometry args={[0.76, 0.76, 0.036]} />
        <ShellMat shell={shell} color={TEAL_DARK} roughness={0.36} metalness={0.25} />
      </mesh>

      {/* Sliding feed gate handle & plate */}
      <mesh ref={gateRef} position={[2.16, 0.36, 0.1]} castShadow>
        <boxGeometry args={[0.38, 0.028, 0.36]} />
        <meshStandardMaterial color="#e0a92b" roughness={0.36} metalness={0.45} />
      </mesh>

      {/* Beveled vertical bucket elevator shaft + flange ribs */}
      <mesh geometry={shaftGeo} position={[1.85, 1.72, -0.35]} castShadow receiveShadow>
        <ShellMat shell={shell} color={TEAL} bumpMap={maps.coatBump} bumpScale={0.004} roughness={0.34} metalness={0.2} clearcoat={0.32} />
      </mesh>
      {[0.75, 1.55, 2.35, 3.05].map((y) => (
        <mesh key={y} position={[1.85, y, -0.35]} castShadow>
          <boxGeometry args={[0.41, 0.032, 0.49]} />
          <ShellMat shell={shell} color={TEAL_DARK} roughness={0.38} metalness={0.32} />
        </mesh>
      ))}

      {/* Elevator rounded head housing & motor */}
      <mesh position={[1.85, 3.3, -0.35]} rotation={[Math.PI / 2, 0, 0]} castShadow>
        <cylinderGeometry args={[0.25, 0.25, 0.42, 24]} />
        <ShellMat shell={shell} color={TEAL_DARK} roughness={0.34} metalness={0.28} clearcoat={0.3} />
      </mesh>
      <FinnedMotor position={[1.52, 3.28, -0.35]} radius={0.12} length={0.28} />

      {/* Internal belt & cups (seen in X-Ray!) */}
      <mesh position={[1.85, 1.74, -0.35]}>
        <boxGeometry args={[0.045, 2.95, 0.14]} />
        <meshStandardMaterial color={RUBBER} roughness={0.85} />
      </mesh>
      <group ref={cupsRef} position={[1.85, 0, -0.35]}>
        {Array.from({ length: 8 }).map((_, i) => (
          <mesh key={i} position={[0, 0.38 + i * 0.34, i % 2 === 0 ? 0.09 : -0.09]}>
            <boxGeometry args={[0.19, 0.1, 0.11]} />
            <meshStandardMaterial color="#e0a92b" roughness={0.32} metalness={0.5} />
          </mesh>
        ))}
      </group>

      {/* Brushed stainless curved chute into cleaner */}
      <mesh geometry={topChuteGeo} castShadow>
        <meshStandardMaterial map={maps.brushed} color={STEEL} roughness={0.22} metalness={0.9} />
      </mesh>

      {/* Number decal */}
      <mesh position={[1.85, 1.25, -0.12]}>
        <planeGeometry args={[0.22, 0.22]} />
        <meshBasicMaterial map={decal1} transparent />
      </mesh>
    </StageWrapper>
  );
}

/** Stage 2: Pre-Cleaner & Suction Destoner Tower (Photo 2 tall white unit + twin chrome curved chutes!) */
function CleanerAssembly({
  onSelect,
  maps,
}: {
  onSelect: (id: StageId) => void;
  maps: SharedMaps;
}) {
  const shell = useShellProps('cleaner');
  const motors = useTrainerStore((s) => s.motors);
  const emergencyStop = useTrainerStore((s) => s.emergencyStop);
  const sieveRef = useRef<THREE.Mesh>(null);
  const decal2 = useMemo(() => createNumberDecalTexture(2), []);
  const cabinetGeo = useMemo(() => createBeveledBoxGeo(0.88, 1.48, 0.74, 0.035, 0.016), []);
  const twinPipeLeftGeo = useMemo(
    () =>
      createPipeGeo(
        [
          new THREE.Vector3(0.86, 2.75, -0.04),
          new THREE.Vector3(0.86, 2.42, 0.14),
          new THREE.Vector3(0.84, 2.15, 0.28),
          new THREE.Vector3(0.84, 1.94, 0.28),
        ],
        0.056,
        24
      ),
    []
  );
  const twinPipeRightGeo = useMemo(
    () =>
      createPipeGeo(
        [
          new THREE.Vector3(1.01, 2.75, -0.04),
          new THREE.Vector3(1.01, 2.42, 0.14),
          new THREE.Vector3(0.99, 2.15, 0.28),
          new THREE.Vector3(0.99, 1.94, 0.28),
        ],
        0.056,
        24
      ),
    []
  );
  const running = !emergencyStop && motors.destoner;

  useFrame(({ clock }) => {
    if (sieveRef.current && running) {
      sieveRef.current.position.x = 0.94 + Math.sin(clock.elapsedTime * 28) * 0.024;
    }
  });

  return (
    <StageWrapper id="cleaner" onSelect={onSelect}>
      {/* Steel supporting legs with gusset braces */}
      {[-0.36, 0.36].map((dx) => (
        <mesh key={dx} position={[0.94 + dx, 0.96, -0.58]} castShadow receiveShadow>
          <boxGeometry args={[0.085, 1.92, 0.085]} />
          <meshStandardMaterial color={DARK_IRON} roughness={0.55} metalness={0.55} />
        </mesh>
      ))}

      {/* Tall white beveled destoner tower cabinet */}
      <mesh geometry={cabinetGeo} position={[0.94, 2.48, -0.45]} castShadow receiveShadow>
        <ShellMat shell={shell} color={OFFWHITE} bumpMap={maps.coatBump} bumpScale={0.003} roughness={0.34} metalness={0.1} clearcoat={0.28} />
      </mesh>
      {/* Rear teal cyclone cylinder peeking behind cleaner (seen in Photo 2!) */}
      <mesh position={[1.38, 2.48, -0.78]} castShadow>
        <cylinderGeometry args={[0.26, 0.26, 1.15, 22]} />
        <ShellMat shell={shell} color={OFFWHITE} roughness={0.36} metalness={0.15} clearcoat={0.22} />
      </mesh>
      {/* Blue horizontal overhead duct (distinctive accent in Photo 2 background!) */}
      <mesh position={[-0.35, 3.06, -0.92]} rotation={[0, 0, Math.PI / 2]} castShadow>
        <cylinderGeometry args={[0.14, 0.14, 2.3, 18]} />
        <ShellMat shell={shell} color="#1f6ca6" roughness={0.36} metalness={0.32} />
      </mesh>

      {/* Teal crown cap */}
      <mesh position={[0.94, 3.26, -0.45]} castShadow>
        <boxGeometry args={[0.96, 0.12, 0.8]} />
        <ShellMat shell={shell} color={TEAL} roughness={0.34} metalness={0.2} clearcoat={0.3} />
      </mesh>

      {/* Twin vertical recessed sight-glass windows (exact match to Photo 2!) */}
      {!shell.isCutaway && [-0.18, 0.18].map((dx) => (
        <group key={dx} position={[0.94 + dx, 2.18, -0.072]}>
          <mesh>
            <boxGeometry args={[0.2, 0.44, 0.025]} />
            <meshStandardMaterial color="#b7c1c5" roughness={0.35} metalness={0.6} />
          </mesh>
          <mesh position={[0, 0, 0.012]}>
            <planeGeometry args={[0.16, 0.39]} />
            <meshStandardMaterial map={maps.grainWin} roughness={0.2} metalness={0.15} />
          </mesh>
        </group>
      ))}

      {/* Warning decal on front tower */}
      <mesh position={[0.94, 2.75, -0.068]}>
        <planeGeometry args={[0.19, 0.22]} />
        <meshBasicMaterial map={maps.warningDecal} />
      </mesh>

      {/* Twin polished stainless-steel curved chutes into white splitter box above husker */}
      <mesh geometry={twinPipeLeftGeo} castShadow>
        <meshStandardMaterial map={maps.brushed} color="#dce3e7" roughness={0.16} metalness={0.94} />
      </mesh>
      <mesh geometry={twinPipeRightGeo} castShadow>
        <meshStandardMaterial map={maps.brushed} color="#dce3e7" roughness={0.16} metalness={0.94} />
      </mesh>
      {/* Splitter distribution box directly over husker hopper */}
      <mesh position={[0.92, 1.98, 0.28]} castShadow>
        <boxGeometry args={[0.38, 0.26, 0.26]} />
        <ShellMat shell={shell} color={OFFWHITE} roughness={0.36} metalness={0.14} clearcoat={0.25} />
      </mesh>
      {/* Pipe clamp collar */}
      <mesh position={[0.92, 2.12, 0.28]}>
        <boxGeometry args={[0.3, 0.04, 0.16]} />
        <meshStandardMaterial color="#2b3538" roughness={0.45} metalness={0.65} />
      </mesh>

      {/* Internal oscillating sieve & brass ribbed stone deck */}
      <mesh ref={sieveRef} position={[0.94, 2.55, -0.45]} rotation={[0, 0, -0.16]}>
        <boxGeometry args={[0.74, 0.055, 0.56]} />
        <meshStandardMaterial color="#96a6ae" roughness={0.38} metalness={0.7} />
      </mesh>
      <mesh position={[0.94, 2.16, -0.45]} rotation={[0, 0, 0.14]}>
        <boxGeometry args={[0.72, 0.055, 0.52]} />
        <meshStandardMaterial color="#d48b1b" roughness={0.42} metalness={0.38} />
      </mesh>

      {/* Stone discharge spout */}
      <mesh position={[1.45, 1.92, -0.58]} rotation={[0, 0, -0.62]} castShadow>
        <boxGeometry args={[0.42, 0.11, 0.16]} />
        <meshStandardMaterial color="#58646a" roughness={0.48} metalness={0.58} />
      </mesh>

      <FinnedMotor position={[0.94, 2.95, -0.96]} rotation={[Math.PI / 2, 0, 0]} radius={0.14} length={0.3} />

      <mesh position={[0.58, 2.56, -0.068]}>
        <planeGeometry args={[0.19, 0.19]} />
        <meshBasicMaterial map={decal2} transparent />
      </mesh>
    </StageWrapper>
  );
}

/** Stage 3: Rubber-Roller Paddy Husker (Photo 2 sculpted white housing + real coiled blue spring + chrome handwheels!) */
function HuskerAssembly({
  onSelect,
  maps,
}: {
  onSelect: (id: StageId) => void;
  maps: SharedMaps;
}) {
  const shell = useShellProps('husker');
  const motors = useTrainerStore((s) => s.motors);
  const emergencyStop = useTrainerStore((s) => s.emergencyStop);
  const rollerGapMm = useTrainerStore((s) => s.params.rollerGapMm);
  const rollARef = useRef<THREE.Mesh>(null);
  const rollBGroupRef = useRef<THREE.Group>(null);
  const rollBMeshRef = useRef<THREE.Mesh>(null);
  const wheelRef = useRef<THREE.Group>(null);

  const decal3 = useMemo(() => createNumberDecalTexture(3), []);
  const housingGeo = useMemo(() => createHuskerHousingGeo(0.66), []);
  const springGeo = useMemo(() => createHelixSpringGeo(0.044, 0.22, 7, 0.011), []);
  const beltGuardGeo = useMemo(() => createBeltGuardGeo(0.24), []);
  const doorGeo = useMemo(() => createBeveledBoxGeo(0.76, 0.44, 0.06, 0.07, 0.018), []);
  const greenHoseGeo = useMemo(
    () =>
      createCorrugatedHoseGeo(
        [
          new THREE.Vector3(1.18, 1.88, -0.18),
          new THREE.Vector3(1.38, 2.02, -0.32),
          new THREE.Vector3(1.48, 2.38, -0.58),
          new THREE.Vector3(1.42, 2.86, -0.78),
        ],
        0.048
      ),
    []
  );

  const running = !emergencyStop && motors.husker;

  useFrame((_, delta) => {
    if (running) {
      if (rollARef.current) rollARef.current.rotation.y += delta * 15;
      if (rollBMeshRef.current) rollBMeshRef.current.rotation.y -= delta * 10.6;
    }
    if (rollBGroupRef.current) {
      const visualOffset = 0.205 + (rollerGapMm - 0.5) * 0.095;
      rollBGroupRef.current.position.x = THREE.MathUtils.lerp(rollBGroupRef.current.position.x, visualOffset, delta * 8);
    }
    if (wheelRef.current) {
      wheelRef.current.rotation.z = -(rollerGapMm - 0.5) * Math.PI * 3;
    }
  });

  return (
    <StageWrapper id="husker" onSelect={onSelect}>
      {/* Teal curved inspection door on right side of white arch pedestal (exact match to Photo 2!) */}
      <mesh geometry={doorGeo} position={[0.92, 0.52, 0.61]} castShadow>
        <ShellMat shell={shell} color={TEAL} bumpMap={maps.coatBump} bumpScale={0.004} roughness={0.34} metalness={0.18} clearcoat={0.34} />
      </mesh>
      {/* Chrome latch handle on door */}
      <mesh position={[0.92, 0.7, 0.655]} castShadow>
        <cylinderGeometry args={[0.024, 0.024, 0.05, 12]} />
        <meshStandardMaterial color="#dce4e8" roughness={0.18} metalness={0.92} />
      </mesh>
      <mesh position={[0.92, 0.65, 0.68]} rotation={[0, 0, -0.35]}>
        <boxGeometry args={[0.024, 0.11, 0.018]} />
        <meshStandardMaterial color="#dce4e8" roughness={0.18} metalness={0.92} />
      </mesh>

      {/* Bold white cast-iron rounded husker chamber */}
      <mesh geometry={housingGeo} position={[0.92, 1.24, 0.18]} castShadow receiveShadow>
        <ShellMat shell={shell} color={OFFWHITE} bumpMap={maps.coatBump} bumpScale={0.003} roughness={0.36} metalness={0.14} clearcoat={0.26} />
      </mesh>

      {/* Hex bolts around cast-iron flange */}
      {[
        [0.54, 1.48, 0.51],
        [1.3, 1.48, 0.51],
        [0.54, 0.96, 0.51],
        [1.3, 0.96, 0.51],
      ].map((p, i) => (
        <HexBolt key={i} position={p as [number, number, number]} />
      ))}

      {/* Wide flared trapezoidal teal hopper sitting directly on top (exact silhouette from Photo 2!) */}
      <mesh position={[0.92, 1.72, 0.2]} rotation={[0, Math.PI / 4, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[0.58, 0.24, 0.34, 4]} />
        <ShellMat shell={shell} color={TEAL} bumpMap={maps.coatBump} bumpScale={0.004} roughness={0.32} metalness={0.18} clearcoat={0.38} />
      </mesh>
      <mesh position={[0.92, 1.89, 0.2]} rotation={[Math.PI / 2, 0, 0]}>
        <boxGeometry args={[0.84, 0.84, 0.032]} />
        <ShellMat shell={shell} color={TEAL_DARK} roughness={0.34} metalness={0.26} />
      </mesh>

      {/* Internal twin counter-rotating 6-inch grooved rubber rollers */}
      <group position={[0.82, 1.24, 0.18]}>
        <group position={[-0.16, 0, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <mesh ref={rollARef} castShadow>
            <cylinderGeometry args={[0.175, 0.175, 0.38, 28]} />
            <meshStandardMaterial
              color={RUBBER}
              bumpMap={maps.rubberBump}
              bumpScale={0.015}
              roughness={0.78}
              metalness={0.08}
            />
          </mesh>
        </group>
        <group ref={rollBGroupRef} position={[0.23, 0, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <mesh ref={rollBMeshRef} castShadow>
            <cylinderGeometry args={[0.175, 0.175, 0.38, 28]} />
            <meshStandardMaterial
              color="#2c3236"
              bumpMap={maps.rubberBump}
              bumpScale={0.015}
              roughness={0.78}
              metalness={0.08}
            />
          </mesh>
        </group>
        <mesh position={[-0.16, 0, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.052, 0.052, 0.45, 16]} />
          <meshStandardMaterial color={STEEL} roughness={0.22} metalness={0.9} />
        </mesh>
      </group>

      {/* Real coiled helical blue compression spring (icon of Photo 2!) */}
      <mesh geometry={springGeo} position={[0.64, 1.38, 0.54]} castShadow>
        <meshStandardMaterial color={SPRING_BLUE} roughness={0.28} metalness={0.55} />
      </mesh>
      {/* Threaded tension rod running inside spring */}
      <mesh position={[0.68, 1.38, 0.54]} rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[0.016, 0.016, 0.36, 10]} />
        <meshStandardMaterial color="#cfd7dc" roughness={0.24} metalness={0.88} />
      </mesh>

      {/* Dual spoked chrome handwheels (exact layout from Photo 2!) */}
      <SpokedHandwheel position={[0.92, 1.38, 0.56]} radius={0.115} wheelRef={wheelRef} />
      <SpokedHandwheel position={[0.92, 1.05, 0.55]} radius={0.09} />

      {/* Secondary small spring & white side pulley guard */}
      <mesh geometry={springGeo} position={[0.38, 1.54, 0.32]} scale={0.62}>
        <meshStandardMaterial color="#b0bcc2" roughness={0.3} metalness={0.8} />
      </mesh>

      {/* Curved teal belt guard shroud linking husker to center console */}
      <mesh
        geometry={beltGuardGeo}
        position={[0.34, 1.24, 0.14]}
        rotation={[0, 0, 0.42]}
        castShadow
      >
        <ShellMat shell={shell} color={TEAL} bumpMap={maps.coatBump} bumpScale={0.004} roughness={0.34} metalness={0.2} clearcoat={0.34} />
      </mesh>

      {/* Green corrugated flexible suction hose curving up behind husker (Photo 2!) */}
      <mesh geometry={greenHoseGeo} castShadow>
        <meshStandardMaterial color={HOSE_GREEN} roughness={0.48} metalness={0.12} />
      </mesh>

      {/* Husk exhaust duct */}
      <mesh position={[1.48, 0.78, -0.25]} rotation={[0, 0, -0.35]} castShadow>
        <cylinderGeometry args={[0.12, 0.145, 0.92, 18]} />
        <ShellMat shell={shell} color={TEAL_DARK} roughness={0.36} metalness={0.28} clearcoat={0.28} />
      </mesh>

      {/* 4 kW finned motor */}
      <FinnedMotor position={[0.92, 0.52, -0.62]} radius={0.17} length={0.44} />

      <mesh position={[1.28, 1.38, 0.52]}>
        <planeGeometry args={[0.18, 0.18]} />
        <meshBasicMaterial map={decal3} transparent />
      </mesh>
    </StageWrapper>
  );
}

/** Stage 4: Gravity Paddy Separator (Photo 2 inclined beveled box + grain viewing windows + star knobs + warning decals!) */
function SeparatorAssembly({
  onSelect,
  maps,
}: {
  onSelect: (id: StageId) => void;
  maps: SharedMaps;
}) {
  const shell = useShellProps('separator');
  const motors = useTrainerStore((s) => s.motors);
  const emergencyStop = useTrainerStore((s) => s.emergencyStop);
  const trayRef = useRef<THREE.Group>(null);
  const decal4 = useMemo(() => createNumberDecalTexture(4), []);
  const trayGeo = useMemo(() => createBeveledBoxGeo(1.48, 0.62, 0.66, 0.03, 0.016), []);
  const returnPipeGeo = useMemo(
    () =>
      createPipeGeo(
        [
          new THREE.Vector3(-0.08, 2.02, 0.18),
          new THREE.Vector3(0.32, 2.24, 0.06),
          new THREE.Vector3(0.58, 2.48, -0.28),
        ],
        0.056,
        22
      ),
    []
  );
  const running = !emergencyStop && motors.separator;

  useFrame(({ clock }) => {
    if (trayRef.current && running) {
      trayRef.current.position.x = -0.84 + Math.sin(clock.elapsedTime * 20) * 0.03;
    }
  });

  return (
    <StageWrapper id="separator" onSelect={onSelect}>
      {/* Double bucket elevator rear column */}
      <mesh position={[0.12, 1.92, -0.58]} castShadow receiveShadow>
        <boxGeometry args={[0.42, 2.82, 0.34]} />
        <ShellMat shell={shell} color={TEAL} roughness={0.34} metalness={0.2} clearcoat={0.32} />
      </mesh>

      {/* Angled white reciprocating separator box */}
      <group ref={trayRef} position={[-0.84, 1.88, 0.22]} rotation={[0.16, 0, 0.24]}>
        <mesh geometry={trayGeo} castShadow receiveShadow>
          <ShellMat shell={shell} color={OFFWHITE} bumpMap={maps.coatBump} bumpScale={0.003} roughness={0.34} metalness={0.1} clearcoat={0.28} />
        </mesh>

        {/* Internal staggered brass divider channels */}
        {[-0.18, -0.06, 0.06, 0.18].map((dz) => (
          <mesh key={dz} position={[0, 0, dz]}>
            <boxGeometry args={[1.28, 0.04, 0.05]} />
            <meshStandardMaterial color="#b09152" roughness={0.42} metalness={0.35} />
          </mesh>
        ))}

        {/* Twin recessed viewing windows showing textured golden paddy grain! */}
        {!shell.isCutaway && [-0.36, 0.22].map((dx) => (
          <group key={dx} position={[dx, 0.11, 0.335]}>
            <mesh>
              <boxGeometry args={[0.45, 0.26, 0.024]} />
              <meshStandardMaterial color="#8f9ca2" roughness={0.3} metalness={0.75} />
            </mesh>
            <mesh position={[0, 0, 0.013]}>
              <planeGeometry args={[0.4, 0.21]} />
              <meshStandardMaterial map={maps.grainWin} roughness={0.22} metalness={0.12} />
            </mesh>
          </group>
        ))}

        {/* Direction red-arrow scale stickers below windows */}
        <mesh position={[-0.08, -0.08, 0.338]}>
          <planeGeometry args={[0.62, 0.09]} />
          <meshBasicMaterial map={maps.scaleDecal} />
        </mesh>

        {/* Yellow CAUTION stickers flanking the tray (matches Photo 2!) */}
        {[-0.6, 0.56].map((dx) => (
          <mesh key={dx} position={[dx, -0.18, 0.338]}>
            <planeGeometry args={[0.14, 0.17]} />
            <meshBasicMaterial map={maps.warningDecal} />
          </mesh>
        ))}

        {/* Sculpted black star adjustment knobs */}
        {[-0.58, 0.54].map((dx) => (
          <group key={dx} position={[dx, -0.05, 0.37]}>
            <mesh rotation={[Math.PI / 2, 0, 0]} castShadow>
              <cylinderGeometry args={[0.058, 0.05, 0.048, 8]} />
              <meshStandardMaterial color="#1d2224" roughness={0.45} />
            </mesh>
            <mesh position={[0, 0, 0.032]} rotation={[Math.PI / 2, 0, 0]}>
              <cylinderGeometry args={[0.018, 0.018, 0.02, 12]} />
              <meshStandardMaterial color={BOLT_ZINC} roughness={0.3} metalness={0.85} />
            </mesh>
          </group>
        ))}
      </group>

      {/* Tapered stainless drop chute into whitener hopper */}
      <mesh position={[-0.95, 1.44, 0.2]} castShadow>
        <cylinderGeometry args={[0.28, 0.22, 0.38, 4]} />
        <meshStandardMaterial map={maps.brushed} color={STEEL} roughness={0.22} metalness={0.88} />
      </mesh>

      {/* Curved polished stainless re-husking return pipe */}
      <mesh geometry={returnPipeGeo} castShadow>
        <meshStandardMaterial map={maps.brushed} color="#dbe3e7" roughness={0.18} metalness={0.94} />
      </mesh>

      <mesh position={[-1.46, 2.02, 0.56]}>
        <planeGeometry args={[0.19, 0.19]} />
        <meshBasicMaterial map={decal4} transparent />
      </mesh>
    </StageWrapper>
  );
}

/** Stage 5: Jet-Air Emery Roller Whitener (Photo 2 curved teal drum + trapezoidal hood + brass nameplate + bolts!) */
function WhitenerAssembly({
  onSelect,
  maps,
}: {
  onSelect: (id: StageId) => void;
  maps: SharedMaps;
}) {
  const shell = useShellProps('whitener');
  const motors = useTrainerStore((s) => s.motors);
  const emergencyStop = useTrainerStore((s) => s.emergencyStop);
  const telemetry = useTrainerStore((s) => s.telemetry);
  const pressure = useTrainerStore((s) => s.params.whitenerPressurePct);
  const airSuction = useTrainerStore((s) => s.params.airSuctionPct);

  const emeryRef = useRef<THREE.Mesh>(null);
  const airRef = useRef<THREE.Mesh>(null);
  const leverRef = useRef<THREE.Group>(null);

  const nameplateTex = useMemo(() => createNameplateTexture(), []);
  const lowFlowTex = useMemo(() => createLowFlowTexture(), []);
  const decal5 = useMemo(() => createNumberDecalTexture(5), []);
  const screenTex = useMemo(() => createScreenTexture(), []);
  const emeryTex = useMemo(() => createEmeryTexture(), []);
  const frontDoorGeo = useMemo(() => createBeveledBoxGeo(1.06, 0.44, 0.06, 0.08, 0.018), []);
  const upperHoodGeo = useMemo(() => createBeveledBoxGeo(1.56, 0.5, 0.72, 0.03, 0.018), []);

  const running = !emergencyStop && motors.whitener;

  useFrame(({ clock }, delta) => {
    if (emeryRef.current && running) {
      emeryRef.current.rotation.y -= delta * 20;
    }
    if (airRef.current) {
      const pulse = running
        ? 0.18 + (airSuction / 100) * 0.42 + Math.sin(clock.elapsedTime * 12) * 0.05
        : 0;
      (airRef.current.material as THREE.MeshBasicMaterial).opacity = pulse;
    }
    if (leverRef.current) {
      leverRef.current.rotation.z = -0.35 + (pressure / 100) * 0.9;
    }
  });

  const overloadEmissive = telemetry.overloaded ? '#d43728' : shell.emissive;
  const overloadIntensity = telemetry.overloaded ? 0.3 : shell.emissiveIntensity;

  return (
    <StageWrapper id="whitener" onSelect={onSelect}>
      {/* Horizontal white shoulder lip with mounted hex bolts (exact close-up detail from Photo 1!) */}
      <mesh position={[-0.95, 0.84, 0.2]} castShadow receiveShadow>
        <boxGeometry args={[1.66, 0.09, 0.88]} />
        <ShellMat shell={shell} color={OFFWHITE} bumpMap={maps.coatBump} bumpScale={0.003} roughness={0.34} metalness={0.1} clearcoat={0.28} />
      </mesh>
      <HexBolt position={[-0.79, 0.9, 0.59]} rotation={[0, 0, 0]} scale={1.15} />
      <HexBolt position={[-0.31, 0.9, 0.59]} rotation={[0, 0, 0]} scale={1.15} />

      {/* Curved cylindrical teal milling drum housing wrapping the emery chamber */}
      <mesh position={[-0.95, 0.46, 0.18]} rotation={[0, 0, Math.PI / 2]} castShadow receiveShadow>
        <cylinderGeometry args={[0.41, 0.41, 1.62, 28]} />
        <ShellMat shell={shell} color={TEAL} bumpMap={maps.coatBump} bumpScale={0.004} roughness={0.32} metalness={0.18} clearcoat={0.36} emissive={overloadEmissive} emissiveIntensity={overloadIntensity} />
      </mesh>

      {/* Hinged front oval-rounded teal service door + chrome T-handle latch (Photo 2!) */}
      <mesh geometry={frontDoorGeo} position={[-1.08, 0.44, 0.6]} castShadow>
        <ShellMat shell={shell} color={TEAL} bumpMap={maps.coatBump} bumpScale={0.004} roughness={0.32} metalness={0.2} clearcoat={0.38} />
      </mesh>
      <mesh position={[-0.98, 0.46, 0.64]} rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[0.025, 0.028, 0.055, 14]} />
        <meshStandardMaterial color="#dce4e8" roughness={0.18} metalness={0.92} />
      </mesh>
      <mesh position={[-0.98, 0.41, 0.665]} rotation={[0, 0, 0.18]}>
        <boxGeometry args={[0.025, 0.11, 0.018]} />
        <meshStandardMaterial color="#dce4e8" roughness={0.18} metalness={0.92} />
      </mesh>

      {/* Upper teal angled feed hood (exact mount of Photo 1 brass nameplate!) */}
      <mesh geometry={upperHoodGeo} position={[-0.95, 1.12, 0.18]} castShadow receiveShadow>
        <ShellMat shell={shell} color={TEAL} bumpMap={maps.coatBump} bumpScale={0.004} roughness={0.32} metalness={0.18} clearcoat={0.38} emissive={overloadEmissive} emissiveIntensity={overloadIntensity} />
      </mesh>

      {/* Brushed brass white-label nameplate (beveled metallic plate!) */}
      <mesh position={[-0.68, 1.12, 0.548]} castShadow>
        <boxGeometry args={[0.56, 0.315, 0.014]} />
        <meshStandardMaterial map={nameplateTex} roughness={0.28} metalness={0.55} />
      </mesh>

      {/* Yellow LOW FLOW upward arrow sticker below plate */}
      <mesh position={[-0.68, 0.84, 0.642]}>
        <planeGeometry args={[0.13, 0.13]} />
        <meshBasicMaterial map={lowFlowTex} />
      </mesh>

      {/* Number decal 5 */}
      <mesh position={[-0.24, 0.86, 0.642]}>
        <planeGeometry args={[0.15, 0.15]} />
        <meshBasicMaterial map={decal5} transparent />
      </mesh>

      {/* Pressure gate lever handle with black ribbed grip (matches Photo 2!) */}
      <group ref={leverRef} position={[-1.45, 1.06, 0.58]}>
        <mesh position={[-0.08, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[0.014, 0.014, 0.16, 10]} />
          <meshStandardMaterial color="#cfd7dc" roughness={0.24} metalness={0.88} />
        </mesh>
        <mesh position={[-0.17, 0, 0]} rotation={[0, 0, Math.PI / 2]} castShadow>
          <cylinderGeometry args={[0.025, 0.022, 0.1, 14]} />
          <meshStandardMaterial color="#181d1f" roughness={0.5} />
        </mesh>
      </group>

      {/* Internal slotted bran screen */}
      <mesh position={[-0.95, 0.52, 0.18]} rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[0.26, 0.26, 0.94, 24, 1, true]} />
        <meshStandardMaterial
          map={screenTex}
          roughness={0.35}
          metalness={0.78}
          side={THREE.DoubleSide}
          transparent
          opacity={shell.isCutaway ? 0.58 : 0.95}
        />
      </mesh>

      {/* Internal spinning abrasive emery roller */}
      <mesh ref={emeryRef} position={[-0.95, 0.52, 0.18]} rotation={[0, 0, Math.PI / 2]} castShadow>
        <cylinderGeometry args={[0.17, 0.17, 0.92, 24]} />
        <meshStandardMaterial map={emeryTex} roughness={0.82} metalness={0.2} />
      </mesh>

      {/* Glowing cooling jet-air ring inside whitener */}
      <mesh ref={airRef} position={[-0.95, 0.52, 0.18]} rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[0.22, 0.22, 0.96, 18, 1, true]} />
        <meshBasicMaterial color="#38d9f5" transparent opacity={0.28} side={THREE.DoubleSide} />
      </mesh>

      {/* Heavy 15 kW finned drive motor behind whitener */}
      <FinnedMotor position={[-0.95, 0.42, -0.66]} radius={0.23} length={0.62} />
    </StageWrapper>
  );
}

/** Stage 6: Rice Grader Sifter & Cyclone Bran Collector */
function GraderAssembly({
  onSelect,
  maps,
}: {
  onSelect: (id: StageId) => void;
  maps: SharedMaps;
}) {
  const shell = useShellProps('grader');
  const motors = useTrainerStore((s) => s.motors);
  const emergencyStop = useTrainerStore((s) => s.emergencyStop);
  const fanRef = useRef<THREE.Mesh>(null);
  const sifterRef = useRef<THREE.Group>(null);
  const decal6 = useMemo(() => createNumberDecalTexture(6), []);
  const sifterGeo = useMemo(() => createBeveledBoxGeo(0.72, 0.56, 0.72, 0.03, 0.016), []);
  const ductPipeGeo = useMemo(
    () =>
      createPipeGeo(
        [
          new THREE.Vector3(-1.35, 0.95, -0.25),
          new THREE.Vector3(-1.68, 1.32, -0.45),
          new THREE.Vector3(-2.05, 1.56, -0.58),
          new THREE.Vector3(-2.42, 1.98, -0.58),
        ],
        0.095,
        24
      ),
    []
  );

  const runningFan = !emergencyStop && motors.fan;
  const runningGrader = !emergencyStop && motors.grader;

  useFrame(({ clock }, delta) => {
    if (fanRef.current && runningFan) fanRef.current.rotation.z += delta * 24;
    if (sifterRef.current && runningGrader) {
      sifterRef.current.position.z = 0.24 + Math.sin(clock.elapsedTime * 22) * 0.018;
    }
  });

  return (
    <StageWrapper id="grader" onSelect={onSelect}>
      {/* Compact grader sifter box */}
      <group ref={sifterRef} position={[-2.18, 0.62, 0.24]}>
        <mesh geometry={sifterGeo} castShadow receiveShadow>
          <ShellMat shell={shell} color={OFFWHITE} bumpMap={maps.coatBump} bumpScale={0.003} roughness={0.34} metalness={0.12} clearcoat={0.28} />
        </mesh>
        <mesh position={[0, 0.04, 0]} rotation={[0.15, 0, 0]}>
          <boxGeometry args={[0.62, 0.03, 0.56]} />
          <meshStandardMaterial color="#8d9ca3" roughness={0.35} metalness={0.75} />
        </mesh>
        {/* Polished stainless whole-rice spout */}
        <mesh position={[-0.06, -0.22, 0.44]} rotation={[0.52, 0, 0]} castShadow>
          <boxGeometry args={[0.24, 0.14, 0.36]} />
          <meshStandardMaterial map={maps.brushed} color={STEEL} roughness={0.22} metalness={0.9} />
        </mesh>
        {/* Side broken-rice spout */}
        <mesh position={[-0.44, -0.18, 0]} rotation={[0, 0, 0.45]} castShadow>
          <boxGeometry args={[0.24, 0.12, 0.24]} />
          <meshStandardMaterial color="#c97f0e" roughness={0.42} metalness={0.4} />
        </mesh>
      </group>

      {/* Bolted stand under grader */}
      <mesh position={[-2.18, 0.18, 0.24]} castShadow receiveShadow>
        <boxGeometry args={[0.64, 0.36, 0.64]} />
        <meshStandardMaterial color={DARK_IRON} roughness={0.58} metalness={0.52} />
      </mesh>

      {/* TF32A centrifugal suction fan */}
      <group position={[-2.05, 1.56, -0.58]}>
        <mesh rotation={[Math.PI / 2, 0, 0]} castShadow>
          <cylinderGeometry args={[0.37, 0.37, 0.26, 24]} />
          <ShellMat shell={shell} color={TEAL_DARK} roughness={0.34} metalness={0.28} clearcoat={0.32} />
        </mesh>
        <mesh ref={fanRef}>
          <boxGeometry args={[0.54, 0.08, 0.14]} />
          <meshStandardMaterial color="#dce4e8" roughness={0.25} metalness={0.85} />
        </mesh>
      </group>

      {/* Curved duct pipe into cyclone */}
      <mesh geometry={ductPipeGeo} castShadow>
        <ShellMat shell={shell} color="#4e8c92" roughness={0.36} metalness={0.5} />
      </mesh>

      {/* Cyclone bran collector cone with flange collars */}
      <group position={[-2.62, 1.85, -0.58]}>
        <mesh position={[0, 0.38, 0]} castShadow>
          <cylinderGeometry args={[0.33, 0.33, 0.56, 24]} />
          <ShellMat shell={shell} color={TEAL} roughness={0.34} metalness={0.22} clearcoat={0.34} />
        </mesh>
        <mesh position={[0, 0.1, 0]}>
          <cylinderGeometry args={[0.37, 0.37, 0.036, 24]} />
          <meshStandardMaterial color={TEAL_DARK} roughness={0.34} metalness={0.32} />
        </mesh>
        <mesh position={[0, -0.34, 0]} castShadow>
          <cylinderGeometry args={[0.33, 0.095, 0.88, 24]} />
          <ShellMat shell={shell} color={TEAL} roughness={0.34} metalness={0.22} clearcoat={0.34} />
        </mesh>
        <mesh position={[0, 0.86, 0]} castShadow>
          <cylinderGeometry args={[0.115, 0.115, 0.44, 18]} />
          <meshStandardMaterial map={maps.brushed} color={STEEL} roughness={0.22} metalness={0.88} />
        </mesh>
      </group>

      <mesh position={[-2.62, 2.24, -0.23]}>
        <planeGeometry args={[0.2, 0.2]} />
        <meshBasicMaterial map={decal6} transparent />
      </mesh>
    </StageWrapper>
  );
}

/** Interactive 3D Control Console sitting beside the nameplate with live 7-segment red LED displays! */
export function ControlPanel3D() {
  const emergencyStop = useTrainerStore((s) => s.emergencyStop);
  const toggleEmergencyStop = useTrainerStore((s) => s.toggleEmergencyStop);
  const telemetry = useTrainerStore((s) => s.telemetry);
  const startAllMotors = useTrainerStore((s) => s.startAllMotors);
  const stopAllMotors = useTrainerStore((s) => s.stopAllMotors);

  const consoleGeo = useMemo(() => createBeveledBoxGeo(0.66, 0.34, 0.42, 0.025, 0.014), []);

  const meterA = useMemo(() => {
    const c = document.createElement('canvas');
    c.width = 256;
    c.height = 100;
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    return { canvas: c, tex: t };
  }, []);
  const meterB = useMemo(() => {
    const c = document.createElement('canvas');
    c.width = 256;
    c.height = 100;
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    return { canvas: c, tex: t };
  }, []);

  useEffect(() => {
    drawLedMeter(
      meterA.canvas,
      telemetry.whitenerAmps,
      'A',
      telemetry.overloaded ? '#ff3326' : '#ff4d3b'
    );
    meterA.tex.needsUpdate = true;

    drawLedMeter(meterB.canvas, telemetry.huskerAmps, 'A', '#ff5e3a');
    meterB.tex.needsUpdate = true;
  }, [telemetry.whitenerAmps, telemetry.huskerAmps, telemetry.overloaded, meterA, meterB]);

  return (
    <group position={[0.04, 1.06, 0.46]} rotation={[-0.28, 0, 0]}>
      <mesh geometry={consoleGeo} castShadow receiveShadow>
        <meshPhysicalMaterial color={TEAL} roughness={0.32} metalness={0.22} clearcoat={0.38} />
      </mesh>

      {/* Corner chrome Phillips screws (Photo 1 right edge detail!) */}
      {[
        [-0.29, 0.13, 0.212],
        [0.29, 0.13, 0.212],
        [-0.29, -0.13, 0.212],
        [0.29, -0.13, 0.212],
      ].map((p, i) => (
        <HexBolt key={i} position={p as [number, number, number]} scale={0.75} color="#cfd7dc" />
      ))}

      {/* Live 7-segment LED ammeter screens */}
      <mesh position={[-0.175, 0.065, 0.214]}>
        <planeGeometry args={[0.22, 0.088]} />
        <meshBasicMaterial map={meterA.tex} />
      </mesh>
      <mesh position={[0.175, 0.065, 0.214]}>
        <planeGeometry args={[0.22, 0.088]} />
        <meshBasicMaterial map={meterB.tex} />
      </mesh>

      {/* Clickable Red Mushroom Emergency Stop Button with yellow safety collar */}
      <group
        position={[0, 0.065, 0.22]}
        onClick={(e) => {
          e.stopPropagation();
          toggleEmergencyStop();
        }}
      >
        <mesh rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.064, 0.064, 0.018, 22]} />
          <meshStandardMaterial color="#f5cf38" roughness={0.34} />
        </mesh>
        <mesh position={[0, 0, emergencyStop ? 0.015 : 0.036]} rotation={[Math.PI / 2, 0, 0]} castShadow>
          <cylinderGeometry args={[0.048, 0.038, 0.038, 22]} />
          <meshPhysicalMaterial
            color={emergencyStop ? '#961f16' : '#e02f22'}
            roughness={0.26}
            clearcoat={0.5}
          />
        </mesh>
      </group>

      {/* Chrome-bezel rotary selector switches (green Start / black Stop) */}
      <group
        position={[-0.175, -0.075, 0.216]}
        onClick={(e) => {
          e.stopPropagation();
          startAllMotors();
        }}
      >
        <mesh rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.04, 0.044, 0.016, 18]} />
          <meshStandardMaterial color="#cfd7dc" roughness={0.2} metalness={0.9} />
        </mesh>
        <mesh position={[0, 0, 0.014]} rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.03, 0.03, 0.022, 16]} />
          <meshStandardMaterial color="#1ea861" roughness={0.32} />
        </mesh>
      </group>
      <group
        position={[0.175, -0.075, 0.216]}
        onClick={(e) => {
          e.stopPropagation();
          stopAllMotors();
        }}
      >
        <mesh rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.04, 0.044, 0.016, 18]} />
          <meshStandardMaterial color="#cfd7dc" roughness={0.2} metalness={0.9} />
        </mesh>
        <mesh position={[0, 0, 0.014]} rotation={[0, 0, 0.4]}>
          <boxGeometry args={[0.022, 0.056, 0.026]} />
          <meshStandardMaterial color="#1b2022" roughness={0.42} />
        </mesh>
      </group>
    </group>
  );
}

/** Complete white-label Super 1000 digital twin */
export function RiceMillAssemblies({ onSelectStage }: { onSelectStage: (id: StageId) => void }) {
  const viewStyle = useTrainerStore((s) => s.viewStyle);
  const pedestalShell: ShellState = {
    isCutaway: viewStyle === 'cutaway',
    emissive: '#000000',
    emissiveIntensity: 0,
  };
  const maps = useMemo<SharedMaps>(
    () => ({
      coatBump: createPowderCoatBump(),
      brushed: createBrushedMetalTexture(),
      rubberBump: createRubberBumpTexture(),
      warningDecal: createWarningDecalTexture(),
      scaleDecal: createDirectionScaleTexture(),
      grainWin: createGrainWindowTexture(),
    }),
    []
  );

  // Iconic sculpted white arched steel base pedestal spanning under Husker & center console
  const pedestalGeo = useMemo(() => createArchPedestalGeo(1.78, 0.9, 0.88), []);

  return (
    <group>
      <mesh geometry={pedestalGeo} position={[0.62, 0, 0.14]} castShadow receiveShadow>
        <ShellMat
          shell={pedestalShell}
          color={OFFWHITE}
          bumpMap={maps.coatBump}
          bumpScale={0.003}
          roughness={0.36}
          metalness={0.12}
          clearcoat={0.28}
        />
      </mesh>
      {/* Solid dark steel floor mounting pads */}
      {[-0.2, 1.44].map((x) => (
        <mesh key={x} position={[x, 0.02, 0.14]} castShadow receiveShadow>
          <boxGeometry args={[0.24, 0.04, 0.96]} />
          <meshStandardMaterial color={DARK_IRON} roughness={0.62} metalness={0.5} />
        </mesh>
      ))}

      <IntakeAssembly onSelect={onSelectStage} maps={maps} />
      <CleanerAssembly onSelect={onSelectStage} maps={maps} />
      <HuskerAssembly onSelect={onSelectStage} maps={maps} />
      <SeparatorAssembly onSelect={onSelectStage} maps={maps} />
      <WhitenerAssembly onSelect={onSelectStage} maps={maps} />
      <GraderAssembly onSelect={onSelectStage} maps={maps} />
      <ControlPanel3D />
    </group>
  );
}
