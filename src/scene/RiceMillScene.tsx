import { OrbitControls } from '@react-three/drei';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { Component, type ReactNode, useEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import type { OrbitControls as OrbitControlsImpl } from 'three-stdlib';
import { STAGES } from '../data/machineSpec';
import { useTrainerStore } from '../store/useTrainerStore';
import type { StageId } from '../types';
import { GrainFlowParticles } from './GrainFlowParticles';
import { RiceMillAssemblies } from './parts/MillAssemblies';
import { WorkshopEnvironment } from './WorkshopEnvironment';

function getHomeCamera(width: number, height: number): { pos: THREE.Vector3; target: THREE.Vector3 } {
  const aspect = Math.max(0.4, width / Math.max(1, height));
  const portrait = height > width;
  if (portrait) {
    const zDist = Math.max(16.8, 3.25 / (Math.tan((19 * Math.PI) / 180) * aspect));
    return {
      pos: new THREE.Vector3(1.8, 2.2, Math.min(22, zDist)),
      target: new THREE.Vector3(-0.05, -1.25, 0.0),
    };
  }
  return {
    pos: new THREE.Vector3(2.9, 2.75, 10.6),
    target: new THREE.Vector3(1.35, 1.35, 0.0),
  };
}

/**
 * OrbitControls wrapper engineered for smooth 1-finger Android touch rotation,
 * 2-finger pinch-zoom/pan, optional auto-rotate, and zero unwanted snap-back.
 */
function CameraRig() {
  const controlsRef = useRef<OrbitControlsImpl>(null);
  const selectedStage = useTrainerStore((s) => s.selectedStage);
  const mode = useTrainerStore((s) => s.mode);
  const viewStyle = useTrainerStore((s) => s.viewStyle);
  const autoRotate = useTrainerStore((s) => s.autoRotate);
  const cameraResetSeq = useTrainerStore((s) => s.cameraResetSeq);
  const { camera, size, gl } = useThree();

  const desiredPos = useRef(new THREE.Vector3());
  const desiredTarget = useRef(new THREE.Vector3());
  const isAnimating = useRef(false);
  const sizeRef = useRef(size);
  sizeRef.current = size;
  const prevViewStyle = useRef(viewStyle);
  const mounted = useRef(false);

  // Initialize camera & target ONCE on mount (never pass inline target={[...]}!)
  useEffect(() => {
    if (mounted.current || !controlsRef.current) return;
    mounted.current = true;
    const home = getHomeCamera(sizeRef.current.width, sizeRef.current.height);
    camera.position.copy(home.pos);
    controlsRef.current.target.copy(home.target);
    controlsRef.current.update();
  }, [camera]);

  // Immediately yield camera control on ANY user touch, drag, or wheel event
  useEffect(() => {
    const dom = gl.domElement;
    const cancelAnim = () => {
      isAnimating.current = false;
    };
    dom.addEventListener('pointerdown', cancelAnim, { passive: true });
    dom.addEventListener('touchstart', cancelAnim, { passive: true });
    dom.addEventListener('wheel', cancelAnim, { passive: true });
    return () => {
      dom.removeEventListener('pointerdown', cancelAnim);
      dom.removeEventListener('touchstart', cancelAnim);
      dom.removeEventListener('wheel', cancelAnim);
    };
  }, [gl]);

  // Only animate camera when entering exploded mode or picking a specific stage
  useEffect(() => {
    const enteredExploded = viewStyle === 'exploded' && prevViewStyle.current !== 'exploded';
    prevViewStyle.current = viewStyle;

    if (enteredExploded) {
      const home = getHomeCamera(sizeRef.current.width, sizeRef.current.height);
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
  }, [selectedStage, mode, viewStyle]);

  useEffect(() => {
    if (cameraResetSeq > 0) {
      const home = getHomeCamera(sizeRef.current.width, sizeRef.current.height);
      desiredPos.current.copy(home.pos);
      desiredTarget.current.copy(home.target);
      isAnimating.current = true;
    }
  }, [cameraResetSeq]);

  useFrame((_, delta) => {
    if (!controlsRef.current) return;
    if (isAnimating.current) {
      const step = Math.min(1, delta * 4.5);
      camera.position.lerp(desiredPos.current, step);
      controlsRef.current.target.lerp(desiredTarget.current, step);
      if (
        camera.position.distanceTo(desiredPos.current) < 0.04 &&
        controlsRef.current.target.distanceTo(desiredTarget.current) < 0.04
      ) {
        isAnimating.current = false;
      }
    }
    controlsRef.current.update();
  });

  return (
    <OrbitControls
      ref={controlsRef}
      makeDefault
      enableRotate
      enableZoom
      enablePan
      enableDamping
      dampingFactor={0.08}
      rotateSpeed={0.9}
      zoomSpeed={0.95}
      panSpeed={0.8}
      autoRotate={autoRotate}
      autoRotateSpeed={1.8}
      minDistance={1.9}
      maxDistance={26}
      maxPolarAngle={Math.PI * 0.485}
      touches={{
        ONE: THREE.TOUCH.ROTATE,
        TWO: THREE.TOUCH.DOLLY_PAN,
      }}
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

  // Compute initial camera ONCE so re-renders never reset user orbit angle
  const initialCamera = useMemo(() => {
    const startCam = getHomeCamera(
      typeof window !== 'undefined' ? window.innerWidth : 1280,
      typeof window !== 'undefined' ? window.innerHeight : 720
    );
    return {
      position: [startCam.pos.x, startCam.pos.y, startCam.pos.z] as [number, number, number],
      fov: 38,
      near: 0.1,
      far: 60,
    };
  }, []);

  return (
    <SceneErrorBoundary>
      <div className="viewport-layer">
        <Canvas
          shadows
          dpr={[1, 1.75]}
          camera={initialCamera}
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
