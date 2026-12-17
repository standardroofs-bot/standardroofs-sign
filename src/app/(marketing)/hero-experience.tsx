"use client";

import dynamic from "next/dynamic";
import { Component, type ErrorInfo, type ReactNode, useEffect, useRef, useState } from "react";
import { BadgeCheck, Check, FileSignature, ShieldCheck } from "lucide-react";

const AgreementScene = dynamic(() => import("./hero-scene"), { ssr: false });

class SceneErrorBoundary extends Component<{ children: ReactNode; onError: () => void }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() { return { failed: true }; }
  componentDidCatch(_error: Error, _info: ErrorInfo) { this.props.onError(); }
  render() { return this.state.failed ? null : this.props.children; }
}

function StaticAgreement() {
  return <div className="hero-static-document" aria-hidden="true">
    <span className="static-doc-brand"><i><FileSignature size={13}/></i> STANDARD ESIGNATURE <b>AGREEMENT</b></span>
    <strong>Service agreement</strong><small>Illustrative preview · Jordan Lee</small>
    <i className="static-doc-line"/><i className="static-doc-line short"/><i className="static-doc-line"/><i className="static-doc-line medium"/>
    <span className="static-signature">Jordan Lee</span><span className="static-sign-rule"/><small>Customer signature</small>
    <span className="static-doc-seal"><ShieldCheck size={15}/> Integrity record attached</span>
  </div>;
}

export function HeroExperience() {
  const host = useRef<HTMLDivElement>(null);
  const [use3d, setUse3d] = useState(false);
  const [sceneReady, setSceneReady] = useState(false);
  const [stage, setStage] = useState(3);
  const [replay, setReplay] = useState(0);
  useEffect(() => {
    let supported = false;
    try { const canvas = document.createElement("canvas"); supported = Boolean(canvas.getContext("webgl2") || canvas.getContext("webgl")); } catch { supported = false; }
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    const mobile = window.matchMedia("(max-width: 760px)");
    const refresh = () => setUse3d(!reduced.matches && !mobile.matches && supported);
    refresh();
    reduced.addEventListener("change", refresh);
    mobile.addEventListener("change", refresh);
    return () => { reduced.removeEventListener("change", refresh); mobile.removeEventListener("change", refresh); };
  }, []);

  useEffect(() => {
    if (!use3d) { setStage(3); return; }
    setStage(0);
    const timers = [1400, 2800, 4650].map((delay, index) => window.setTimeout(() => setStage(index + 1), delay));
    return () => timers.forEach(window.clearTimeout);
  }, [use3d, replay]);

  useEffect(() => {
    if (!sceneReady || !host.current) return;
    let cancelled = false;
    let cleanup: (() => void) | undefined;
    const element = host.current;
    Promise.all([import("gsap"), import("gsap/ScrollTrigger")]).then(([{ gsap }, { ScrollTrigger }]) => {
      if (cancelled) return;
      gsap.registerPlugin(ScrollTrigger);
      const context = gsap.context(() => {
        gsap.to(".hero-canvas-stage", {
          y: 22, scale: 0.96, rotation: -1.5, ease: "none",
          scrollTrigger: { trigger: element, start: "top top", end: "bottom top", scrub: 0.7 },
        });
      }, element);
      cleanup = () => context.revert();
    }).catch(() => {});
    return () => { cancelled = true; cleanup?.(); };
  }, [sceneReady, replay]);

  const steps = ["Prepared", "Fields set", "Signed", "Verified"];

  return <div ref={host} className={`hero-experience ${use3d ? "hero-experience-3d" : ""} ${sceneReady ? "hero-scene-active" : ""}`} aria-label="Illustration of a completed digital agreement">
    <StaticAgreement/>
    {use3d && <SceneErrorBoundary key={replay} onError={() => setSceneReady(false)}><AgreementScene onReady={() => setSceneReady(true)} onContextLost={() => setSceneReady(false)}/></SceneErrorBoundary>}
    <div className={`hero-status-card hero-status-recipient ${stage >= 3 ? "is-signed" : ""}`}><span className="hero-status-avatar">JL</span><span><b>Jordan Lee</b><small>{stage >= 3 ? "Signature received" : "Awaiting signature"}</small></span><Check size={15}/></div>
    <div className={`hero-status-card hero-status-complete ${stage >= 3 ? "is-complete" : ""}`}><span>{stage >= 3 ? <BadgeCheck size={17}/> : <FileSignature size={17}/>}</span><span><b>{stage >= 3 ? "Agreement verified" : stage === 2 ? "Signing in progress" : stage === 1 ? "Fields assigned" : "Preparing agreement"}</b><small>{stage >= 3 ? "Integrity record attached" : "Secure signing workflow"}</small></span></div>
    <div className="hero-sequence" aria-label="Agreement preparation, field assignment, signing and verification" aria-live="polite">
      {steps.map((label, index) => <span className={stage >= index ? "is-current" : ""} key={label}><i/><small>{label}</small></span>)}
    </div>
    {use3d && sceneReady
      ? <button type="button" className="hero-scene-caption hero-replay" onClick={() => { setSceneReady(false); setReplay((value) => value + 1); }}><i/> Replay signing</button>
      : <span className="hero-scene-caption"><i/> Interactive agreement preview</span>}
  </div>;
}
