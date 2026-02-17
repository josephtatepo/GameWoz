import { useRef, useMemo, useState, useEffect } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { Environment, Float, PerspectiveCamera, PresentationControls } from '@react-three/drei';
import * as THREE from 'three';

const COLORS = [
  "#ffffff", // White
  "#ff3333", // Red
  "#33ff33", // Green
  "#3333ff", // Blue
  "#ffff33", // Yellow
  "#33ffff", // Cyan
  "#ff33ff", // Magenta
  "#ff8800", // Orange
];

function VoxelG({ position, scale = 1 }: { position: [number, number, number], scale?: number }) {
  const group = useRef<THREE.Group>(null);
  const [activeColor, setActiveColor] = useState(COLORS[0]);
  const [isAutoRotating, setIsAutoRotating] = useState(true);
  const timerRef = useRef<NodeJS.Timeout | null>(null);

  // Change color every 2 seconds
  useEffect(() => {
    const interval = setInterval(() => {
      const randomColor = COLORS[Math.floor(Math.random() * COLORS.length)];
      setActiveColor(randomColor);
    }, 2000);
    return () => clearInterval(interval);
  }, []);
  
  // Define the voxel grid for "G"
  // 4x5 grid (width 4, height 5)
  const voxels = useMemo(() => {
    const coords: [number, number, number][] = [];
    const width = 4;
    const height = 5;
    const offsetX = (width - 1) / 2;
    const offsetY = (height - 1) / 2;
    
    // G shape logic for 4x5
    for (let y = 0; y < height; y++) {
      for (let x = 0; x < width; x++) {
        // Top bar (y=4, all x except maybe first if rounded?) -> Let's do full top bar except x=0 if we want curve
        // Standard blocky G:
        
        // Top bar: y=4, x>0
        if (y === 4 && x > 0) coords.push([x - offsetX, y - offsetY, 0]);
        
        // Bottom bar: y=0, x>0
        if (y === 0 && x > 0) coords.push([x - offsetX, y - offsetY, 0]);
        
        // Left bar: x=0, y>0, y<4
        if (x === 0 && y > 0 && y < 4) coords.push([x - offsetX, y - offsetY, 0]);
        
        // Middle right bar (short): y=2, x>=2
        if (y === 2 && x >= 2) coords.push([x - offsetX, y - offsetY, 0]);
        
        // Bottom right corner vertical: y=1, x=3 (last col)
        if (y === 1 && x === 3) coords.push([x - offsetX, y - offsetY, 0]);
        
        // Top left corner (optional pixel)
        if (y === 4 && x === 0) coords.push([x - offsetX, y - offsetY, 0]);
        
        // Bottom left corner (optional pixel)
        if (y === 0 && x === 0) coords.push([x - offsetX, y - offsetY, 0]);
      }
    }
    return coords;
  }, []);

  useFrame((state) => {
    if (group.current && isAutoRotating) {
      group.current.rotation.y += 0.005;
      group.current.rotation.x = Math.sin(state.clock.getElapsedTime() * 0.5) * 0.1;
    }
  });

  const handlePointerDown = () => {
    setIsAutoRotating(false);
    if (timerRef.current) clearTimeout(timerRef.current);
  };

  const handlePointerUp = () => {
    if (timerRef.current) clearTimeout(timerRef.current);
    timerRef.current = setTimeout(() => {
      setIsAutoRotating(true);
    }, 3000);
  };

  return (
    <group 
      ref={group} 
      position={position} 
      scale={[scale, scale, scale]}
      onPointerDown={handlePointerDown}
      onPointerUp={handlePointerUp}
      onPointerLeave={handlePointerUp}
    >
      {voxels.map((pos, i) => (
        <mesh key={i} position={pos}>
          <boxGeometry args={[0.95, 0.95, 0.95]} />
          <meshPhysicalMaterial 
            color={activeColor}
            roughness={0.2}
            metalness={0.1}
            transmission={0.6} // Glass-like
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
          global={false} // dragging anywhere does not work, only on object
          cursor={true}
          snap={false} // snap back to original position
          speed={1.5}
          zoom={1}
          rotation={[0, 0, 0]}
          polar={[-Math.PI / 4, Math.PI / 4]} // Vertical limits
          azimuth={[-Math.PI / 4, Math.PI / 4]} // Horizontal limits
        >
          <Float speed={2} rotationIntensity={0.5} floatIntensity={0.5}>
             {/* Position adjusted to be next to text */}
            <VoxelG position={[4.2, -0.2, 0]} scale={0.6} />
          </Float>
        </PresentationControls>
        
        <Environment preset="city" />
      </Canvas>
    </div>
  );
}
