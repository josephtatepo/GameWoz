import { useRef, useMemo, useState, useEffect } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { Environment, Float, PerspectiveCamera, PresentationControls } from '@react-three/drei';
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

function VoxelG({ position, scale = 1 }: { position: [number, number, number], scale?: number }) {
  const group = useRef<THREE.Group>(null);
  const materialsRef = useRef<THREE.MeshPhysicalMaterial[]>([]);
  const colorState = useRef({
    current: COLORS[0].clone(),
    target: COLORS[1].clone(),
    progress: 0,
  });
  const [isAutoRotating, setIsAutoRotating] = useState(true);
  const timerRef = useRef<NodeJS.Timeout | null>(null);
  const autoRotSpeed = useRef(0.005);
  const manualVelocity = useRef({ x: 0, y: 0 });
  const lastPointer = useRef({ x: 0, y: 0 });
  const isDragging = useRef(false);

  useEffect(() => {
    const interval = setInterval(() => {
      const nextColor = COLORS[Math.floor(Math.random() * COLORS.length)];
      colorState.current.current.copy(colorState.current.target);
      colorState.current.target.copy(nextColor);
      colorState.current.progress = 0;
    }, 3000);
    return () => clearInterval(interval);
  }, []);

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

    const cs = colorState.current;
    cs.progress = Math.min(cs.progress + delta * 0.4, 1);
    const interpolated = cs.current.clone().lerp(cs.target, cs.progress);
    materialsRef.current.forEach((mat) => {
      mat.color.copy(interpolated);
      mat.emissive.copy(interpolated).multiplyScalar(0.15);
    });

    if (isAutoRotating) {
      manualVelocity.current.x *= 0.95;
      manualVelocity.current.y *= 0.95;
      group.current.rotation.y += autoRotSpeed.current + manualVelocity.current.y;
      group.current.rotation.x = Math.sin(state.clock.getElapsedTime() * 0.5) * 0.1 + manualVelocity.current.x;
    } else {
      group.current.rotation.y += manualVelocity.current.y;
      group.current.rotation.x += manualVelocity.current.x;
      manualVelocity.current.x *= 0.95;
      manualVelocity.current.y *= 0.95;
    }
  });

  const handlePointerDown = (e: any) => {
    e.stopPropagation();
    isDragging.current = true;
    setIsAutoRotating(false);
    lastPointer.current = { x: e.clientX || 0, y: e.clientY || 0 };
    if (timerRef.current) clearTimeout(timerRef.current);
  };

  const handlePointerMove = (e: any) => {
    if (!isDragging.current) return;
    const dx = (e.clientX || 0) - lastPointer.current.x;
    const dy = (e.clientY || 0) - lastPointer.current.y;
    manualVelocity.current.y = dx * 0.008;
    manualVelocity.current.x = dy * 0.008;
    lastPointer.current = { x: e.clientX || 0, y: e.clientY || 0 };
  };

  const handlePointerUp = () => {
    isDragging.current = false;
    if (timerRef.current) clearTimeout(timerRef.current);
    timerRef.current = setTimeout(() => {
      setIsAutoRotating(true);
    }, 2000);
  };

  return (
    <group
      ref={group}
      position={position}
      scale={[scale, scale, scale]}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      onPointerLeave={handlePointerUp}
    >
      {voxels.map((pos, i) => (
        <mesh key={i} position={pos}>
          <boxGeometry args={[0.95, 0.95, 0.95]} />
          <meshPhysicalMaterial
            ref={(mat) => { if (mat) materialsRef.current[i] = mat; }}
            color="#ffffff"
            emissive="#ffffff"
            emissiveIntensity={0.15}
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

        <PresentationControls
          global={false}
          cursor={true}
          snap={false}
          speed={2}
          zoom={1}
          rotation={[0, 0, 0]}
          polar={[-Math.PI / 3, Math.PI / 3]}
          azimuth={[-Math.PI / 2, Math.PI / 2]}
        >
          <Float speed={2} rotationIntensity={0.5} floatIntensity={0.5}>
            <VoxelG position={[4.2, -0.2, 0]} scale={0.6} />
          </Float>
        </PresentationControls>

        <Environment preset="city" />
      </Canvas>
    </div>
  );
}
