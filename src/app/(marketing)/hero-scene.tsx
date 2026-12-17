"use client";

import { Canvas, useFrame } from "@react-three/fiber";
import { Float, RoundedBox } from "@react-three/drei";
import { useEffect, useMemo, useRef, useState } from "react";
import * as THREE from "three";

const SIGN_START = 1.75;
const SIGN_END = 4.45;
const VERIFIED_AT = 4.65;

function useAgreementPaper() {
  const texture = useMemo(() => {
    const canvas = document.createElement("canvas");
    canvas.width = 1024;
    canvas.height = 1365;
    const ctx = canvas.getContext("2d")!;
    const ink = "#203650";
    const rule = (y: number, width = 788) => {
      ctx.fillStyle = "#d7e1ee";
      ctx.fillRect(118, y, width, 2);
    };
    ctx.fillStyle = "#fffefd";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.fillStyle = "#2457e9";
    ctx.fillRect(118, 102, 42, 42);
    ctx.fillStyle = "#ffffff";
    ctx.font = "bold 25px Arial";
    ctx.fillText("S", 131, 132);
    ctx.fillStyle = ink;
    ctx.font = "bold 23px Arial";
    ctx.fillText("Standard eSignature", 178, 132);
    ctx.fillStyle = "#677b94";
    ctx.font = "18px Arial";
    ctx.fillText("AGREEMENT / 001", 704, 131);
    rule(175);
    ctx.fillStyle = ink;
    ctx.font = "bold 53px Georgia";
    ctx.fillText("Service agreement", 118, 264);
    ctx.fillStyle = "#637792";
    ctx.font = "21px Arial";
    ctx.fillText("Prepared for Jordan Lee", 118, 306);
    ctx.fillStyle = ink;
    ctx.font = "bold 25px Arial";
    ctx.fillText("1. Scope of services", 118, 385);
    ctx.font = "23px Georgia";
    const lines = [
      "The parties agree to the services described in this agreement.",
      "Work will begin on the agreed date and continue according",
      "to the terms set out in the approved project schedule.",
      "Both parties will retain a copy of the completed agreement.",
    ];
    lines.forEach((line, index) => ctx.fillText(line, 118, 434 + index * 39));
    rule(608);
    ctx.fillStyle = ink;
    ctx.font = "bold 25px Arial";
    ctx.fillText("2. Acceptance", 118, 650);
    ctx.font = "23px Georgia";
    ctx.fillText("The signer confirms acceptance of the terms above.", 118, 690);
    ctx.fillStyle = "#f1f6ff";
    ctx.fillRect(118, 714, 454, 200);
    ctx.fillStyle = "#43618a";
    ctx.font = "18px Arial";
    ctx.fillText("Customer signature", 133, 744);
    ctx.fillStyle = "#637792";
    ctx.fillText("Jordan Lee  ·  Authorized signer", 118, 1003);
    rule(1085);
    ctx.font = "18px Arial";
    ctx.fillText("Integrity record attached on completion", 118, 1125);
    rule(1226);
    ctx.fillText("Standard eSignature", 118, 1264);
    ctx.fillText("01 / 01", 828, 1264);
    const map = new THREE.CanvasTexture(canvas);
    map.colorSpace = THREE.SRGBColorSpace;
    map.anisotropy = 4;
    return map;
  }, []);
  useEffect(() => () => texture.dispose(), [texture]);
  return texture;
}

