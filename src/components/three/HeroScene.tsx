"use client";

import { Canvas, useFrame } from "@react-three/fiber";
import {
  ContactShadows,
  Environment,
  Float,
  Lightformer,
  Sparkles,
} from "@react-three/drei";
import { useRef } from "react";
import { DoubleSide, type Group } from "three";

const SPOKES = 10;
const LUGS = 5;

function Wheel() {
  const spin = useRef<Group>(null);
  const tilt = useRef<Group>(null);

  useFrame((state, delta) => {
    if (spin.current) spin.current.rotation.z -= delta * 0.4;
    if (tilt.current) {
      const targetY = state.pointer.x * 0.45 - 0.55;
      const targetX = -state.pointer.y * 0.25 + 0.08;
      tilt.current.rotation.y += (targetY - tilt.current.rotation.y) * 0.04;
      tilt.current.rotation.x += (targetX - tilt.current.rotation.x) * 0.04;
    }
  });

  return (
    <group ref={tilt} rotation={[0.08, -0.55, 0]}>
      {/* Brake caliper (static) */}
      <mesh position={[0.62, 0.62, -0.1]} rotation={[0, 0, -0.78]}>
        <boxGeometry args={[0.55, 0.22, 0.2]} />
        <meshStandardMaterial color="#c9a96e" metalness={0.7} roughness={0.28} />
      </mesh>

      <group ref={spin}>
        {/* Tyre */}
        <mesh>
          <torusGeometry args={[1.62, 0.42, 48, 160]} />
          <meshStandardMaterial color="#0d0d0f" roughness={0.88} metalness={0.05} />
        </mesh>

        {/* Rim lip */}
        <mesh position={[0, 0, 0.12]}>
          <torusGeometry args={[1.2, 0.065, 32, 160]} />
          <meshStandardMaterial color="#ebd9b4" metalness={1} roughness={0.15} />
        </mesh>

        {/* Barrel */}
        <mesh rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[1.17, 1.17, 0.5, 96, 1, true]} />
          <meshStandardMaterial
            color="#1a1a1f"
            metalness={0.9}
            roughness={0.35}
            side={DoubleSide}
          />
        </mesh>

        {/* Brake disc */}
        <mesh position={[0, 0, -0.15]} rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.92, 0.92, 0.05, 64]} />
          <meshStandardMaterial color="#3a3a42" metalness={0.95} roughness={0.4} />
        </mesh>

        {/* Twin spokes */}
        {Array.from({ length: SPOKES }).map((_, i) => {
          const angle = (i / SPOKES) * Math.PI * 2;
          return (
            <group key={i} rotation={[0, 0, angle]}>
              <mesh position={[0.66, 0.045, 0.12]} rotation={[0, 0, 0.045]}>
                <boxGeometry args={[1.05, 0.065, 0.1]} />
                <meshStandardMaterial color="#c9a96e" metalness={1} roughness={0.2} />
              </mesh>
              <mesh position={[0.66, -0.045, 0.12]} rotation={[0, 0, -0.045]}>
                <boxGeometry args={[1.05, 0.065, 0.1]} />
                <meshStandardMaterial color="#d9bf8c" metalness={1} roughness={0.22} />
              </mesh>
            </group>
          );
        })}

        {/* Hub */}
        <mesh position={[0, 0, 0.18]} rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.25, 0.3, 0.16, 48]} />
          <meshStandardMaterial color="#f3e7cc" metalness={1} roughness={0.12} />
        </mesh>

        {/* Lug nuts */}
        {Array.from({ length: LUGS }).map((_, i) => {
          const a = (i / LUGS) * Math.PI * 2;
          return (
            <mesh
              key={`lug-${i}`}
              position={[Math.cos(a) * 0.17, Math.sin(a) * 0.17, 0.28]}
              rotation={[Math.PI / 2, 0, 0]}
            >
              <cylinderGeometry args={[0.035, 0.035, 0.06, 6]} />
              <meshStandardMaterial color="#1a1a1f" metalness={1} roughness={0.3} />
            </mesh>
          );
        })}
      </group>
    </group>
  );
}

export default function HeroScene() {
  return (
    <Canvas
      dpr={[1, 1.75]}
      camera={{ position: [0, 0, 6.4], fov: 35 }}
      gl={{ antialias: true, alpha: true, powerPreference: "high-performance" }}
    >
      <ambientLight intensity={0.25} />
      <directionalLight position={[4, 5, 5]} intensity={1.3} color="#fff4e0" />
      <spotLight
        position={[-5, 3, 4]}
        intensity={45}
        angle={0.45}
        penumbra={1}
        color="#c9a96e"
      />

      <Float speed={1.3} rotationIntensity={0.15} floatIntensity={0.55}>
        <Wheel />
      </Float>

      <Sparkles
        count={70}
        scale={[9, 6, 3]}
        size={2.4}
        speed={0.3}
        color="#ebd9b4"
        opacity={0.55}
      />

      <ContactShadows
        position={[0, -2.4, 0]}
        opacity={0.55}
        scale={9}
        blur={2.8}
        far={4}
        color="#000000"
      />

      <Environment resolution={256}>
        <Lightformer
          form="rect"
          intensity={3}
          position={[0, 5, -2]}
          rotation={[Math.PI / 2, 0, 0]}
          scale={[10, 2, 1]}
        />
        <Lightformer
          form="ring"
          intensity={2.5}
          color="#ebd9b4"
          position={[-4, 1, 3]}
          rotation={[0, Math.PI / 3, 0]}
          scale={2.5}
        />
        <Lightformer
          form="rect"
          intensity={1.6}
          position={[4, -1, 2]}
          rotation={[0, -Math.PI / 3, 0]}
          scale={[3, 6, 1]}
        />
        <Lightformer
          form="rect"
          intensity={1}
          color="#c9a96e"
          position={[0, -4, 1]}
          rotation={[-Math.PI / 2, 0, 0]}
          scale={[8, 3, 1]}
        />
      </Environment>
    </Canvas>
  );
}
