import { useFrame } from '@react-three/fiber';
import { useMemo, useRef } from 'react';
import * as THREE from 'three';
import { useTrainerStore } from '../store/useTrainerStore';

interface ParticleRecord {
  stream: number;
  t: number;
  speed: number;
  jitterX: number;
  jitterY: number;
  jitterZ: number;
  scale: number;
}

const STREAM_MAIN = 0;
const STREAM_RECIRC = 1;
const STREAM_STONE = 2;
const STREAM_HUSK = 3;
const STREAM_BRAN = 4;

const COLOR_PADDY = new THREE.Color('#d9a53d');
const COLOR_STONE = new THREE.Color('#4a5358');
const COLOR_HUSK = new THREE.Color('#cbb27e');
const COLOR_BROWN = new THREE.Color('#a4713c');
const COLOR_WHITE = new THREE.Color('#f7f8f6');
const COLOR_BROKEN = new THREE.Color('#f0c869');
const COLOR_BRAN = new THREE.Color('#dfd0af');
const COLOR_HOT = new THREE.Color('#f27435');

/**
 * Lightweight InstancedMesh grain & byproduct particle system tuned for Android phones.
 * Zero allocations inside useFrame.
 */
export function GrainFlowParticles() {
  const meshRef = useRef<THREE.InstancedMesh>(null);
  const showFlow = useTrainerStore((s) => s.showFlow);
  const viewStyle = useTrainerStore((s) => s.viewStyle);
  const telemetry = useTrainerStore((s) => s.telemetry);
  const emergencyStop = useTrainerStore((s) => s.emergencyStop);

  const count = 360;

  const curves = useMemo(() => {
    const main = new THREE.CatmullRomCurve3([
      new THREE.Vector3(2.22, 0.72, 0.1), // intake hopper
      new THREE.Vector3(1.85, 0.65, -0.35), // elevator foot
      new THREE.Vector3(1.85, 3.15, -0.35), // elevator head
      new THREE.Vector3(0.95, 2.75, -0.45), // cleaner top
      new THREE.Vector3(0.95, 2.1, -0.25), // destoner exit
      new THREE.Vector3(0.92, 1.75, 0.15), // husker hopper
      new THREE.Vector3(0.84, 1.25, 0.15), // between rubber rollers
      new THREE.Vector3(0.12, 0.9, -0.55), // double elevator foot
      new THREE.Vector3(0.12, 2.55, -0.55), // double elevator top
      new THREE.Vector3(-0.35, 2.02, 0.2), // separator entry
      new THREE.Vector3(-1.05, 1.78, 0.2), // separator brown rice side
      new THREE.Vector3(-0.95, 0.56, 0.18), // whitener emery roll inside curved drum
      new THREE.Vector3(-1.72, 0.62, 0.22), // whitener discharge
      new THREE.Vector3(-2.18, 0.58, 0.24), // grader sifter
      new THREE.Vector3(-2.22, 0.54, 0.92), // white rice sack
    ]);

    const recirc = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-0.75, 1.98, 0.18),
      new THREE.Vector3(-0.2, 2.28, -0.1),
      new THREE.Vector3(0.28, 2.55, -0.45),
      new THREE.Vector3(0.88, 1.78, 0.12),
    ]);

    const stone = new THREE.CatmullRomCurve3([
      new THREE.Vector3(1.05, 2.2, -0.45),
      new THREE.Vector3(1.38, 1.98, -0.56),
      new THREE.Vector3(1.66, 1.65, -0.62),
      new THREE.Vector3(1.75, 0.4, -0.62),
    ]);

    const husk = new THREE.CatmullRomCurve3([
      new THREE.Vector3(1.05, 1.15, 0.05),
      new THREE.Vector3(1.48, 0.85, -0.25),
      new THREE.Vector3(1.76, 0.55, -0.48),
    ]);

    const bran = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-0.95, 1.05, 0.02),
      new THREE.Vector3(-1.55, 1.28, -0.45),
      new THREE.Vector3(-2.05, 1.55, -0.58),
      new THREE.Vector3(-2.62, 2.15, -0.58),
      new THREE.Vector3(-2.62, 1.15, -0.58),
    ]);

    return [main, recirc, stone, husk, bran];
  }, []);

  const records = useMemo<ParticleRecord[]>(() => {
    const arr: ParticleRecord[] = [];
    for (let i = 0; i < count; i++) {
      let stream = STREAM_MAIN;
      if (i >= 210 && i < 265) stream = STREAM_RECIRC;
      else if (i >= 265 && i < 285) stream = STREAM_STONE;
      else if (i >= 285 && i < 315) stream = STREAM_HUSK;
      else if (i >= 315) stream = STREAM_BRAN;

      arr.push({
        stream,
        t: Math.random(),
        speed: stream === STREAM_BRAN ? 0.34 : stream === STREAM_HUSK ? 0.28 : stream === STREAM_MAIN ? 0.085 : 0.16,
        jitterX: (Math.random() - 0.5) * 0.09,
        jitterY: (Math.random() - 0.5) * 0.06,
        jitterZ: (Math.random() - 0.5) * 0.09,
        scale: stream === STREAM_STONE ? 1.15 : stream === STREAM_BRAN ? 0.65 : 0.85 + Math.random() * 0.3,
      });
    }
    return arr;
  }, []);

  const dummy = useMemo(() => new THREE.Object3D(), []);
  const pos = useMemo(() => new THREE.Vector3(), []);
  const col = useMemo(() => new THREE.Color(), []);

  useFrame((_, delta) => {
    const mesh = meshRef.current;
    if (!mesh) return;

    const active = showFlow && viewStyle !== 'exploded';
    if (!active) {
      mesh.visible = false;
      return;
    }
    mesh.visible = true;

    const runningSpeed = emergencyStop
      ? 0
      : telemetry.isRunning
      ? telemetry.clogged
        ? 0.35
        : Math.max(0.25, telemetry.throughputKgH / 800)
      : 0;

    const recircCutoff = Math.max(0.18, telemetry.recircLoadPct / 58);
    const brokenRatio = telemetry.brokenRicePct / 100;

    for (let i = 0; i < count; i++) {
      const r = records[i];
      if (runningSpeed > 0) {
        r.t = (r.t + delta * r.speed * runningSpeed) % 1;
      }

      // Hide excess recirc particles when husking is efficient
      let visibleScale = r.scale;
      if (r.stream === STREAM_RECIRC) {
        const idxNorm = (i - 210) / 55;
        if (idxNorm > recircCutoff) visibleScale = 0;
      }

      curves[r.stream].getPointAt(r.t, pos);
      dummy.position.set(pos.x + r.jitterX, pos.y + r.jitterY, pos.z + r.jitterZ);
      dummy.scale.set(visibleScale * 0.042, visibleScale * 0.028, visibleScale * 0.068);
      dummy.rotation.set(r.t * 4, r.t * 6, 0);
      dummy.updateMatrix();
      mesh.setMatrixAt(i, dummy.matrix);

      // Color by grain transformation stage
      if (r.stream === STREAM_MAIN) {
        if (r.t < 0.42) col.copy(COLOR_PADDY);
        else if (r.t < 0.72) col.copy(COLOR_BROWN);
        else if (telemetry.clogged && r.t < 0.85) col.copy(COLOR_HOT);
        else if (r.t > 0.84 && (i % 100) / 100 < brokenRatio) col.copy(COLOR_BROKEN);
        else col.copy(COLOR_WHITE);
      } else if (r.stream === STREAM_RECIRC) {
        col.copy(COLOR_PADDY);
      } else if (r.stream === STREAM_STONE) {
        col.copy(COLOR_STONE);
      } else if (r.stream === STREAM_HUSK) {
        col.copy(COLOR_HUSK);
      } else {
        col.copy(COLOR_BRAN);
      }

      mesh.setColorAt(i, col);
    }

    mesh.instanceMatrix.needsUpdate = true;
    if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
  });

  return (
    <instancedMesh ref={meshRef} args={[undefined, undefined, count]} frustumCulled={false}>
      <sphereGeometry args={[1, 6, 5]} />
      <meshBasicMaterial />
    </instancedMesh>
  );
}
