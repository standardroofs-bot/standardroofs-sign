"use client";

import { useRef } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { Float, RoundedBox } from "@react-three/drei";
import type { Group, Mesh } from "three";

export type SceneVariant =
  | "pricing"
  | "workflow"
  | "features"
  | "security"
  | "industry"
  | "integrations"
  | "emblem";

function PricingPrism() {
  const group = useRef<Group>(null);
  useFrame((state, delta) => {
    if (!group.current) return;
    group.current.rotation.y += delta * 0.45;
    group.current.rotation.x = Math.sin(state.clock.elapsedTime * 0.5) * 0.1;
  });
  return (
    <Float speed={2} rotationIntensity={0.25} floatIntensity={0.6}>
      <group ref={group}>
        <RoundedBox args={[1.9, 0.28, 1.3]} radius={0.08} position={[0, -0.75, 0]}>
          <meshStandardMaterial color="#DBEAFE" metalness={0.2} roughness={0.25} />
        </RoundedBox>
        <RoundedBox args={[1.55, 0.3, 1.05]} radius={0.08} position={[0, -0.35, 0]}>
          <meshStandardMaterial color="#60A5FA" metalness={0.35} roughness={0.2} />
        </RoundedBox>
        <RoundedBox args={[1.2, 0.32, 0.85]} radius={0.08} position={[0, 0.08, 0]}>
          <meshStandardMaterial color="#2563EB" metalness={0.5} roughness={0.18} />
        </RoundedBox>
        <mesh position={[0, 0.82, 0]} rotation={[0.3, 0.4, 0]}>
          <octahedronGeometry args={[0.42, 0]} />
          <meshStandardMaterial color="#1D4ED8" metalness={0.75} roughness={0.12} emissive="#2563EB" emissiveIntensity={0.25} />
        </mesh>
      </group>
    </Float>
  );
}

function WorkflowPipeline() {
  const group = useRef<Group>(null);
  useFrame((state) => {
    if (!group.current) return;
    group.current.rotation.y = Math.sin(state.clock.elapsedTime * 0.35) * 0.28;
    group.current.rotation.x = 0.12;
  });
  const nodes: [number, number, string][] = [
    [-1.45, 0.18, "#93C5FD"],
    [-0.48, -0.18, "#60A5FA"],
    [0.48, 0.18, "#3B82F6"],
    [1.45, -0.12, "#1D4ED8"],
  ];
  return (
    <Float speed={1.8} floatIntensity={0.45}>
      <group ref={group}>
        <mesh rotation={[0, 0, Math.PI / 2]} position={[0, 0, 0]}>
          <cylinderGeometry args={[0.04, 0.04, 3.0, 16]} />
          <meshStandardMaterial color="#BFDBFE" metalness={0.5} roughness={0.25} />
        </mesh>
        {nodes.map(([x, y, col], i) => (
          <group key={i} position={[x, y, 0]}>
            <RoundedBox args={[0.56, 0.56, 0.28]} radius={0.1}>
              <meshStandardMaterial color={col} metalness={0.45} roughness={0.2} />
            </RoundedBox>
            <mesh position={[0, 0, 0.22]}>
              <sphereGeometry args={[0.1, 16, 16]} />
              <meshStandardMaterial color="#FFFFFF" emissive="#93C5FD" emissiveIntensity={0.4} />
            </mesh>
          </group>
        ))}
      </group>
    </Float>
  );
}

function LayeredDoc() {
  const group = useRef<Group>(null);
  useFrame((state, delta) => {
    if (!group.current) return;
    group.current.rotation.y = -0.35 + Math.sin(state.clock.elapsedTime * 0.5) * 0.22;
    group.current.rotation.x = 0.18 + Math.cos(state.clock.elapsedTime * 0.4) * 0.06;
    group.current.position.y = Math.sin(state.clock.elapsedTime * 0.9) * 0.08;
    void delta;
  });
  return (
    <group ref={group}>
      <RoundedBox args={[1.65, 2.1, 0.08]} radius={0.08} position={[-0.2, -0.15, -0.45]}>
        <meshStandardMaterial color="#DBEAFE" roughness={0.28} metalness={0.15} />
      </RoundedBox>
      <RoundedBox args={[1.65, 2.1, 0.08]} radius={0.08} position={[0, 0, 0]}>
        <meshStandardMaterial color="#FFFFFF" roughness={0.2} metalness={0.08} />
      </RoundedBox>
      <RoundedBox args={[1.05, 0.32, 0.1]} radius={0.06} position={[0.18, -0.48, 0.38]}>
        <meshStandardMaterial color="#2563EB" roughness={0.2} metalness={0.4} />
      </RoundedBox>
      <mesh position={[-0.45, 0.55, 0.42]}>
        <cylinderGeometry args={[0.26, 0.26, 0.09, 28]} />
        <meshStandardMaterial color="#60A5FA" metalness={0.6} roughness={0.2} />
      </mesh>
      <RoundedBox args={[0.65, 0.2, 0.08]} radius={0.05} position={[0.28, 0.45, 0.32]}>
        <meshStandardMaterial color="#93C5FD" roughness={0.25} metalness={0.2} />
      </RoundedBox>
    </group>
  );
}

