import { useRef, useMemo } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { Environment, Float, PerspectiveCamera } from '@react-three/drei';
import * as THREE from 'three';

function VoxelG({ position, scale = 1 }: { position: [number, number, number], scale?: number }) {
  const group = useRef<THREE.Group>(null);
  
  // Define the voxel grid for "G"
  // 5x5 grid, 0,0 is center
  const voxels = useMemo(() => {
    const coords: [number, number, number][] = [];
    const size = 5;
    const offset = Math.floor(size / 2);
    
    // Simple 5x5 G shape logic
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        // Top bar
        if (y === 4 && x > 0) coords.push([x - offset, y - offset, 0]);
        // Bottom bar
        if (y === 0 && x > 0) coords.push([x - offset, y - offset, 0]);
        // Left bar
        if (x === 0 && y > 0 && y < 4) coords.push([x - offset, y - offset, 0]);
        // Middle right bar
        if (y === 2 && x >= 2) coords.push([x - offset, y - offset, 0]);
        // Bottom right corner vertical
        if (y === 1 && x === 4) coords.push([x - offset, y - offset, 0]);
        // Top left corner
        if (y === 4 && x === 0) coords.push([x - offset, y - offset, 0]);
        // Bottom left corner
        if (y === 0 && x === 0) coords.push([x - offset, y - offset, 0]);
      }
    }
    return coords;
  }, []);

  useFrame((state) => {
    if (group.current) {
      group.current.rotation.y += 0.005;
      group.current.rotation.x = Math.sin(state.clock.getElapsedTime() * 0.5) * 0.1;
    }
  });

  return (
    <group ref={group} position={position} scale={[scale, scale, scale]}>
      {voxels.map((pos, i) => (
        <mesh key={i} position={pos}>
          <boxGeometry args={[0.95, 0.95, 0.95]} />
          <meshPhysicalMaterial 
            color="#ffffff" 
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

export function Hero3D() {
  return (
    <div className="w-full h-full absolute inset-0 pointer-events-none z-0">
      <Canvas>
        <PerspectiveCamera makeDefault position={[0, 0, 10]} fov={50} />
        <ambientLight intensity={0.5} />
        <spotLight position={[10, 10, 10]} angle={0.15} penumbra={1} intensity={1} />
        <pointLight position={[-10, -10, -10]} intensity={1} />
        
        <Float speed={2} rotationIntensity={0.5} floatIntensity={0.5}>
          <VoxelG position={[3.5, 1.5, 0]} scale={0.4} />
        </Float>
        
        <Environment preset="city" />
      </Canvas>
    </div>
  );
}
