"use client";

import { useRef, useState, type KeyboardEvent } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { ArrowDown, ArrowRight, BadgeCheck, Camera, Check, FileCheck2, FileSignature, MapPin, MessageCircle, ShieldCheck } from "lucide-react";

const stages = [
  { label: "Request sent", title: "A request, in the signer’s chat.", detail: "The sender shares a secure link by WhatsApp or email. The signer opens it in their mobile browser.", status: "Awaiting signature", icon: MessageCircle },
  { label: "Signer verified", title: "Consent comes before capture.", detail: "The signer reviews the document and provides a signature. Selfie and location checks appear only when the sender requires them.", status: "Signature captured", icon: Camera },
  { label: "Record sealed", title: "One signed PDF. A traceable record.", detail: "The completed document is stored with its event history, SHA-256 document hash and certificate details.", status: "Completed", icon: FileCheck2 },
];

export function SigningDemo() {
  const [stage, setStage] = useState(0);
  const tabRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const reduceMotion = useReducedMotion();
  const active = stages[stage];
  const Icon = active.icon;

  function handleTabKeyDown(event: KeyboardEvent<HTMLButtonElement>, index: number) {
    let next = index;
    if (event.key === "ArrowRight") next = (index + 1) % stages.length;
    else if (event.key === "ArrowLeft") next = (index + stages.length - 1) % stages.length;
    else if (event.key === "Home") next = 0;
    else if (event.key === "End") next = stages.length - 1;
    else return;
    event.preventDefault();
    setStage(next);
    tabRefs.current[next]?.focus();
  }

  return <section className="demo-section" id="signing-demo" aria-labelledby="demo-title">
    <div className="site-container demo-layout">
      <motion.div className="demo-copy" initial={reduceMotion ? false : { opacity: 0, y: 28 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, amount: 0.3 }} transition={{ duration: reduceMotion ? 0 : 0.65, ease: [0.22, 1, 0.36, 1] }}><p className="eyebrow"><span className="eyebrow-dot" /> A signing flow you can follow</p><h2 id="demo-title">Every step leaves a clearer record.</h2><p>Preview a fictional service agreement as it moves from your team to a customer’s phone and back as a completed PDF.</p>
        <div className="demo-tabs" role="tablist" aria-label="Signing demonstration stages" aria-orientation="horizontal">{stages.map((item, index) => <button ref={(node) => { tabRefs.current[index] = node; }} key={item.label} id={`demo-tab-${index}`} type="button" role="tab" tabIndex={stage === index ? 0 : -1} aria-selected={stage === index} aria-controls="demo-preview" onKeyDown={(event) => handleTabKeyDown(event, index)} onClick={() => setStage(index)}><span>{String(index + 1).padStart(2, "0")}</span>{item.label}</button>)}</div>
        <div className="demo-explanation" aria-live="polite"><h3>{active.title}</h3><p>{active.detail}</p><a href="/how-it-works">See the full signing process <ArrowRight size={15} /></a></div>
      </motion.div>
      <motion.div className="demo-preview" id="demo-preview" role="tabpanel" tabIndex={0} aria-labelledby={`demo-tab-${stage}`} initial={reduceMotion ? false : { opacity: 0, y: 34, rotateY: -5 }} whileInView={{ opacity: 1, y: 0, rotateY: 0 }} viewport={{ once: true, amount: 0.25 }} transition={{ duration: reduceMotion ? 0 : 0.8, ease: [0.22, 1, 0.36, 1] }}>
        <div className="demo-window-bar"><span className="demo-window-dots"><i /><i /><i /></span><span>standardesignature.com / preview</span><span className="demo-secure"><ShieldCheck size={14} /> Secure link</span></div>
        <div className="demo-paper">
          <div className="demo-paper-top"><span className="demo-paper-logo"><FileSignature size={15} /> STANDARD</span><span>FIELD SERVICE AGREEMENT</span></div>
          <div className="demo-paper-rule" />
          <h3>Service &amp; handover</h3><p className="demo-paper-sub">Prepared for Priya Mehta · 12 December 2026</p>
          <div className="demo-document-lines"><i /><i /><i /><i /><i /><i /><i /></div>
          <div className="demo-paper-field"><span>Customer approval</span><strong>{stage === 0 ? "Signature field" : "Priya Mehta"}</strong><AnimatePresence mode="wait">{stage > 0 && <motion.span key={stage} className="demo-ink-signature" initial={reduceMotion ? false : { opacity: 0, pathLength: 0, scale: 0.9 }} animate={{ opacity: 1, pathLength: 1, scale: 1 }} exit={{ opacity: 0 }} transition={{ duration: reduceMotion ? 0 : 0.65 }}>Priya M.</motion.span>}</AnimatePresence></div>
          <motion.div className="demo-paper-stamp" key={stage} initial={reduceMotion ? false : { opacity: 0, scale: 0.92 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: reduceMotion ? 0 : 0.32 }}><Icon size={15} /> {active.status}</motion.div>
        </div>
        <div className="demo-event-card"><div className={`demo-event-icon stage-${stage}`}><Icon size={17} /></div><div><strong>{active.status}</strong><span>{stage === 0 ? "WhatsApp link prepared" : stage === 1 ? "Signer action recorded" : "Document hash recorded"}</span></div><time>Now</time></div>
        <div className="demo-proof-row"><span><BadgeCheck size={15} /> Event history</span><span><MapPin size={15} /> Consent controls</span><span><Check size={15} /> PDF record</span></div>
      </motion.div>
    </div>
  </section>;
}

export function WorkflowRail() {
  const items = [
    ["Prepare", "Upload a PDF or start with a reusable template. Place signature, date and text fields."],
    ["Send", "Choose recipients and order. Share a signing link by WhatsApp or email."],
    ["Complete", "The signer reviews and signs in a mobile browser. No app install is required."],
    ["Keep proof", "Download the signed PDF and review the certificate and audit events."],
  ];
  return <div className="workflow-rail">{items.map(([title, description], i) => <article key={title}><span className="rail-step">{i + 1}</span><div><h3>{title}</h3><p>{description}</p></div>{i < items.length - 1 && <ArrowDown className="rail-down" size={15} />}</article>)}</div>;
}
