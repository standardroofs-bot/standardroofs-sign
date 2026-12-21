"use client";

import { Canvas, useFrame } from "@react-three/fiber";
import { ContactShadows, Environment, Float, Lightformer, RoundedBox, Sparkles } from "@react-three/drei";
import { useMemo, useRef } from "react";
import * as THREE from "three";

function PaperSurface() {
  const texture = useMemo(() => {
    const canvas = document.createElement("canvas"); canvas.width = 900; canvas.height = 1200;
    const ctx = canvas.getContext("2d")!;
    ctx.fillStyle = "#fcfcfb"; ctx.fillRect(0, 0, 900, 1200);
    ctx.fillStyle = "#153468"; ctx.fillRect(74, 70, 37, 37); ctx.fillStyle = "#fff"; ctx.font = "bold 24px Arial"; ctx.fillText("S", 85, 97);
    ctx.fillStyle = "#162d50"; ctx.font = "600 22px Arial"; ctx.fillText("STANDARD ESIGNATURE", 128, 97);
    ctx.fillStyle = "#8794a6"; ctx.font = "13px Arial"; ctx.fillText("AGREEMENT  /  001", 660, 96);
    ctx.strokeStyle = "#dce3ed"; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(74, 133); ctx.lineTo(826, 133); ctx.stroke();
    ctx.fillStyle = "#132b4c"; ctx.font = "600 43px Georgia"; ctx.fillText("Service agreement", 74, 218);
    ctx.fillStyle = "#62728a"; ctx.font = "18px Arial"; ctx.fillText("Prepared for Jordan Lee", 74, 254);
    const section = (y: number, title: string) => { ctx.fillStyle = "#1e3554"; ctx.font = "bold 17px Arial"; ctx.fillText(title, 74, y); ctx.fillStyle = "#c6d0dc"; [0,1,2,3].forEach((n) => { ctx.fillRect(74, y + 23 + n * 19, n === 3 ? 470 : 720 - n * 25, 3); }); };
    section(322, "1. Scope of services"); section(480, "2. Terms and conditions");
    ctx.fillStyle = "#f1f5fb"; ctx.fillRect(74, 660, 500, 145); ctx.strokeStyle = "#b9cbe4"; ctx.lineWidth = 2; ctx.strokeRect(74, 660, 500, 145);
    ctx.fillStyle = "#607895"; ctx.font = "14px Arial"; ctx.fillText("CUSTOMER SIGNATURE", 94, 690);
    ctx.fillStyle = "#1748e8"; ctx.font = "italic 38px Georgia"; ctx.fillText("Jordan Lee", 95, 765);
    ctx.fillStyle = "#607895"; ctx.font = "14px Arial"; ctx.fillText("Signature received", 74, 840);
    ctx.strokeStyle = "#dce3ed"; ctx.beginPath(); ctx.moveTo(74, 1058); ctx.lineTo(826, 1058); ctx.stroke();
    ctx.fillStyle = "#738197"; ctx.font = "13px Arial"; ctx.fillText("Integrity record attached on completion", 74, 1092);
    const map = new THREE.CanvasTexture(canvas); map.colorSpace = THREE.SRGBColorSpace; map.anisotropy = 8; return map;
  }, []);
  return <mesh position={[0, 0, .061]} receiveShadow>
    <planeGeometry args={[2.8, 3.72]} /><meshPhysicalMaterial map={texture} roughness={.83} clearcoat={.08} clearcoatRoughness={.6} />
  </mesh>;
}

function AgreementObject() {
  const root = useRef<THREE.Group>(null);
  useFrame(({ pointer, clock }, delta) => {
    if (!root.current) return;
    const t = clock.elapsedTime;
    root.current.rotation.y = THREE.MathUtils.damp(root.current.rotation.y, -.22 + pointer.x * .18, 2.2, delta);
    root.current.rotation.x = THREE.MathUtils.damp(root.current.rotation.x, .04 - pointer.y * .12, 2.2, delta);
    root.current.position.y = -.02 + Math.sin(t * .55) * .045;
  });
  return <group ref={root} rotation={[.025, -.22, -.035]} scale={1.08}>
    <Float speed={.42} rotationIntensity={.02} floatIntensity={.1}>
      <RoundedBox args={[2.92, 3.86, .12]} radius={.09} smoothness={6} position={[0, 0, -.12]} castShadow receiveShadow>
        <meshPhysicalMaterial color="#a8b4c5" metalness={.62} roughness={.28} clearcoat={.9} clearcoatRoughness={.22} />
      </RoundedBox>
      <RoundedBox args={[2.83, 3.76, .13]} radius={.055} smoothness={5} position={[0, 0, -.025]} castShadow receiveShadow>
        <meshPhysicalMaterial color="#f4f3ef" metalness={.05} roughness={.76} clearcoat={.15} />
      </RoundedBox>
      <RoundedBox args={[2.8, 3.72, .035]} radius={.02} smoothness={4} position={[0, 0, .052]} castShadow>
        <meshPhysicalMaterial color="#ffffff" metalness={.02} roughness={.83} />
      </RoundedBox>
      <PaperSurface />
      <group position={[.91, -1.43, .11]}>
        <mesh castShadow><cylinderGeometry args={[.28, .31, .075, 64]} /><meshPhysicalMaterial color="#2873ff" metalness={.48} roughness={.24} clearcoat={1} /></mesh>
        <mesh position={[0, .041, 0]}><torusGeometry args={[.22, .012, 8, 64]} /><meshStandardMaterial color="#cfe0ff" metalness={.8} roughness={.2} /></mesh>
        <mesh position={[0, .045, 0]}><circleGeometry args={[.17, 48]} /><meshBasicMaterial color="#1557d8" /></mesh>
        <mesh position={[0, .052, .01]}><torusGeometry args={[.105, .014, 8, 40]} /><meshBasicMaterial color="#d8e7ff" /></mesh>
      </group>
      <mesh position={[-1.1, 1.68, .1]}><boxGeometry args={[.3, .018, .014]} /><meshBasicMaterial color="#55aaff" /></mesh>
    </Float>
  </group>;
}

export default function CinematicScene() {
  return <Canvas camera={{ position: [0, 0, 7.4], fov: 35 }} dpr={[1, 1.5]} shadows gl={{ alpha: true, antialias: true, powerPreference: "high-performance" }}>
    <ambientLight intensity={.65} />
    <spotLight position={[-4.5, 5.5, 6]} angle={.48} penumbra={.8} intensity={125} color="#e5efff" castShadow shadow-mapSize={[1024, 1024]} />
    <pointLight position={[4.5, 1.5, 3]} intensity={38} color="#387cff" />
    <pointLight position={[-3.5, -3, -1]} intensity={24} color="#52c9ff" />
    <Environment resolution={128}>
      <Lightformer form="rect" intensity={3.5} scale={[5.5, 2.6, 1]} position={[-3.5, 2.8, -2]} rotation={[0, Math.PI / 5, Math.PI / 8]} color="#f0f6ff" />
      <Lightformer form="rect" intensity={2.8} scale={[1.6, 5.2, 1]} position={[4, 1.2, -1]} rotation={[0, -Math.PI / 5, 0]} color="#77a9ff" />
      <Lightformer form="ring" intensity={1.8} scale={4} position={[0, -3, -2]} color="#598edb" />
    </Environment>
    <AgreementObject />
    <ContactShadows position={[0, -2.5, -.6]} opacity={.48} scale={7} blur={2.4} far={4} />
    <Sparkles count={28} scale={[5.8, 5, 2]} size={1.8} speed={.12} opacity={.4} color="#9fc5ff" />
  </Canvas>;
}
