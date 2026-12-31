import { OrbitControls } from '@react-three/drei';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { Component, type ReactNode, useEffect, useRef } from 'react';
import * as THREE from 'three';
import type { OrbitControls as OrbitControlsImpl } from 'three-stdlib';
import { STAGES } from '../data/machineSpec';
import { useTrainerStore } from '../store/useTrainerStore';
import type { StageId } from '../types';
import { GrainFlowParticles } from './GrainFlowParticles';
import { RiceMillAssemblies } from './parts/MillAssemblies';
import { WorkshopEnvironment } from './WorkshopEnvironment';

function getHomeCamera(width: number, height: number): { pos: THREE.Vector3; target: THREE.Vector3 } {
  const portrait = height > width;
  if (portrait) {
    // Portrait Android phone: pull back & lower target so full mill sits neatly above bottom sheet
    return {
      pos: new THREE.Vector3(1.6, 2.75, 13.4),
      target: new THREE.Vector3(0.0, 0.25, 0.0),
    };
  }
  // Desktop / tablet landscape: shift target right so full mill + Pin 1 stay clear of right side drawer
  return {
    pos: new THREE.Vector3(3.4, 2.8, 9.2),
    target: new THREE.Vector3(1.0, 1.35, 0.0),
  };
}

/** Smoothly animates OrbitControls camera when user picks a stage or resets view */
function CameraRig() {
  const controlsRef = useRef<OrbitControlsImpl>(null);
  const selectedStage = useTrainerStore((s) => s.selectedStage);
  const mode = useTrainerStore((s) => s.mode);
  const viewStyle = useTrainerStore((s) => s.viewStyle);
  const cameraResetSeq = useTrainerStore((s) => s.cameraResetSeq);
  const { camera, size } = useThree();

  const initialHome = getHomeCamera(size.width, size.height);
  const desiredPos = useRef(initialHome.pos.clone());
  const desiredTarget = useRef(initialHome.target.clone());
  const isAnimating = useRef(false);

  useEffect(() => {
    const home = getHomeCamera(size.width, size.height);
    if (viewStyle === 'exploded') {
      desiredPos.current.set(home.pos.x, home.pos.y + 0.45, home.pos.z + 1.8);
      desiredTarget.current.copy(home.target);
      isAnimating.current = true;
      return;
    }

    if (selectedStage && (mode === 'explore' || mode === 'lessons')) {
      const st = STAGES.find((s) => s.id === selectedStage);
      if (st) {
        desiredPos.current.set(...st.cameraPos);
        desiredTarget.current.set(...st.cameraTarget);
        isAnimating.current = true;
      }
    }
  }, [selectedStage, mode, viewStyle, size.width, size.height]);

  useEffect(() => {
    if (cameraResetSeq > 0) {
      const home = getHomeCamera(size.width, size.height);
      desiredPos.current.copy(home.pos);
      desiredTarget.current.copy(home.target);
      isAnimating.current = true;
    }
  }, [cameraResetSeq, size.width, size.height]);

  useFrame((_, delta) => {
    if (!isAnimating.current || !controlsRef.current) return;
    const step = Math.min(1, delta * 4.5);
    camera.position.lerp(desiredPos.current, step);
    controlsRef.current.target.lerp(desiredTarget.current, step);
    controlsRef.current.update();

    if (
      camera.position.distanceTo(desiredPos.current) < 0.04 &&
      controlsRef.current.target.distanceTo(desiredTarget.current) < 0.04
    ) {
      isAnimating.current = false;
    }
  });

  return (
    <OrbitControls
      ref={controlsRef}
      makeDefault
      enableDamping
      dampingFactor={0.08}
      minDistance={1.9}
      maxDistance={26}
      maxPolarAngle={Math.PI * 0.485}
      target={[initialHome.target.x, initialHome.target.y, initialHome.target.z]}
      onStart={() => {
        isAnimating.current = false;
      }}
    />
  );
}

class SceneErrorBoundary extends Component<
  { children: ReactNode },
  { hasError: boolean }
> {
  state = { hasError: false };
  static getDerivedStateFromError() {
    return { hasError: true };
  }
  render() {
    if (this.state.hasError) {
      return (
        <div
          style={{
            display: 'grid',
            placeItems: 'center',
            width: '100%',
            height: '100%',
            padding: 24,
            textAlign: 'center',
            color: '#43535b',
          }}
        >
          <div>
            <strong>3D View Unavailable</strong>
            <p style={{ marginTop: 6, fontSize: 13 }}>
              Please ensure WebGL is enabled in your browser. All simulator controls, lessons, and
              quiz questions remain available below.
            </p>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}

export function RiceMillScene() {
  const selectStage = useTrainerStore((s) => s.selectStage);
  const mode = useTrainerStore((s) => s.mode);
  const quizWaitingForPick = useTrainerStore((s) => s.quizWaitingForPick);
  const onQuizPick = useTrainerStore((s) => s.onQuizPick);
  const setSheetState = useTrainerStore((s) => s.setSheetState);

  const handleSelectStage = (id: StageId) => {
    if (mode === 'quiz' && quizWaitingForPick && onQuizPick) {
      onQuizPick(id);
      return;
    }
    selectStage(id);
    if (mode === 'explore') {
      setSheetState('half');
    }
  };

  const startCam = getHomeCamera(
    typeof window !== 'undefined' ? window.innerWidth : 1280,
    typeof window !== 'undefined' ? window.innerHeight : 720
  );

  return (
    <SceneErrorBoundary>
      <div className="viewport-layer">
        <Canvas
          shadows
          dpr={[1, 1.75]}
          camera={{
            position: [startCam.pos.x, startCam.pos.y, startCam.pos.z],
            fov: 38,
            near: 0.1,
            far: 60,
          }}
          gl={{
            antialias: true,
            powerPreference: 'high-performance',
            toneMapping: THREE.ACESFilmicToneMapping,
            toneMappingExposure: 1.06,
          }}
        >
          <WorkshopEnvironment />
          <RiceMillAssemblies onSelectStage={handleSelectStage} />
          <GrainFlowParticles />
          <CameraRig />
        </Canvas>
      </div>
    </SceneErrorBoundary>
  );
}
