"use client";

import dynamic from "next/dynamic";
import { Component, type ReactNode, useEffect, useState } from "react";
import Link from "next/link";
import { ArrowDown, ArrowUpRight, ShieldCheck } from "lucide-react";

const Scene = dynamic(() => import("./cinematic-scene"), { ssr: false });

class SceneBoundary extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() { return { failed: true }; }
  render() { return this.state.failed ? null : this.props.children; }
}

export function CinematicHero() {
  const [webgl, setWebgl] = useState(false);
  const [reduced, setReduced] = useState(false);
  useEffect(() => {
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const mobile = window.matchMedia("(max-width: 760px)");
    const detect = () => {
      setReduced(motion.matches);
      try { const canvas = document.createElement("canvas"); setWebgl(!motion.matches && !mobile.matches && Boolean(canvas.getContext("webgl2") || canvas.getContext("webgl"))); }
      catch { setWebgl(false); }
    };
    detect();
    motion.addEventListener("change", detect);
    mobile.addEventListener("change", detect);
    return () => { motion.removeEventListener("change", detect); mobile.removeEventListener("change", detect); };
  }, []);
  return <section className="v3-hero" aria-labelledby="v3-title">
    <div className="v3-hero-grid-art" aria-hidden="true" />
    <div className="v3-hero-copy">
      <p className="v3-overline"><span /> The agreement, in good hands</p>
      <h1 id="v3-title">A better way<br />to make it<br /><em>official.</em></h1>
      <p className="v3-hero-lede">Prepare the document with care. Bring every signer along. Keep the finished agreement close.</p>
      <div className="v3-hero-actions"><Link className="v3-button v3-button-blue" href="/signup">Create a workspace <ArrowUpRight size={16} /></Link><Link className="v3-text-link" href="#product-tour">See how it works <ArrowDown size={15} /></Link></div>
      <div className="v3-hero-footnote"><ShieldCheck size={15} /><span>Clear signing steps, with a record to keep.</span></div>
    </div>
    <div className={`v3-hero-art ${webgl && !reduced ? "has-webgl" : ""}`} aria-label="Three-dimensional agreement document preview">
      <div className="v3-art-aura" aria-hidden="true" />
      {webgl && !reduced && <div className="v3-scene-wrap"><SceneBoundary><Scene /></SceneBoundary></div>}
      <div className="v3-fallback-document" aria-hidden={webgl && !reduced ? "true" : undefined}>
        <div className="v3-paper-top"><b><i>S</i> STANDARD</b><small>AGREEMENT · 001</small></div>
        <h2>Service agreement</h2><p>Prepared for Jordan Lee</p>
        <div className="v3-paper-lines"><i/><i/><i/><i/><i/></div>
        <div className="v3-paper-sign"><span>Customer signature</span><b>Jordan Lee</b></div>
        <div className="v3-paper-seal"><ShieldCheck size={15}/> Record attached</div>
      </div>
      <div className="v3-float-note v3-float-signer"><span className="v3-avatar">JL</span><span><b>Jordan Lee</b><small>Signature received</small></span><i>✓</i></div>
      <div className="v3-float-note v3-float-record"><ShieldCheck size={17}/><span><b>Agreement complete</b><small>Signed PDF · Event history</small></span></div>
      <span className="v3-art-caption">A considered signing experience</span>
    </div>
    <div className="v3-hero-bottom"><span>From first draft to final record</span><span className="v3-scroll-cue">Scroll to explore <i /></span></div>
  </section>;
}
