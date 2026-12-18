"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { ArrowUpRight, Bell, Check, ChevronDown, CircleCheck, Clock3, FileSignature, Files, LayoutDashboard, Plus, Search, ShieldCheck, SlidersHorizontal, Users } from "lucide-react";

const stages = [
  { key: "prepare", label: "Prepare", heading: "A clear start for every agreement.", body: "Set up the document, place the fields and choose who needs to sign.", badge: "Draft", name: "Service agreement", status: "Draft · 8 min ago" },
  { key: "send", label: "Send", heading: "Keep each signer in view.", body: "Follow progress as the request moves from one signer to the next.", badge: "Waiting", name: "Service agreement", status: "Awaiting Priya Mehta" },
  { key: "finish", label: "Keep", heading: "Bring the finished record together.", body: "Find the signed PDF alongside its completion details and request history.", badge: "Completed", name: "Service agreement", status: "Completed · Today" },
] as const;

const records = [
  { name: "Service agreement", person: "Priya Mehta", date: "Today, 10:42 am", state: "In progress" },
  { name: "Work order 014", person: "Arjun Rao", date: "Today, 9:18 am", state: "Completed" },
  { name: "Vendor terms", person: "Kavita Shah", date: "Yesterday", state: "Draft" },
];

export function ProductTour() {
  const [active, setActive] = useState(0);
  const root = useRef<HTMLElement>(null);
  const reduce = useReducedMotion();
  useEffect(() => {
    if (reduce || !root.current) return;
    const cleanup: (() => void)[] = [];
    let cancelled = false;
    Promise.all([import("gsap"), import("gsap/ScrollTrigger")]).then(([{ gsap }, { ScrollTrigger }]) => {
      if (cancelled || !root.current) return;
      gsap.registerPlugin(ScrollTrigger);
      const ctx = gsap.context(() => {
        gsap.fromTo(".v3-app-window", { y: 72, rotateX: 4, scale: .975 }, { y: -12, rotateX: 0, scale: 1, ease: "none", scrollTrigger: { trigger: root.current, start: "top bottom", end: "center center", scrub: .7 } });
        gsap.fromTo(".v3-tour-orbit", { rotate: -8 }, { rotate: 8, ease: "none", scrollTrigger: { trigger: root.current, start: "top top", end: "bottom bottom", scrub: 1 } });
      }, root.current);
      cleanup.push(() => ctx.revert());
    }).catch(() => {});
    return () => { cancelled = true; cleanup.forEach((fn) => fn()); };
  }, [reduce]);

  const stage = stages[active];
  return <section className="v3-tour" id="product-tour" ref={root} aria-labelledby="v3-tour-title">
    <div className="v3-tour-head">
      <div><p className="v3-overline v3-overline-light"><span /> One workspace, end to end</p><h2 id="v3-tour-title">From a blank page<br />to <em>all signed.</em></h2></div>
      <p className="v3-tour-intro">An agreement should feel straightforward at every step. Take a closer look at the workspace that brings those steps together.</p>
    </div>
    <div className="v3-tour-body">
      <div className="v3-tour-steps">
       <div className="v3-tour-tablist" role="tablist" aria-label="Agreement workflow">
        {stages.map((item, index) => <button key={item.key} className={`v3-tour-step ${active === index ? "is-active" : ""}`} role="tab" aria-selected={active === index} aria-controls="v3-product-preview" onClick={() => setActive(index)}>
          <span className="v3-tour-step-icon">{index === 0 ? <Files size={17}/> : index === 1 ? <Users size={17}/> : <CircleCheck size={17}/>}</span><span><b>{item.label}</b><small>{item.heading}</small></span><i>{String(index + 1).padStart(2, "0")}</i>
        </button>)}
       </div>
        <div className="v3-tour-stage-copy"><AnimatePresence mode="wait"><motion.div key={stage.key} initial={reduce ? false : { opacity: 0, y: 9 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} transition={{ duration: .25 }}><h3>{stage.heading}</h3><p>{stage.body}</p></motion.div></AnimatePresence><Link href="/how-it-works">Explore the signing flow <ArrowUpRight size={15}/></Link></div>
      </div>
      <div className="v3-product-stage" id="v3-product-preview" role="tabpanel" aria-label={`${stage.label} interface preview`}>
        <div className="v3-tour-orbit" aria-hidden="true" />
        <div className="v3-app-window">
          <div className="v3-app-topbar"><span className="v3-app-brand"><i>S</i> Standard</span><div className="v3-app-search"><Search size={14}/> Search agreements</div><button aria-label="Notifications"><Bell size={16}/><i /></button><span className="v3-app-user">AM</span></div>
          <div className="v3-app-layout">
            <aside className="v3-app-sidebar"><span className="v3-org-switch">Standard workspace <ChevronDown size={13}/></span><b className="v3-side-label">WORKSPACE</b><span className="is-current"><LayoutDashboard size={15}/> Agreements</span><span><Files size={15}/> Templates</span><span><FileSignature size={15}/> Send a document</span><span><Files size={15}/> Cloud Drive</span><span><SlidersHorizontal size={15}/> Settings</span><div className="v3-side-bottom"><ShieldCheck size={14}/> Secure workspace</div></aside>
            <div className="v3-app-content">
              <div className="v3-app-pagehead"><div><small>YOUR WORKSPACE / AGREEMENTS</small><h3>Agreements</h3><p>Keep every request moving forward.</p></div><button className="v3-app-primary"><Plus size={14}/> New request</button></div>
              <div className="v3-app-stats"><div><small>All requests</small><b>24</b><span>Across your workspace</span></div><div><small>Waiting for signatures</small><b>06</b><span><Clock3 size={12}/> Needs a next step</span></div><div><small>Completed</small><b>18</b><span><Check size={12}/> Signed and recorded</span></div></div>
              <div className="v3-app-tablehead"><b>Recent requests</b><button><SlidersHorizontal size={13}/> Filter</button><button aria-label="Search agreements"><span className="v3-app-search-icon"><Search size={13}/></span></button></div>
              <div className="v3-app-table"><div className="v3-app-columns"><span>DOCUMENT</span><span>RECIPIENT</span><span>LAST UPDATED</span><span>STATUS</span></div>
                {records.map((record) => <div className={`v3-app-row ${record.name === stage.name ? "selected" : ""}`} key={record.name}><span className="v3-file-icon"><FileSignature size={15}/><b>{record.name}</b></span><span>{record.person}</span><span>{record.name === stage.name ? stage.status : record.date}</span><span className={`v3-status-pill ${record.name === stage.name ? `state-${stage.key}` : record.state === "Completed" ? "state-finish" : "state-prepare"}`}><i/>{record.name === stage.name ? stage.badge : record.state}</span></div>)}
              </div>
              <p className="v3-preview-caption">Interactive product preview · Illustrative workspace data</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  </section>;
}
