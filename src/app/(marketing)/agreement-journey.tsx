"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { ArrowRight, BadgeCheck, Check, FileSignature, Files, Folder, PenLine, Send, ShieldCheck, Smartphone, Upload, Users } from "lucide-react";

const journey = [
  { title: "Bring the agreement in", name: "Upload", description: "Start with a PDF or an office document and keep the source close to the request.", icon: Upload, stage: "upload" },
  { title: "Set the signing details", name: "Prepare", description: "Place signature, date and text fields, then assign them to the right people.", icon: PenLine, stage: "prepare" },
  { title: "Send a clear invitation", name: "Send", description: "Choose the signing order and share a secure link through a configured channel.", icon: Send, stage: "send" },
  { title: "Sign in a mobile browser", name: "Sign", description: "Recipients review the agreement and complete the fields without installing an app.", icon: Smartphone, stage: "sign" },
  { title: "Keep a record you can inspect", name: "Verify", description: "The completed request brings the signed PDF and its recorded activity together.", icon: ShieldCheck, stage: "verify" },
  { title: "Find it when work moves on", name: "Manage", description: "Keep open and completed agreements in the workspace built around your team.", icon: Folder, stage: "manage" },
];

export function AgreementJourney() {
  const section = useRef<HTMLElement>(null);
  const [active, setActive] = useState(0);

  useEffect(() => {
    const root = section.current;
    if (!root || !("IntersectionObserver" in window)) return;
    const observer = new IntersectionObserver((entries) => {
      for (const entry of entries) {
        if (entry.isIntersecting) setActive(Number((entry.target as HTMLElement).dataset.journeyIndex));
      }
    }, { rootMargin: "-38% 0px -42% 0px", threshold: 0 });
    root.querySelectorAll<HTMLElement>("[data-journey-index]").forEach((item) => observer.observe(item));
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const root = section.current;
    if (!root || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let cancelled = false;
    let revert = () => {};

    void Promise.all([import("gsap"), import("gsap/ScrollTrigger")]).then(([{ gsap }, { ScrollTrigger }]) => {
      if (cancelled) return;
      gsap.registerPlugin(ScrollTrigger);
      const context = gsap.context(() => {
        // Keep the text readable before the animation chunk loads or the trigger fires.
        gsap.fromTo(root.querySelector(".journey-copy"),
          { y: 12 },
          { y: 0, duration: 0.7, ease: "power2.out", scrollTrigger: { trigger: root, start: "top 76%", once: true } },
        );
        gsap.fromTo(root.querySelector(".journey-visual-wrap"),
          { y: 12, scale: 0.99 },
          { y: 0, scale: 1, duration: 0.85, ease: "power2.out", scrollTrigger: { trigger: root, start: "top 74%", once: true } },
        );
        gsap.fromTo(root.querySelectorAll(".journey-step"),
          { x: -6 },
          { x: 0, duration: 0.42, stagger: 0.08, ease: "power1.out", scrollTrigger: { trigger: root, start: "top 70%", once: true } },
        );
      }, root);
      revert = () => context.revert();
    }).catch(() => {
      // The workflow remains fully usable if an animation chunk cannot load.
    });

    return () => { cancelled = true; revert(); };
  }, []);

  const current = journey[active] || journey[0];
  return <section className="agreement-journey" id="agreement-journey" ref={section} aria-labelledby="agreement-journey-title">
    <div className="site-container journey-layout">
      <div className="journey-copy">
        <p className="journey-eyebrow"><span><FileSignature size={15}/></span> One agreement, clearly moving</p>
        <h2 id="agreement-journey-title">From first draft<br/>to final record.</h2>
        <p className="journey-intro">A practical signing journey for the people preparing the document and the people completing it.</p>
        <div className="journey-steps">
          {journey.map(({ title, name, description, icon: Icon }, index) => <article className={`journey-step ${active === index ? "is-active" : ""}`} data-journey-index={index} key={name} aria-current={active === index ? "step" : undefined}>
            <span className="journey-step-icon"><Icon size={18}/></span>
            <div><span className="journey-step-label">{name}</span><h3>{title}</h3><p>{description}</p></div>
          </article>)}
        </div>
      </div>
      <div className="journey-visual-wrap" aria-label={`Illustration: ${current.name} an agreement`}>
        <div className={`journey-art journey-art-${current.stage}`}>
          <div className="journey-art-light"/>
          <div className="journey-paper-shadow"/>
          <div className="journey-paper journey-paper-back"><span/><i/><i/><i/></div>
          <div className="journey-paper">
            <div className="journey-paper-brand"><span><FileSignature size={12}/></span> STANDARD ESIGNATURE <small>AGREEMENT</small></div>
            <b className="journey-paper-title">Service agreement</b>
            <span className="journey-paper-rule journey-rule-long"/><span className="journey-paper-rule journey-rule-short"/><span className="journey-paper-rule journey-rule-mid"/>
            <div className="journey-paper-field"><small>RECIPIENT</small><b>Jordan Lee</b><span>Authorized signature</span></div>
            <svg className="journey-signature-path" viewBox="0 0 260 72" aria-hidden="true"><path d="M8 48c18-4 24-38 31-33 7 5-3 37 5 37 6 0 18-25 23-24 4 0-2 16 4 18 7 2 23-22 28-20 4 2-2 15 4 16 7 1 15-12 21-12 5 0 2 14 10 14 9 0 23-21 29-17 5 4-2 15 7 16 9 1 21-11 34-12"/></svg>
            <span className="journey-paper-footer">Prepared for review · 1 of 1</span>
          </div>
          <div className="journey-field-chip"><PenLine size={13}/> Signature field</div>
          <div className="journey-pen"><span/><i/></div>
          <div className="journey-recipient-chip"><span className="journey-avatar">JL</span><span><b>Jordan Lee</b><small>Recipient</small></span><Users size={15}/></div>
          <div className="journey-seal"><span><BadgeCheck size={22}/></span><b>Record ready</b><small>Activity attached</small></div>
          <div className="journey-folder"><Folder size={22}/><span><b>Completed</b><small>Service agreement.pdf</small></span><Check size={15}/></div>
          <div className="journey-mobile"><Smartphone size={18}/><span><b>Review on mobile</b><small>No app install</small></span></div>
          <div className="journey-art-status"><span/><b>{current.name}</b><small>Agreement workflow</small></div>
          <div className="journey-art-caption">Illustrative product preview</div>
        </div>
        <div className="journey-visual-note"><Files size={15}/> One connected agreement record</div>
      </div>
    </div>
    <div className="site-container journey-bottom"><span><ShieldCheck size={16}/> Signers can complete a request in their browser.</span><Link href="/how-it-works">See how it works <ArrowRight size={15}/></Link></div>
  </section>;
}