function Document() {
  const paper = useAgreementPaper();
  const group = useRef<THREE.Group>(null);
  const cover = useRef<THREE.Group>(null);
  const stroke = useRef<THREE.Line>(null);
  const field = useRef<THREE.Group>(null);
  const fieldLines = useRef<THREE.Mesh[]>([]);
  const seal = useRef<THREE.Group>(null);
  const pointer = useRef(new THREE.Vector2());
  const points = useMemo(() => {
    const pts = [
      new THREE.Vector3(-1.13, -0.31, 0.105), new THREE.Vector3(-0.92, -0.18, 0.105),
      new THREE.Vector3(-0.91, -0.29, 0.105), new THREE.Vector3(-1.03, -0.51, 0.105),
      new THREE.Vector3(-1.15, -0.47, 0.105), new THREE.Vector3(-0.93, -0.40, 0.105),
      new THREE.Vector3(-0.69, -0.24, 0.105), new THREE.Vector3(-0.60, -0.17, 0.105),
      new THREE.Vector3(-0.67, -0.35, 0.105), new THREE.Vector3(-0.79, -0.45, 0.105),
      new THREE.Vector3(-0.52, -0.39, 0.105), new THREE.Vector3(-0.36, -0.29, 0.105),
      new THREE.Vector3(-0.28, -0.31, 0.105), new THREE.Vector3(-0.42, -0.39, 0.105),
      new THREE.Vector3(-0.24, -0.39, 0.105), new THREE.Vector3(-0.08, -0.30, 0.105),
      new THREE.Vector3(-0.02, -0.33, 0.105), new THREE.Vector3(-0.12, -0.40, 0.105),
      new THREE.Vector3(0.10, -0.35, 0.105),
    ];
    return new THREE.CatmullRomCurve3(pts).getPoints(120);
  }, []);
  const geometry = useMemo(() => new THREE.BufferGeometry().setFromPoints(points), [points]);
  const signatureLine = useMemo(() => new THREE.Line(geometry, new THREE.LineBasicMaterial({ color: "#1748e8", toneMapped: false })), [geometry]);

  useFrame((state, delta) => {
    const time = state.clock.elapsedTime;
    const assemble = THREE.MathUtils.smoothstep(time, 0.15, 1.0);
    const fields = THREE.MathUtils.smoothstep(time, 0.85, 1.5);
    const signing = THREE.MathUtils.smoothstep(time, SIGN_START, SIGN_END);
    const verified = THREE.MathUtils.smoothstep(time, 4.1, VERIFIED_AT);
    if (cover.current) cover.current.rotation.x = 1.28 * THREE.MathUtils.smoothstep(time, 0.18, 1.18);
    if (group.current) {
      pointer.current.set(state.pointer.x * 0.09, state.pointer.y * 0.05);
      group.current.rotation.y = THREE.MathUtils.damp(group.current.rotation.y, -0.28 + pointer.current.x, 3.5, delta);
      group.current.rotation.x = THREE.MathUtils.damp(group.current.rotation.x, 0.04 + pointer.current.y, 3.5, delta);
      group.current.rotation.z = THREE.MathUtils.damp(group.current.rotation.z, 0.06, 3.5, delta);
      group.current.position.y = -0.06 + Math.sin(time * 0.55) * 0.035;
      group.current.position.z = THREE.MathUtils.damp(group.current.position.z, 0.14 * assemble, 2.5, delta);
      group.current.scale.setScalar(0.98 + assemble * 0.04);
    }
    if (stroke.current) stroke.current.geometry.setDrawRange(0, Math.floor(signing * points.length));
    if (field.current) {
      const visible = THREE.MathUtils.smoothstep(time, 0.8, 1.45);
      field.current.scale.setScalar(0.88 + visible * 0.12);
      fieldLines.current.forEach((mesh) => {
        const material = mesh.material as THREE.MeshBasicMaterial;
        material.opacity = visible * 0.78;
      });
    }
    if (seal.current) {
      const overshoot = verified - 1;
      const pop = verified === 0 ? 0 : Math.min(1.08, 1 + 2.70158 * overshoot ** 3 + 1.70158 * overshoot ** 2);
      seal.current.scale.setScalar(Math.max(0.001, pop));
      seal.current.rotation.z = (1 - verified) * -0.28;
    }
  });

  const setFieldLine = (node: THREE.Mesh | null, index: number) => { if (node) fieldLines.current[index] = node; };

  return <group ref={group}>
    {/* Crisp 3-sheet beveled paper stack for clean 3D depth without stray flaps */}
    <RoundedBox args={[3.08, 4.04, 0.07]} radius={0.12} smoothness={6} position={[0.12, -0.12, -0.22]} rotation={[0, 0, -0.035]} castShadow receiveShadow>
      <meshPhysicalMaterial color="#cdd9ec" roughness={0.35} metalness={0.04}/>
    </RoundedBox>
    <RoundedBox args={[3.06, 4.02, 0.08]} radius={0.12} smoothness={6} position={[0.06, -0.06, -0.11]} rotation={[0, 0, -0.018]} castShadow receiveShadow>
      <meshPhysicalMaterial color="#e5edf9" roughness={0.3} metalness={0.02} clearcoat={0.18}/>
    </RoundedBox>
    <RoundedBox args={[3.04, 4.0, 0.11]} radius={0.12} smoothness={8} position={[0, 0, -0.015]} castShadow receiveShadow>
      <meshPhysicalMaterial color="#ffffff" roughness={0.22} metalness={0.01} clearcoat={0.35} clearcoatRoughness={0.35}/>
    </RoundedBox>

    {/* Crisp printed agreement page */}
    <mesh position={[0, 0, 0.043]}><planeGeometry args={[2.92, 3.88]}/><meshBasicMaterial map={paper} toneMapped={false}/></mesh>

    {/* The assigned field appears first, then the signing stroke follows the pen. */}
    <group ref={field} position={[-0.48, -0.36, 0.091]}>
      <mesh ref={(node) => setFieldLine(node, 0)} position={[0, 0.29, 0]}><planeGeometry args={[1.37, 0.014]}/><meshBasicMaterial color="#67a4ff" transparent opacity={0}/></mesh>
      <mesh ref={(node) => setFieldLine(node, 1)} position={[0, -0.29, 0]}><planeGeometry args={[1.37, 0.014]}/><meshBasicMaterial color="#67a4ff" transparent opacity={0}/></mesh>
      <mesh ref={(node) => setFieldLine(node, 2)} position={[-0.68, 0, 0]}><planeGeometry args={[0.014, 0.58]}/><meshBasicMaterial color="#67a4ff" transparent opacity={0}/></mesh>
      <mesh ref={(node) => setFieldLine(node, 3)} position={[0.68, 0, 0]}><planeGeometry args={[0.014, 0.58]}/><meshBasicMaterial color="#67a4ff" transparent opacity={0}/></mesh>
    </group>
    <primitive object={signatureLine} ref={stroke}/>
    <SigningPen points={points}/>
    <group ref={seal} position={[0.98, -1.48, 0.12]} scale={0.001}>
      <mesh rotation={[Math.PI / 2, 0, 0]} castShadow><cylinderGeometry args={[0.21, 0.21, 0.04, 48]}/><meshPhysicalMaterial color="#10b981" roughness={0.2} metalness={0.25} clearcoat={0.8}/></mesh>
      <mesh position={[0, 0, 0.025]}><torusGeometry args={[0.155, 0.012, 10, 48]}/><meshBasicMaterial color="#d1fae5" toneMapped={false}/></mesh>
    </group>
  </group>;
}