function SecurityShield() {
  const ring1 = useRef<Mesh>(null);
  const ring2 = useRef<Mesh>(null);
  const core = useRef<Mesh>(null);
  useFrame((state, delta) => {
    if (ring1.current) ring1.current.rotation.z += delta * 0.65;
    if (ring2.current) {
      ring2.current.rotation.x += delta * 0.5;
      ring2.current.rotation.y += delta * 0.35;
    }
    if (core.current) {
      core.current.rotation.y -= delta * 0.4;
      core.current.scale.setScalar(1 + Math.sin(state.clock.elapsedTime * 2) * 0.04);
    }
  });
  return (
    <Float speed={1.6} floatIntensity={0.4}>
      <group>
        <mesh ref={core}>
          <icosahedronGeometry args={[0.68, 1]} />
          <meshStandardMaterial color="#2563EB" metalness={0.65} roughness={0.18} emissive="#1D4ED8" emissiveIntensity={0.2} />
        </mesh>
        <mesh ref={ring1} rotation={[Math.PI / 3, 0.2, 0]}>
          <torusGeometry args={[1.15, 0.045, 16, 64]} />
          <meshStandardMaterial color="#60A5FA" metalness={0.75} roughness={0.2} />
        </mesh>
        <mesh ref={ring2} rotation={[-Math.PI / 4, 0.5, 0]}>
          <torusGeometry args={[1.42, 0.03, 16, 64]} />
          <meshStandardMaterial color="#BFDBFE" metalness={0.6} roughness={0.25} />
        </mesh>
      </group>
    </Float>
  );
}

function IndustryCard() {
  const group = useRef<Group>(null);
  useFrame((state) => {
    if (!group.current) return;
    group.current.rotation.y = -0.32 + Math.sin(state.clock.elapsedTime * 0.55) * 0.2;
    group.current.rotation.z = -0.06 + Math.cos(state.clock.elapsedTime * 0.4) * 0.03;
  });
  return (
    <Float speed={2} floatIntensity={0.5}>
      <group ref={group}>
        <RoundedBox args={[1.65, 2.1, 0.09]} radius={0.1} position={[0.16, -0.1, -0.18]}>
          <meshStandardMaterial color="#BFDBFE" roughness={0.25} metalness={0.25} />
        </RoundedBox>
        <RoundedBox args={[1.65, 2.1, 0.09]} radius={0.1} position={[0, 0, 0]}>
          <meshStandardMaterial color="#FFFFFF" roughness={0.18} metalness={0.08} />
        </RoundedBox>
        <mesh position={[0.72, -0.72, 0.26]} rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.38, 0.38, 0.12, 32]} />
          <meshStandardMaterial color="#2563EB" metalness={0.7} roughness={0.16} />
        </mesh>
      </group>
    </Float>
  );
}

function OrbitalHub() {
  const orbit = useRef<Group>(null);
  useFrame((_, delta) => {
    if (orbit.current) orbit.current.rotation.y += delta * 0.55;
  });
  return (
    <Float speed={1.5} floatIntensity={0.35}>
      <group>
        <mesh>
          <sphereGeometry args={[0.56, 32, 32]} />
          <meshStandardMaterial color="#2563EB" metalness={0.65} roughness={0.16} emissive="#1D4ED8" emissiveIntensity={0.18} />
        </mesh>
        <mesh rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[1.38, 0.025, 16, 64]} />
          <meshStandardMaterial color="#93C5FD" metalness={0.5} roughness={0.2} />
        </mesh>
        <group ref={orbit}>
          {[
            [1.38, 0, 0, "#10B981"],
            [-1.38, 0, 0, "#3B82F6"],
            [0, 0, 1.38, "#60A5FA"],
            [0, 0, -1.38, "#1D4ED8"],
          ].map(([x, y, z, col], i) => (
            <mesh key={i} position={[x as number, y as number, z as number]}>
              <sphereGeometry args={[0.2, 24, 24]} />
              <meshStandardMaterial color={col as string} metalness={0.5} roughness={0.2} />
            </mesh>
          ))}
        </group>
      </group>
    </Float>
  );
}

function EmblemGlobe() {
  const group = useRef<Group>(null);
  useFrame((_, delta) => {
    if (group.current) group.current.rotation.y += delta * 0.35;
  });
  return (
    <Float speed={1.8} floatIntensity={0.45}>
      <group ref={group}>
        <mesh>
          <dodecahedronGeometry args={[0.85, 0]} />
          <meshStandardMaterial color="#2563EB" wireframe metalness={0.5} roughness={0.2} />
        </mesh>
        <mesh>
          <sphereGeometry args={[0.55, 24, 24]} />
          <meshStandardMaterial color="#DBEAFE" metalness={0.4} roughness={0.22} />
        </mesh>
      </group>
    </Float>
  );
}

export default function Subpage3DCanvas({ variant }: { variant: SceneVariant }) {
  return (
    <Canvas camera={{ position: [0, 0, 4.6], fov: 40 }} dpr={[1, 1.5]} gl={{ alpha: true, antialias: true }}>
      <ambientLight intensity={1.1} />
      <directionalLight position={[4, 6, 5]} intensity={1.6} color="#FFFFFF" />
      <directionalLight position={[-4, -2, 3]} intensity={0.7} color="#93C5FD" />
      {variant === "pricing" && <PricingPrism />}
      {variant === "workflow" && <WorkflowPipeline />}
      {variant === "features" && <LayeredDoc />}
      {variant === "security" && <SecurityShield />}
      {variant === "industry" && <IndustryCard />}
      {variant === "integrations" && <OrbitalHub />}
      {variant === "emblem" && <EmblemGlobe />}
    </Canvas>
  );
}
