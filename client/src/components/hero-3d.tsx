import { useRef, useMemo, useEffect } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { Environment, Float, PerspectiveCamera } from '@react-three/drei';
import * as THREE from 'three';

const COLORS = [
  new THREE.Color("#ffffff"),
  new THREE.Color("#ff3333"),
  new THREE.Color("#33ff33"),
  new THREE.Color("#3333ff"),
  new THREE.Color("#ffff33"),
  new THREE.Color("#33ffff"),
  new THREE.Color("#ff33ff"),
  new THREE.Color("#ff8800"),
];

const COLOR_CYCLE_DURATION = 3;

function VoxelG({ position, scale = 1 }: { position: [number, number, number], scale?: number }) {
  const group = useRef<THREE.Group>(null);
  const materialsRef = useRef<THREE.MeshPhysicalMaterial[]>([]);
  const isDragging = useRef(false);
  const previousMouse = useRef({ x: 0, y: 0 });
  const velocity = useRef({ x: 0, y: 0 });
  const autoRotateSpeed = useRef(0.008);
  const resumeTimer = useRef(0);

  const voxels = useMemo(() => {
    const coords: [number, number, number][] = [];
    const width = 4;
    const height = 5;
    const offsetX = (width - 1) / 2;
    const offsetY = (height - 1) / 2;

    for (let y = 0; y < height; y++) {
      for (let x = 0; x < width; x++) {
        if (y === 4 && x > 0) coords.push([x - offsetX, y - offsetY, 0]);
        if (y === 0 && x > 0) coords.push([x - offsetX, y - offsetY, 0]);
        if (x === 0 && y > 0 && y < 4) coords.push([x - offsetX, y - offsetY, 0]);
        if (y === 2 && x >= 2) coords.push([x - offsetX, y - offsetY, 0]);
        if (y === 1 && x === 3) coords.push([x - offsetX, y - offsetY, 0]);
        if (y === 4 && x === 0) coords.push([x - offsetX, y - offsetY, 0]);
        if (y === 0 && x === 0) coords.push([x - offsetX, y - offsetY, 0]);
      }
    }
    return coords;
  }, []);

  useFrame((state, delta) => {
    if (!group.current) return;

    const t = state.clock.getElapsedTime();
    const colorIndex = Math.floor(t / COLOR_CYCLE_DURATION) % COLORS.length;
    const nextIndex = (colorIndex + 1) % COLORS.length;
    const progress = (t % COLOR_CYCLE_DURATION) / COLOR_CYCLE_DURATION;
    const smoothProgress = progress * progress * (3 - 2 * progress);

    const currentColor = new THREE.Color().lerpColors(COLORS[colorIndex], COLORS[nextIndex], smoothProgress);

    materialsRef.current.forEach((mat, i) => {
      if (mat) {
        const voxelOffset = i * 0.06;
        const offsetProgress = ((t + voxelOffset) % COLOR_CYCLE_DURATION) / COLOR_CYCLE_DURATION;
        const smoothOffsetProgress = offsetProgress * offsetProgress * (3 - 2 * offsetProgress);
        const voxelColorIdx = Math.floor((t + voxelOffset) / COLOR_CYCLE_DURATION) % COLORS.length;
        const voxelNextIdx = (voxelColorIdx + 1) % COLORS.length;
        mat.color.lerpColors(COLORS[voxelColorIdx], COLORS[voxelNextIdx], smoothOffsetProgress);
      }
    });

    if (isDragging.current) {
      resumeTimer.current = 2;
    } else {
      if (resumeTimer.current > 0) {
        resumeTimer.current -= delta;
      }

      velocity.current.x *= 0.96;
      velocity.current.y *= 0.96;

      if (Math.abs(velocity.current.x) > 0.0001 || Math.abs(velocity.current.y) > 0.0001) {
        group.current.rotation.y += velocity.current.x;
        group.current.rotation.x += velocity.current.y;
        group.current.rotation.x = THREE.MathUtils.clamp(group.current.rotation.x, -Math.PI / 3, Math.PI / 3);
      }

      if (resumeTimer.current <= 0) {
        const targetAutoSpeed = 0.008;
        autoRotateSpeed.current += (targetAutoSpeed - autoRotateSpeed.current) * 0.02;
        group.current.rotation.y += autoRotateSpeed.current;
        group.current.rotation.x += (Math.sin(t * 0.5) * 0.1 - group.current.rotation.x) * 0.02;
      }
    }
  });

  const { gl } = useThree();

  useEffect(() => {
    const canvas = gl.domElement;

    const onPointerDown = (e: PointerEvent) => {
      isDragging.current = true;
      previousMouse.current = { x: e.clientX, y: e.clientY };
      velocity.current = { x: 0, y: 0 };
      autoRotateSpeed.current = 0;
      canvas.setPointerCapture(e.pointerId);
    };

    const onPointerMove = (e: PointerEvent) => {
      if (!isDragging.current) return;
      const dx = (e.clientX - previousMouse.current.x) * 0.008;
      const dy = (e.clientY - previousMouse.current.y) * 0.008;
      velocity.current = { x: dx, y: dy };
      if (group.current) {
        group.current.rotation.y += dx;
        group.current.rotation.x += dy;
        group.current.rotation.x = THREE.MathUtils.clamp(group.current.rotation.x, -Math.PI / 3, Math.PI / 3);
      }
      previousMouse.current = { x: e.clientX, y: e.clientY };
    };

    const onPointerUp = (e: PointerEvent) => {
      isDragging.current = false;
      canvas.releasePointerCapture(e.pointerId);
    };

    canvas.addEventListener('pointerdown', onPointerDown);
    canvas.addEventListener('pointermove', onPointerMove);
    canvas.addEventListener('pointerup', onPointerUp);
    canvas.addEventListener('pointerleave', onPointerUp);

    return () => {
      canvas.removeEventListener('pointerdown', onPointerDown);
      canvas.removeEventListener('pointermove', onPointerMove);
      canvas.removeEventListener('pointerup', onPointerUp);
      canvas.removeEventListener('pointerleave', onPointerUp);
    };
  }, [gl]);

  return (
    <group
      ref={group}
      position={position}
      scale={[scale, scale, scale]}
    >
      {voxels.map((pos, i) => (
        <mesh key={i} position={pos}>
          <boxGeometry args={[0.95, 0.95, 0.95]} />
          <meshPhysicalMaterial
            ref={(mat) => { if (mat) materialsRef.current[i] = mat; }}
            color={"#ffffff"}
            roughness={0.2}
            metalness={0.1}
            transmission={0.6}
            thickness={2}
            ior={1.5}
            transparent
            opacity={0.8}
          />
        </mesh>
      ))}
    </group>
  );
}

function isWebGLAvailable() {
  try {
    const canvas = document.createElement("canvas");
    return !!(canvas.getContext("webgl2") || canvas.getContext("webgl"));
  } catch {
    return false;
  }
}

export function Hero3D() {
  if (!isWebGLAvailable()) return null;

  return (
    <div className="w-full h-[600px] absolute inset-0 z-20 pointer-events-auto">
      <Canvas>
        <PerspectiveCamera makeDefault position={[0, 0, 10]} fov={50} />
        <ambientLight intensity={0.5} />
        <spotLight position={[10, 10, 10]} angle={0.15} penumbra={1} intensity={1} />
        <pointLight position={[-10, -10, -10]} intensity={1} />

        <Float speed={2} rotationIntensity={0.5} floatIntensity={0.5}>
          <VoxelG position={[4.2, -0.2, 0]} scale={0.6} />
        </Float>

        <Environment preset="city" />
      </Canvas>
    </div>
  );
}