function SigningPen({ points }: { points: THREE.Vector3[] }) {
  const ref = useRef<THREE.Group>(null);
  useFrame(({ clock }) => {
    if (!ref.current) return;
    const time = clock.elapsedTime;
    const drawing = THREE.MathUtils.smoothstep(time, SIGN_START, SIGN_END);
    ref.current.visible = time > SIGN_START - 0.2;
    if (!ref.current.visible) return;
    const point = points[Math.min(points.length - 1, Math.floor(drawing * (points.length - 1)))];
    // The nib tracks the same curve as the ink; the shaft remains visibly angled above it.
    ref.current.position.set(point.x - 0.37, point.y + 0.52, point.z + 0.08);
    ref.current.rotation.z = -0.68 + Math.sin(drawing * Math.PI * 4) * 0.045;
    const park = THREE.MathUtils.smoothstep(time, SIGN_END, SIGN_END + 0.85);
    ref.current.position.lerp(new THREE.Vector3(0.55, 0.42, 0.22), park);
    ref.current.rotation.z = THREE.MathUtils.lerp(ref.current.rotation.z, -0.52, park);
  });
  return <group ref={ref} visible={false}>
    <mesh castShadow><cylinderGeometry args={[0.047, 0.039, 1.28, 32]}/><meshPhysicalMaterial color="#1748a8" metalness={0.82} roughness={0.18} clearcoat={1} clearcoatRoughness={0.12}/></mesh>
    <mesh position={[0, -0.7, 0]} castShadow><coneGeometry args={[0.043, 0.17, 24]}/><meshPhysicalMaterial color="#c5d8f2" metalness={0.86} roughness={0.16}/></mesh>
    <mesh position={[0, -0.77, 0]}><coneGeometry args={[0.012, 0.06, 16]}/><meshStandardMaterial color="#071b42" metalness={0.42} roughness={0.25}/></mesh>
    <mesh position={[0, 0.57, 0]}><cylinderGeometry args={[0.047, 0.047, 0.1, 24]}/><meshPhysicalMaterial color="#8fc5ff" metalness={0.82} roughness={0.17}/></mesh>
    <mesh position={[0.04, 0.36, 0]} rotation={[0, 0, 0.12]}><boxGeometry args={[0.018, 0.55, 0.045]}/><meshPhysicalMaterial color="#8cb9f3" metalness={0.75} roughness={0.2}/></mesh>
    <mesh position={[0, -0.62, 0]}><torusGeometry args={[0.041, 0.008, 8, 24]}/><meshStandardMaterial color="#c9ddf8" metalness={0.8} roughness={0.18}/></mesh>
  </group>;
}

