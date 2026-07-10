// frontend/src/components/Aircraft3D.jsx
import { Canvas, useFrame } from '@react-three/fiber';
import { OrbitControls, Stars, Environment } from '@react-three/drei';
import { useRef, useMemo } from 'react';
import * as THREE from 'three';

function AircraftModel({ pitch = 0, roll = 0 }) {
  const groupRef = useRef();

  // Smooth animation
  useFrame((state) => {
    if (groupRef.current) {
      // Convert degrees to radians and apply damping for realistic motion
      const targetPitch = (pitch * Math.PI) / 180;
      const targetRoll = (roll * Math.PI) / 180;

      groupRef.current.rotation.x = THREE.MathUtils.lerp(
        groupRef.current.rotation.x,
        targetPitch * 0.8,
        0.1
      );
      
      groupRef.current.rotation.z = THREE.MathUtils.lerp(
        groupRef.current.rotation.z,
        targetRoll * 0.8,
        0.1
      );
    }
  });

  return (
    <group ref={groupRef}>
      {/* Main Fuselage */}
      <mesh position={[0, 0, 0]}>
        <cylinderGeometry args={[0.6, 0.8, 12, 8]} />
        <meshStandardMaterial color="#1e2937" metalness={0.8} roughness={0.3} />
      </mesh>

      {/* Wings */}
      <mesh position={[0, 0.5, -1]} rotation={[0.1, 0, 0]}>
        <boxGeometry args={[14, 0.4, 3]} />
        <meshStandardMaterial color="#334155" metalness={0.9} />
      </mesh>

      {/* Tail */}
      <mesh position={[0, 1.5, -5]}>
        <boxGeometry args={[6, 0.3, 2]} />
        <meshStandardMaterial color="#334155" metalness={0.9} />
      </mesh>

      {/* Vertical Stabilizer */}
      <mesh position={[0, 3, -5]} rotation={[0, 0, 0]}>
        <boxGeometry args={[0.4, 4, 2]} />
        <meshStandardMaterial color="#475569" metalness={0.9} />
      </mesh>

      {/* Cockpit / Nose */}
      <mesh position={[0, 0, 5.5]}>
        <coneGeometry args={[0.8, 3, 8]} />
        <meshStandardMaterial color="#0f172a" metalness={0.9} emissive="#1e40af" emissiveIntensity={0.2} />
      </mesh>

      {/* Engines */}
      <mesh position={[4.5, -0.5, -1]}>
        <cylinderGeometry args={[0.5, 0.5, 4, 12]} />
        <meshStandardMaterial color="#1e2937" metalness={0.95} />
      </mesh>
      <mesh position={[-4.5, -0.5, -1]}>
        <cylinderGeometry args={[0.5, 0.5, 4, 12]} />
        <meshStandardMaterial color="#1e2937" metalness={0.95} />
      </mesh>
    </group>
  );
}

export default function Aircraft3D({ pitch = 0, roll = 0 }) {
  return (
    <div className="w-full h-full bg-gradient-to-b from-slate-950 to-blue-950">
      <Canvas
        camera={{ position: [0, 18, 35], fov: 45 }}
        style={{ background: 'transparent' }}
      >
        {/* Lighting */}
        <ambientLight intensity={0.4} />
        <pointLight position={[20, 30, 20]} intensity={1.2} color="#a5f3fc" />
        <pointLight position={[-20, -10, -20]} intensity={0.6} color="#67e8f9" />

        {/* Aircraft */}
        <AircraftModel pitch={pitch} roll={roll} />

        {/* Environment */}
        <Stars radius={300} depth={50} count={800} factor={4} saturation={0} fade speed={1} />
        <Environment preset="night" />

        {/* Grid and Axes for Reference */}
        <gridHelper args={[100, 30, '#334155', '#1e2937']} position={[0, -8, 0]} />
        <axesHelper args={[15]} position={[0, 0, 0]} />

        {/* Camera Controls */}
        <OrbitControls 
          enablePan={true}
          enableZoom={true}
          enableRotate={true}
          minDistance={10}
          maxDistance={80}
          target={[0, 0, 0]}
        />
      </Canvas>
    </div>
  );
}