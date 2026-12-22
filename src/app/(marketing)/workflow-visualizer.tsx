"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import {
  Camera,
  CheckCircle2,
  FileCheck2,
  FileUp,
  MapPin,
  MessageCircle,
  QrCode,
  Send,
  ShieldCheck,
} from "lucide-react";

const steps = [
  {
    id: "upload",
    num: "01",
    title: "Upload",
    subtitle: "Prepare PDF or Office doc",
    description:
      "Upload your PDF, DOCX, or image. Place signature, initials, date, and text fields in seconds.",
    icon: FileUp,
    badge: "Document Ready",
    detailTitle: "Master_Service_Agreement.pdf",
    detailMeta: "3 signature fields · Sequential order",
  },
  {
    id: "share",
    num: "02",
    title: "SMS, Email & WhatsApp",
    subtitle: "Zero-app mobile delivery",
    description:
      "Send a secure, expiring signing link via SMS, Email, or WhatsApp. Signers open it directly in their browser.",
    icon: MessageCircle,
    badge: "Link Dispatched",
    detailTitle: "Multi-Channel Signing Invite",
    detailMeta: "Sent via SMS, Email & WhatsApp · Expires in 7 days",
  },
  {
    id: "verify",
    num: "03",
    title: "Selfie & GPS Verify",
    subtitle: "Consent-based proof",
    description:
      "When enabled by the sender, signers capture selfie and location evidence when requested by the sender and accepted by the signer before signing.",
    icon: Camera,
    badge: "Consent & Location Verified",
    detailTitle: "Signer Identity Context",
    detailMeta: "Selfie captured · 13.0827° N, 80.2707° E",
  },
  {
    id: "sealed",
    num: "04",
    title: "Signed Tamper-Proof PDF",
    subtitle: "Section 65B audit trail",
    description:
      "Download the final PDF embedded with signatures, selfie/GPS proof, SHA-256 hash, and a QR-verifiable Section 65B certificate.",
    icon: ShieldCheck,
    badge: "Tamper-Proof Seal",
    detailTitle: "Completed_MSA_Sealed.pdf",
    detailMeta: "SHA-256: 8f4c...91a2 · QR Verified",
  },
] as const;

const EASE_OUT: [number, number, number, number] = [0.22, 1, 0.36, 1];

export function WorkflowVisualizer() {
  const [active, setActive] = useState(0);
  const [paused, setPaused] = useState(false);
  const reduce = useReducedMotion();

  useEffect(() => {
    if (reduce || paused) return;
    const timer = setInterval(() => {
      setActive((prev) => (prev + 1) % steps.length);
    }, 3800);
    return () => clearInterval(timer);
  }, [reduce, paused]);

  const current = steps[active];
  const CurrentIcon = current.icon;

  return (
    <section
      className="site-container v3-wf-visualizer"
      aria-labelledby="wf-viz-title"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
    >
      <div className="v3-wf-viz-head">
        <div>
          <p className="eyebrow">
            <span className="eyebrow-dot" /> Interactive signing pipeline
          </p>
          <h2 id="wf-viz-title">From upload to tamper-proof PDF in four steps.</h2>
        </div>
        <span className="v3-wf-viz-hint">
          {paused ? "Paused on hover" : "Click any step to inspect"}
        </span>
      </div>

      {/* Stepper rail */}
      <div className="v3-wf-rail" role="tablist" aria-label="Signing workflow steps">
        {steps.map((step, index) => {
          const Icon = step.icon;
          const isActive = index === active;
          const isDone = index < active;
          return (
            <button
              key={step.id}
              type="button"
              role="tab"
              aria-selected={isActive}
              className={`v3-wf-tab ${isActive ? "is-active" : ""} ${isDone ? "is-done" : ""}`}
              onClick={() => setActive(index)}
            >
              <span className="v3-wf-tab-icon">
                <Icon size={18} />
              </span>
              <span className="v3-wf-tab-copy">
                <small>{step.num}</small>
                <b>{step.title}</b>
                <span>{step.subtitle}</span>
              </span>
              {isActive && !reduce && (
                <motion.span
                  layoutId="wf-active-pill"
                  className="v3-wf-active-bar"
                  transition={{ duration: 0.3, ease: EASE_OUT }}
                />
              )}
            </button>
          );
        })}
      </div>

      {/* Animated Stage Preview */}
      <div className="v3-wf-stage" role="tabpanel" aria-label={current.title}>
        <AnimatePresence mode="wait">
          <motion.div
            key={current.id}
            className="v3-wf-stage-grid"
            initial={reduce ? false : { opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={reduce ? undefined : { opacity: 0, y: -10 }}
            transition={{ duration: 0.3, ease: EASE_OUT }}
          >
            <div className="v3-wf-stage-info">
              <span className="v3-wf-stage-badge">
                <CurrentIcon size={14} /> {current.badge}
              </span>
              <h3>
                {current.num}. {current.title}
              </h3>
              <p>{current.description}</p>
              <div className="v3-wf-progress-dots">
                {steps.map((s, idx) => (
                  <button
                    key={s.id}
                    type="button"
                    aria-label={`Go to step ${idx + 1}: ${s.title}`}
                    className={idx === active ? "is-active" : ""}
                    onClick={() => setActive(idx)}
                  />
                ))}
              </div>
            </div>

            <div className="v3-wf-mock-card">
              <div className="v3-wf-mock-top">
                <span>
                  <CurrentIcon size={15} /> {current.detailTitle}
                </span>
                <span className="v3-wf-mock-status">
                  <CheckCircle2 size={13} /> {current.badge}
                </span>
              </div>

              {current.id === "upload" && (
                <div className="v3-wf-mock-body">
                  <div className="v3-wf-mock-doc">
                    <div className="v3-wf-mock-lines">
                      <i />
                      <i />
                      <i />
                    </div>
                    <div className="v3-wf-mock-field-tag">Signature Field · Signer 1</div>
                  </div>
                </div>
              )}

              {current.id === "share" && (
                <div className="v3-wf-mock-body">
                  <div className="v3-wf-mock-chat">
                    <div className="v3-wf-chat-bubble">
                      <b>Standard eSignature</b>
                      <p>You have a document waiting for signature. Tap to review in browser:</p>
                      <span>
                        <Send size={11} /> https://standardesignature.com/s/9xK2...
                      </span>
                    </div>
                  </div>
                </div>
              )}

              {current.id === "verify" && (
                <div className="v3-wf-mock-body v3-wf-verify-grid">
                  <div className="v3-wf-verify-chip">
                    <Camera size={18} />
                    <div>
                      <b>Selfie evidence provided</b>
                      <small>Consent granted · 10:41 AM IST</small>
                    </div>
                  </div>
                  <div className="v3-wf-verify-chip">
                    <MapPin size={18} />
                    <div>
                      <b>GPS Coordinates Logged</b>
                      <small>13.0827° N, 80.2707° E</small>
                    </div>
                  </div>
                </div>
              )}

              {current.id === "sealed" && (
                <div className="v3-wf-mock-body v3-wf-seal-grid">
                  <div className="v3-wf-seal-box">
                    <FileCheck2 size={20} />
                    <div>
                      <b>Section 65B Audit Certificate</b>
                      <small>SHA-256 · 8f4c2b9e...7d1a91a2</small>
                    </div>
                  </div>
                  <div className="v3-wf-qr-box">
                    <QrCode size={28} />
                    <span>Scan to verify</span>
                  </div>
                </div>
              )}

              <div className="v3-wf-mock-foot">{current.detailMeta}</div>
            </div>
          </motion.div>
        </AnimatePresence>
      </div>
    </section>
  );
}