function MobileSigner() {
  const ref = useRef<THREE.Group>(null);
  useFrame(({ clock }, delta) => {
    if (!ref.current) return;
    ref.current.position.y = 0.52 + Math.sin(clock.elapsedTime * 0.55) * 0.055;
    ref.current.rotation.y = THREE.MathUtils.damp(ref.current.rotation.y, 0.43 + Math.sin(clock.elapsedTime * 0.3) * 0.025, 2, delta);
  });
  return <group ref={ref} position={[-2.12, 0.52, -0.78]} rotation={[0.08, 0.42, -0.13]} scale={0.79}>
    <RoundedBox args={[0.88, 1.66, 0.12]} radius={0.12} smoothness={8} castShadow receiveShadow><meshPhysicalMaterial color="#102343" metalness={0.72} roughness={0.22} clearcoat={0.8}/></RoundedBox>
    <RoundedBox args={[0.76, 1.51, 0.018]} radius={0.09} smoothness={8} position={[0, 0, 0.068]}><meshPhysicalMaterial color="#f9fbff" roughness={0.24} clearcoat={0.5}/></RoundedBox>
    <mesh position={[0, 0.61, 0.082]}><planeGeometry args={[0.43, 0.055]}/><meshBasicMaterial color="#dce9fa"/></mesh>
    <mesh position={[-0.22, 0.47, 0.083]}><planeGeometry args={[0.19, 0.08]}/><meshBasicMaterial color="#2563ff"/></mesh>
    <mesh position={[0.15, 0.47, 0.083]}><planeGeometry args={[0.31, 0.018]}/><meshBasicMaterial color="#a8bad3"/></mesh>
    {[0, 1, 2, 3].map((line) => <mesh key={line} position={[-0.01, 0.24 - line * 0.095, 0.083]}><planeGeometry args={[line === 2 ? 0.46 : 0.58, 0.018]}/><meshBasicMaterial color="#d1dbe9"/></mesh>)}
    <RoundedBox args={[0.58, 0.28, 0.014]} radius={0.03} smoothness={3} position={[0, -0.31, 0.086]}><meshBasicMaterial color="#edf4ff"/></RoundedBox>
    <mesh position={[0, -0.31, 0.097]}><planeGeometry args={[0.33, 0.027]}/><meshBasicMaterial color="#2864c6"/></mesh>
    <mesh position={[0, -0.6, 0.084]}><planeGeometry args={[0.46, 0.025]}/><meshBasicMaterial color="#c2cfdf"/></mesh>
    <mesh position={[0, -0.69, 0.084]}><planeGeometry args={[0.32, 0.018]}/><meshBasicMaterial color="#d8e1ec"/></mesh>
  </group>;
}

function VerificationCertificate() {
  const ref = useRef<THREE.Group>(null);
  useFrame(({ clock }, delta) => {
    if (!ref.current) return;
    ref.current.position.y = 0.87 + Math.sin(clock.elapsedTime * 0.48 + 1.3) * 0.065;
    ref.current.rotation.y = THREE.MathUtils.damp(ref.current.rotation.y, -0.34 + Math.sin(clock.elapsedTime * 0.26) * 0.03, 2, delta);
  });
  return <group ref={ref} position={[2.13, 0.87, -1.03]} rotation={[-0.04, -0.34, 0.12]} scale={0.64}>
    <RoundedBox args={[1.58, 1.98, 0.09]} radius={0.065} smoothness={5} castShadow receiveShadow><meshPhysicalMaterial color="#f8fbff" roughness={0.26} clearcoat={0.52}/></RoundedBox>
    <mesh position={[-0.44, 0.69, 0.052]}><planeGeometry args={[0.19, 0.19]}/><meshBasicMaterial color="#2563ff"/></mesh>
    <mesh position={[-0.04, 0.69, 0.053]}><planeGeometry args={[0.55, 0.035]}/><meshBasicMaterial color="#14345f"/></mesh>
    <mesh position={[-0.01, 0.38, 0.052]}><planeGeometry args={[0.93, 0.09]}/><meshBasicMaterial color="#1748e8"/></mesh>
    {[0, 1, 2].map((line) => <mesh key={line} position={[-0.04, 0.13 - line * 0.13, 0.052]}><planeGeometry args={[line === 1 ? 0.74 : 0.98, 0.021]}/><meshBasicMaterial color="#d1dce9"/></mesh>)}
    <mesh position={[0.35, -0.51, 0.06]} rotation={[Math.PI / 2, 0, 0]} castShadow><cylinderGeometry args={[0.23, 0.23, 0.055, 40]}/><meshPhysicalMaterial color="#e7f8ef" metalness={0.34} roughness={0.22} clearcoat={0.8}/></mesh>
    <mesh position={[0.35, -0.51, 0.09]}><torusGeometry args={[0.16, 0.016, 8, 40]}/><meshBasicMaterial color="#19a96c" toneMapped={false}/></mesh>
    <mesh position={[0.34, -0.51, 0.113]} rotation={[0, 0, -0.7]}><boxGeometry args={[0.035, 0.11, 0.02]}/><meshBasicMaterial color="#138653"/></mesh>
    <mesh position={[0.4, -0.49, 0.115]} rotation={[0, 0, 0.72]}><boxGeometry args={[0.035, 0.16, 0.02]}/><meshBasicMaterial color="#138653"/></mesh>
    <mesh position={[-0.29, -0.62, 0.052]}><planeGeometry args={[0.36, 0.018]}/><meshBasicMaterial color="#a9bdd5"/></mesh>
    <mesh position={[-0.29, -0.71, 0.052]}><planeGeometry args={[0.36, 0.018]}/><meshBasicMaterial color="#cbd8e7"/></mesh>
  </group>;
}

function SecurityOrbit() {
  const outer = useRef<THREE.Group>(null);
  const inner = useRef<THREE.Group>(null);
  const nodes = useMemo(() => Array.from({ length: 6 }, (_, i) => {
    const angle = (i / 6) * Math.PI * 2;
    return [Math.cos(angle) * 2.95, Math.sin(angle) * 2.95, (i % 2 === 0 ? 0.18 : -0.18)] as [number, number, number];
  }), []);
  useFrame(({ clock }) => {
    const t = clock.elapsedTime;
    if (outer.current) outer.current.rotation.z = t * 0.06;
    if (inner.current) inner.current.rotation.z = -t * 0.09;
  });
  return <group position={[0, 0.05, -1.65]}>
    <group ref={outer} rotation={[0.38, -0.22, 0]}>
      <mesh><torusGeometry args={[2.95, 0.011, 12, 96]}/><meshBasicMaterial color="#60a5fa" transparent opacity={0.28}/></mesh>
      {nodes.map((pos, i) => <mesh key={i} position={pos}>
        <icosahedronGeometry args={[0.065, 0]}/>
        <meshPhysicalMaterial color={i % 2 === 0 ? "#2563eb" : "#38bdf8"} emissive={i % 2 === 0 ? "#1d4ed8" : "#0284c7"} emissiveIntensity={0.45} roughness={0.2} metalness={0.6}/>
      </mesh>)}
    </group>
    <group ref={inner} rotation={[-0.45, 0.3, 0.4]}>
      <mesh><torusGeometry args={[2.28, 0.008, 12, 84]}/><meshBasicMaterial color="#38bdf8" transparent opacity={0.22}/></mesh>
    </group>
  </group>;
}

function CameraRig() {
  useFrame((state, delta) => {
    const targetX = state.pointer.x * 0.28;
    const targetY = state.pointer.y * 0.18;
    state.camera.position.x = THREE.MathUtils.damp(state.camera.position.x, targetX, 3.2, delta);
    state.camera.position.y = THREE.MathUtils.damp(state.camera.position.y, targetY, 3.2, delta);
    state.camera.lookAt(0, 0, 0);
  });
  return null;
}

export default function HeroScene({ onReady, onContextLost }: { onReady: () => void; onContextLost: () => void }) {
  const host = useRef<HTMLDivElement>(null);
  const [inView, setInView] = useState(false);
  useEffect(() => {
    const element = host.current;
    if (!element) return;
    const observer = new IntersectionObserver(([entry]) => setInView(entry.isIntersecting), { rootMargin: "120px" });
    observer.observe(element);
    return () => observer.disconnect();
  }, []);
  return <div className="hero-canvas-stage" ref={host}><Canvas frameloop={inView ? "always" : "never"} onCreated={({ gl }) => { gl.toneMapping = THREE.ACESFilmicToneMapping; gl.toneMappingExposure = 0.94; gl.shadowMap.type = THREE.PCFSoftShadowMap; onReady(); gl.domElement.addEventListener("webglcontextlost", onContextLost, { once: true }); }} camera={{ position: [0, 0, 8], fov: 38 }} dpr={[1, 1.45]} shadows gl={{ alpha: true, antialias: true, powerPreference: "low-power" }} fallback={<div className="hero-scene-fallback"/>}>
    <ambientLight intensity={0.42}/><hemisphereLight args={["#f8fbff", "#587193", 0.85]}/><directionalLight position={[-3, 5, 7]} intensity={1.8} castShadow shadow-mapSize={[1024, 1024]} shadow-bias={-0.00012}/><pointLight position={[4, -1, 3]} color="#38bdf8" intensity={0.8}/><pointLight position={[-3, 1, 2]} color="#ffffff" intensity={0.45}/><spotLight position={[1, 4, 5]} angle={0.42} penumbra={0.8} intensity={0.8}/>
    <mesh position={[0, -2.15, -0.15]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow><planeGeometry args={[9, 8]}/><shadowMaterial transparent opacity={0.38}/></mesh>
    <gridHelper args={[18, 20, "#2563eb", "#0e2347"]} position={[0, -2.16, -0.4]}/>
    <CameraRig/>
    <Float speed={0.38} rotationIntensity={0.015} floatIntensity={0.07}><Document/></Float>
  </Canvas></div>;
}
