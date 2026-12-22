"use client";

import { useRef, useState } from "react";
import Link from "next/link";
import {
  AnimatePresence,
  motion,
  useMotionValue,
  useReducedMotion,
  useSpring,
  useTransform,
} from "framer-motion";
import {
  ArrowRight,
  Building2,
  Camera,
  Check,
  CheckCircle2,
  Clock3,
  FileCheck2,
  FileSignature,
  Files,
  HardHat,
  KeyRound,
  LayoutDashboard,
  MapPin,
  Package,
  Plus,
  ShieldCheck,
  Users,
} from "lucide-react";

const EASE_OUT: [number, number, number, number] = [0.22, 1, 0.36, 1];

/* ============================================================================
   SECTION 3: "From Upload to Tamper-Proof PDF in 60 Seconds."
   ============================================================================ */
const draftSteps = [
  {
    num: 1,
    title: "Upload & place signature fields",
    sub: "PDF, DOCX, or image · drag & drop",
    eyebrow: "STEP 01 · PREPARE",
    heading: "Tag every signature, date, and initial.",
    body: "Upload any contract or work order, place signature boxes for one or multiple signers, and set sequential or parallel signing order.",
    docState: "Fields locked & ready",
  },
  {
    num: 2,
    title: "Dispatch via WhatsApp or Email",
    sub: "Instant expiring link · zero app install",
    eyebrow: "STEP 02 · SEND",
    heading: "Reach signers where they respond fastest.",
    body: "Send a secure, encrypted signing link directly to your client's WhatsApp or email. Signers open and review on any phone browser.",
    docState: "Link opened on mobile",
  },
  {
    num: 3,
    title: "Sign with Selfie, GPS & 65B Seal",
    sub: "Cryptographic SHA-256 audit trail",
    eyebrow: "STEP 03 · VERIFY & SEAL",
    heading: "Tamper-evident PDF with complete proof.",
    body: "Capture optional consent-based selfie and GPS coordinates, embed the handwritten signature, and generate a QR-verifiable Section 65B certificate.",
    docState: "Section 65B sealed",
  },
] as const;

export function DraftToDoneSection() {
  const [step, setStep] = useState(0);
  const reduce = useReducedMotion();
  const cardRef = useRef<HTMLDivElement>(null);

  const mx = useMotionValue(0);
  const my = useMotionValue(0);
  const sx = useSpring(mx, { stiffness: 160, damping: 24 });
  const sy = useSpring(my, { stiffness: 160, damping: 24 });
  const rotX = useTransform(sy, [-0.5, 0.5], [7, -7]);
  const rotY = useTransform(sx, [-0.5, 0.5], [-9, 9]);

  function onMove(e: React.MouseEvent<HTMLDivElement>) {
    if (reduce || !cardRef.current) return;
    const r = cardRef.current.getBoundingClientRect();
    mx.set((e.clientX - r.left) / r.width - 0.5);
    my.set((e.clientY - r.top) / r.height - 0.5);
  }
  function onLeave() {
    mx.set(0);
    my.set(0);
  }

  const current = draftSteps[step];

  return (
    <section className="v4-section v4-draft-section" id="draft-to-done">
      <div className="v4-container">
        <div className="v4-split-head">
          <div>
            <p className="v4-eyebrow">
              <span className="v4-eyebrow-dot" /> END-TO-END SIGNING ENGINE
            </p>
            <h2 className="v4-h2">
              From upload to
              <br />
              <span className="is-blue">tamper-proof PDF.</span>
            </h2>
          </div>
          <p className="v4-split-head-copy">
            Replace print-scan-courier delays with a 3-step digital signing pipeline built for high
            completion rates on mobile.
          </p>
        </div>

        {/* Dark Navy + White Split Card */}
        <motion.div
          className="v4-draft-card"
          initial={reduce ? false : { opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.15 }}
          transition={{ duration: 0.55, ease: EASE_OUT }}
        >
          {/* Left Deep Midnight Navy 3D Canvas */}
          <div
            ref={cardRef}
            onMouseMove={onMove}
            onMouseLeave={onLeave}
            className="v4-draft-navy"
          >
            <div className="v4-draft-navy-top">
              <span className="v4-navy-pill">3D CONTRACT STUDIO</span>
              <span className="v4-navy-badge">{current.docState}</span>
            </div>

            <motion.div
              className="v4-draft-3d-stage"
              style={
                reduce
                  ? undefined
                  : { rotateX: rotX, rotateY: rotY, transformStyle: "preserve-3d" }
              }
            >
              <motion.div
                className="v4-navy-render-wrap"
                animate={reduce ? undefined : { y: [0, -7, 0] }}
                transition={{ duration: 5.5, repeat: Infinity, ease: "easeInOut" }}
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src="/images/draft-navy-3d.jpg"
                  alt="3D signed agreement with glowing royal blue signature and verification seal"
                  className="v4-navy-render-img"
                />
              </motion.div>
            </motion.div>

            <div className="v4-draft-navy-foot">
              <span>Stage {current.num} of 3 · Encrypted Session</span>
              <span>Move cursor to inspect 3D</span>
            </div>
          </div>

          {/* Right White 3-Step Selector */}
          <div className="v4-draft-white">
            <AnimatePresence mode="wait">
              <motion.div
                key={current.num}
                initial={reduce ? false : { opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={reduce ? undefined : { opacity: 0, y: -8 }}
                transition={{ duration: 0.25, ease: EASE_OUT }}
              >
                <p className="v4-eyebrow">
                  <span className="v4-eyebrow-dot" /> {current.eyebrow}
                </p>
                <h3>{current.heading}</h3>
                <p className="v4-draft-white-body">{current.body}</p>
              </motion.div>
            </AnimatePresence>

            <div className="v4-step-selector" role="tablist" aria-label="Signing journey steps">
              {draftSteps.map((s, idx) => (
                <motion.button
                  key={s.num}
                  type="button"
                  role="tab"
                  aria-selected={step === idx}
                  whileHover={reduce ? undefined : { x: 4 }}
                  className={`v4-step-option ${step === idx ? "is-active" : ""}`}
                  onClick={() => setStep(idx)}
                >
                  <span className="v4-step-num">{s.num}</span>
                  <span>
                    <b>{s.title}</b>
                    <small>{s.sub}</small>
                  </span>
                </motion.button>
              ))}
            </div>

            <div className="v4-draft-white-actions">
              <Link className="v4-pill-primary v4-btn-shimmer" href="/signup">
                Send Your First Document
              </Link>
              <Link className="v4-text-muted-link" href="/how-it-works">
                View 4-step pipeline →
              </Link>
            </div>
          </div>
        </motion.div>

        {/* Horizontal Light-Blue Mobile Signing Card */}
        <motion.div
          className="v4-mobile-callout-card"
          initial={reduce ? false : { opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.15 }}
          transition={{ duration: 0.55, delay: 0.08, ease: EASE_OUT }}
        >
          <div className="v4-mobile-callout-copy">
            <p className="v4-eyebrow">
              <span className="v4-eyebrow-dot" /> ZERO-APP MOBILE SIGNING
            </p>
            <h3>
              Zero friction for signers.
              <br />
              3x faster completion.
            </h3>
            <p>
              Clients never need to download an app or create an account. They tap the WhatsApp or
              email link, review the PDF, complete optional selfie &amp; GPS consent, and sign in
              seconds.
            </p>
            <small>Works on every Android, iOS, and desktop browser</small>
          </div>

          <div className="v4-mobile-callout-visual">
            <motion.div
              className="v4-phone-3d"
              animate={reduce ? undefined : { y: [0, -7, 0] }}
              whileHover={reduce ? undefined : { rotate: 2, scale: 1.04 }}
              transition={{ duration: 5, repeat: Infinity, ease: "easeInOut" }}
            >
              <div className="v4-phone-notch" />
              <div className="v4-phone-screen">
                <span className="v4-phone-brand">STANDARD ESIGNATURE</span>
                <div className="v4-phone-doc-card">
                  <small>CONTRACT READY</small>
                  <b>Master Service Agreement</b>
                  <p>1 signature field · Selfie &amp; GPS verified</p>
                </div>
                <div className="v4-phone-meta-row">
                  <span>
                    <Camera size={11} /> Selfie ON
                  </span>
                  <span>
                    <MapPin size={11} /> GPS ON
                  </span>
                </div>
                <div className="v4-phone-sign-btn">Sign Document</div>
              </div>
            </motion.div>

            <motion.div
              className="v4-phone-verified-pill"
              animate={reduce ? undefined : { y: [0, 5, 0] }}
              transition={{ duration: 4.5, repeat: Infinity, ease: "easeInOut", delay: 0.5 }}
            >
              <span className="v4-green-dot" />
              <div>
                <b>Signature Verified</b>
                <small>Sealed with SHA-256 hash</small>
              </div>
            </motion.div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}

/* ============================================================================
   SECTION 4: "Your Command Center for Every Agreement."
   ============================================================================ */
const workspaceTabs = [
  {
    key: "workspace",
    label: "Live Dashboard",
    greeting: "Good morning, Priya",
    sub: "Real-time status across all pending, signed, and sealed agreements.",
    stats: [
      { label: "Active requests", value: "12" },
      { label: "Completed", value: "48" },
      { label: "Awaiting signer", value: "04" },
    ],
    rows: [
      { doc: "Master_Service_Agreement.pdf", party: "Priya M.", status: "Sealed", tone: "green" },
      { doc: "Offer_Letter_Senior_Eng.pdf", party: "Arjun S.", status: "Waiting", tone: "amber" },
      { doc: "Vendor_NDA_2026.pdf", party: "Kavita R.", status: "Sent", tone: "blue" },
      { doc: "Roofing_Work_Order_014.pdf", party: "Vikram K.", status: "Sealed", tone: "green" },
    ],
    footerTitle: "Total visibility.",
    footerAccent: "Zero lost paperwork.",
    footerCopy:
      "Track every agreement from draft to final signature, send instant reminders, and download sealed PDFs in one click.",
  },
  {
    key: "prepare",
    label: "Field Builder",
    greeting: "Precision Field Placement",
    sub: "Drag signature, initials, date, and text boxes onto any PDF page.",
    stats: [
      { label: "Reusable templates", value: "14" },
      { label: "Fields configured", value: "36" },
      { label: "Ready to dispatch", value: "05" },
    ],
    rows: [
      { doc: "Commercial_Lease_Deed.pdf", party: "2 Signers", status: "Prepared", tone: "blue" },
      { doc: "Site_Safety_Signoff.pdf", party: "1 Signer", status: "Template", tone: "green" },
      { doc: "Annual_Maintenance_AMC.pdf", party: "3 Signers", status: "Prepared", tone: "blue" },
      { doc: "Contractor_Onboarding.pdf", party: "2 Signers", status: "Draft", tone: "amber" },
    ],
    footerTitle: "Prepare once.",
    footerAccent: "Reuse forever.",
    footerCopy:
      "Turn frequent contracts into reusable templates with pre-mapped signer roles and optional selfie and location evidence.",
  },
  {
    key: "send",
    label: "WhatsApp & Email",
    greeting: "Multi-Channel Delivery",
    sub: "Dispatch expiring signing links over configured WhatsApp or email.",
    stats: [
      { label: "Links delivered", value: "64" },
      { label: "Opened on mobile", value: "59" },
      { label: "Avg. sign time", value: "4m" },
    ],
    rows: [
      { doc: "Work_Order_014.pdf", party: "WhatsApp", status: "Opened", tone: "amber" },
      { doc: "Offer_Letter_Dev.pdf", party: "Email", status: "Signed", tone: "green" },
      { doc: "Equipment_Handover.pdf", party: "WhatsApp", status: "Waiting", tone: "amber" },
      { doc: "Purchase_Order_88.pdf", party: "Email", status: "Sent", tone: "blue" },
    ],
    footerTitle: "Higher open rates.",
    footerAccent: "Faster turnaround.",
    footerCopy:
      "Reach clients and field teams on WhatsApp where they actually check messages—no buried email threads.",
  },
  {
    key: "verify",
    label: "65B Audit Vault",
    greeting: "Cryptographic Audit Vault",
    sub: "Every completed PDF embeds a SHA-256 hash, timestamps, and QR certificate.",
    stats: [
      { label: "Sealed PDFs", value: "48" },
      { label: "QR verifiable", value: "100%" },
      { label: "Selfie + GPS logged", value: "41" },
    ],
    rows: [
      { doc: "Master_Service_Agreement.pdf", party: "SHA-256", status: "Verified", tone: "green" },
      { doc: "Roofing_Work_Order_014.pdf", party: "Selfie + GPS", status: "Verified", tone: "green" },
      { doc: "Offer_Letter_Dev.pdf", party: "SHA-256", status: "Verified", tone: "green" },
      { doc: "Commercial_Lease_Deed.pdf", party: "QR Seal", status: "Verified", tone: "green" },
    ],
    footerTitle: "Tamper-evident.",
    footerAccent: "Audit-ready.",
    footerCopy:
      "Verify any signed document instantly via QR code or hash check—complete with IP, timestamp, and consent logs.",
  },
] as const;

export function WorkspacePreviewSection() {
  const [activeTab, setActiveTab] = useState(0);
  const reduce = useReducedMotion();
  const tab = workspaceTabs[activeTab];

  return (
    <section className="v4-section v4-workspace-section" id="workspace-preview">
      <div className="v4-container">
        <div className="v4-center-head">
          <p className="v4-eyebrow">
            <span className="v4-eyebrow-dot" /> UNIFIED ESIGNATURE WORKSPACE
          </p>
          <h2 className="v4-h2">
            Your command center for <span className="is-blue">every agreement.</span>
          </h2>
          <p className="v4-subcopy">
            Prepare documents, route multi-party signatures, and archive Section 65B audit records
            from one clean dashboard.
          </p>
        </div>

        <motion.div
          className="v4-workspace-frame"
          initial={reduce ? false : { opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.14 }}
          transition={{ duration: 0.6, ease: EASE_OUT }}
        >
          {/* Pill Tab Switcher with layoutId */}
          <div className="v4-pill-tabs" role="tablist" aria-label="Workspace preview views">
            {workspaceTabs.map((item, idx) => (
              <button
                key={item.key}
                type="button"
                role="tab"
                aria-selected={activeTab === idx}
                className={`v4-pill-tab ${activeTab === idx ? "is-active" : ""}`}
                onClick={() => setActiveTab(idx)}
              >
                {activeTab === idx && (
                  <motion.span
                    layoutId="v4-workspace-pill"
                    className="v4-pill-tab-bg"
                    transition={{ type: "spring", stiffness: 360, damping: 30 }}
                  />
                )}
                <span className="relative z-10">{item.label}</span>
              </button>
            ))}
          </div>

          {/* Elevated Dashboard Mockup */}
          <motion.div
            className="v4-dash-mockup"
            whileHover={reduce ? undefined : { y: -4 }}
            transition={{ type: "spring", stiffness: 240, damping: 24 }}
          >
            <div className="v4-dash-topbar">
              <span className="v4-dash-brand">
                <i /> STANDARD ESIGNATURE
              </span>
              <span className="v4-dash-workspace-pill">Enterprise Workspace ▾</span>
            </div>

            <div className="v4-dash-body">
              <aside className="v4-dash-sidebar" aria-hidden="true">
                <small>WORKSPACE</small>
                <span className={activeTab === 0 ? "is-active" : ""}>
                  <LayoutDashboard size={13} /> Dashboard
                </span>
                <span className={activeTab === 1 ? "is-active" : ""}>
                  <Files size={13} /> Field Builder
                </span>
                <span className={activeTab === 2 ? "is-active" : ""}>
                  <FileSignature size={13} /> Requests
                </span>
                <span className={activeTab === 3 ? "is-active" : ""}>
                  <ShieldCheck size={13} /> 65B Vault
                </span>
              </aside>

              <div className="v4-dash-main">
                <AnimatePresence mode="wait">
                  <motion.div
                    key={tab.key}
                    initial={reduce ? false : { opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={reduce ? undefined : { opacity: 0, y: -6 }}
                    transition={{ duration: 0.22, ease: EASE_OUT }}
                  >
                    <div className="v4-dash-greeting">
                      <h3>{tab.greeting}</h3>
                      <p>{tab.sub}</p>
                    </div>

                    <div className="v4-dash-stats">
                      {tab.stats.map((st) => (
                        <div key={st.label} className="v4-dash-stat-card">
                          <small>{st.label}</small>
                          <b>{st.value}</b>
                        </div>
                      ))}
                    </div>

                    <div className="v4-dash-table">
                      <div className="v4-dash-table-head">
                        <span>DOCUMENT</span>
                        <span>SIGNER / PROOF</span>
                        <span>STATUS</span>
                      </div>
                      {tab.rows.map((r) => (
                        <div key={r.doc} className="v4-dash-table-row">
                          <b>{r.doc}</b>
                          <span>{r.party}</span>
                          <span className={`v4-status-badge tone-${r.tone}`}>{r.status}</span>
                        </div>
                      ))}
                    </div>
                  </motion.div>
                </AnimatePresence>
              </div>
            </div>
          </motion.div>

          <div className="v4-workspace-foot">
            <div>
              <strong>{tab.footerTitle}</strong>
              <span className="is-blue"> {tab.footerAccent}</span>
            </div>
            <p>{tab.footerCopy}</p>
            <Link href="/signup" className="v4-flowbar-link">
              Launch workspace →
            </Link>
          </div>
        </motion.div>
      </div>
    </section>
  );
}

/* ============================================================================
   SECTION 6: "Engineered for Every High-Velocity Team."
   ============================================================================ */
const industries = [
  {
    key: "construction",
    label: "Construction & Roofing",
    icon: HardHat,
    eyebrow: "CONSTRUCTION & FIELD TEAMS",
    title: "Sign work orders on site, in seconds.",
    copy: "Approve BOQs, safety checklists, and site handovers right from a supervisor's phone—with GPS location proof attached.",
    bullets: ["Work orders & estimates", "Site handover certificates", "GPS-stamped contractor approvals"],
    docTitle: "Roofing Work Order #014",
    docSub: "Site #14 · GPS & Selfie Logged",
    badge: "Verified & Signed",
  },
  {
    key: "realestate",
    label: "Real Estate",
    icon: Building2,
    eyebrow: "REAL ESTATE & BROKERAGE",
    title: "Close leases without in-person visits.",
    copy: "Route leave-and-license deeds, booking forms, and maintenance approvals across owners and tenants in sequence.",
    bullets: ["Commercial & residential leases", "Booking & allotment letters", "Maintenance sign-offs"],
    docTitle: "Commercial Lease Deed",
    docSub: "Unit 402 · 2 Signers Sealed",
    badge: "Verified & Signed",
  },
  {
    key: "hr",
    label: "Human Resources",
    icon: Users,
    eyebrow: "HR & TALENT TEAMS",
    title: "Turn accepted offers into Day-1 hires.",
    copy: "Send offer letters, NDAs, and employee policy acknowledgements via bulk CSV or one-click templates.",
    bullets: ["Offer letters & NDAs", "Bulk CSV onboarding", "Policy acknowledgements"],
    docTitle: "Employment Offer Letter",
    docSub: "Engineering · Signed in 3 mins",
    badge: "Verified & Signed",
  },
  {
    key: "manufacturing",
    label: "Manufacturing",
    icon: Package,
    eyebrow: "TRADING & SUPPLY CHAIN",
    title: "Lock in vendor terms and POs faster.",
    copy: "Eliminate delays on purchase orders, vendor agreements, and delivery challans with instant mobile signing.",
    bullets: ["Purchase orders", "Vendor master agreements", "Delivery acknowledgements"],
    docTitle: "Vendor Supply Contract",
    docSub: "PO #2026-884 · SHA-256 Sealed",
    badge: "Verified & Signed",
  },
  {
    key: "services",
    label: "Professional Services",
    icon: FileCheck2,
    eyebrow: "AGENCIES & CONSULTANTS",
    title: "Convert proposals while momentum is high.",
    copy: "Send statements of work and client retainers the moment a call ends—get signed approval before the day is over.",
    bullets: ["Statements of work", "Client retainers", "Scope change approvals"],
    docTitle: "Advisory SOW & Retainer",
    docSub: "Q4 Engagement · Sealed",
    badge: "Verified & Signed",
  },
  {
    key: "leasing",
    label: "Leasing & Tenancy",
    icon: KeyRound,
    eyebrow: "RENTAL & ASSET LEASING",
    title: "Verify every tenant before handover.",
    copy: "Combine digital signatures with consent-based selfie and GPS capture for crystal-clear handover records.",
    bullets: ["Rental agreements", "Move-in inspection forms", "Renewal addenda"],
    docTitle: "Residential Tenancy Deed",
    docSub: "11-Month Agreement · Sealed",
    badge: "Verified & Signed",
  },
] as const;

export function IndustryUseCasesSection() {
  const [selected, setSelected] = useState(0);
  const reduce = useReducedMotion();
  const current = industries[selected];

  return (
    <section className="v4-section v4-industry-section" id="industries">
      <div className="v4-container">
        <div className="v4-split-head">
          <div>
            <p className="v4-eyebrow">
              <span className="v4-eyebrow-dot" /> BUILT FOR EVERY WORKFLOW
            </p>
            <h2 className="v4-h2">
              Engineered for every
              <br />
              <span className="is-blue">high-velocity team.</span>
            </h2>
          </div>
          <p className="v4-split-head-copy">
            From field work orders to HR offer letters, standardize how your organization sends,
            verifies, and archives agreements.
          </p>
        </div>

        {/* Industry Pill Tabs */}
        <div className="v4-industry-tabs" role="tablist" aria-label="Industry workflows">
          {industries.map((ind, idx) => {
            const Icon = ind.icon;
            const active = idx === selected;
            return (
              <motion.button
                key={ind.key}
                type="button"
                role="tab"
                aria-selected={active}
                whileHover={reduce ? undefined : { y: -2 }}
                className={`v4-industry-tab ${active ? "is-active" : ""}`}
                onClick={() => setSelected(idx)}
              >
                <Icon size={14} />
                <span>{ind.label}</span>
              </motion.button>
            );
          })}
        </div>

        {/* Soft Ice-Blue Showcase Card */}
        <div className="v4-industry-showcase">
          <AnimatePresence mode="wait">
            <motion.div
              key={current.key}
              className="v4-industry-grid"
              initial={reduce ? false : { opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={reduce ? undefined : { opacity: 0, y: -8 }}
              transition={{ duration: 0.25, ease: EASE_OUT }}
            >
              <div className="v4-industry-copy">
                <p className="v4-eyebrow">
                  <span className="v4-eyebrow-dot" /> {current.eyebrow}
                </p>
                <h3>{current.title}</h3>
                <p>{current.copy}</p>
                <ul>
                  {current.bullets.map((b) => (
                    <li key={b}>
                      <Check size={14} /> {b}
                    </li>
                  ))}
                </ul>
              </div>

              <div className="v4-industry-visual">
                <motion.div
                  className="v4-industry-doc"
                  whileHover={reduce ? undefined : { rotateY: -8, rotateX: 4, y: -6, scale: 1.02 }}
                  transition={{ type: "spring", stiffness: 220, damping: 20 }}
                >
                  <div className="v4-industry-doc-top">
                    <span className="v4-industry-doc-icon">
                      <FileSignature size={14} />
                    </span>
                    <small>{current.docSub}</small>
                  </div>
                  <h4>{current.docTitle}</h4>
                  <div className="v4-industry-doc-lines">
                    <i />
                    <i />
                    <i />
                  </div>
                  <div className="v4-industry-doc-sig">Signed &amp; SHA-256 sealed</div>
                  <div className="v4-industry-verified-badge">
                    <CheckCircle2 size={13} /> {current.badge}
                  </div>
                </motion.div>
              </div>
            </motion.div>
          </AnimatePresence>
        </div>
      </div>
    </section>
  );
}

/* ============================================================================
   SECTION 8: Dark Midnight Navy Security Band ("Cryptographic Proof. Court-Ready Audit Trail.")
   ============================================================================ */
export function SecurityDarkBand() {
  const reduce = useReducedMotion();
  const stageRef = useRef<HTMLDivElement>(null);
  const mx = useMotionValue(0);
  const my = useMotionValue(0);
  const sx = useSpring(mx, { stiffness: 150, damping: 22 });
  const sy = useSpring(my, { stiffness: 150, damping: 22 });
  const rotX = useTransform(sy, [-0.5, 0.5], [8, -8]);
  const rotY = useTransform(sx, [-0.5, 0.5], [-10, 10]);

  function onMove(e: React.MouseEvent<HTMLDivElement>) {
    if (reduce || !stageRef.current) return;
    const r = stageRef.current.getBoundingClientRect();
    mx.set((e.clientX - r.left) / r.width - 0.5);
    my.set((e.clientY - r.top) / r.height - 0.5);
  }
  function onLeave() {
    mx.set(0);
    my.set(0);
  }

  return (
    <section className="v4-security-band" aria-labelledby="v4-sec-title">
      <div className="v4-container v4-security-grid">
        {/* Left: 3D Security Shield Studio Render + Floating Micro-Cards */}
        <div
          ref={stageRef}
          onMouseMove={onMove}
          onMouseLeave={onLeave}
          className="v4-security-orb-stage"
        >
          <motion.div
            className="v4-sec-render-wrap"
            style={
              reduce
                ? undefined
                : { rotateX: rotX, rotateY: rotY, transformStyle: "preserve-3d" }
            }
          >
            <motion.div
              className="v4-sec-render-inner"
              animate={reduce ? undefined : { y: [0, -7, 0] }}
              transition={{ duration: 5.5, repeat: Infinity, ease: "easeInOut" }}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/images/security-3d.jpg"
                alt="3D sapphire blue glass security shield with glowing verification orb"
                className="v4-sec-render-img"
              />
            </motion.div>
          </motion.div>

          <motion.div
            className="v4-sec-micro v4-sec-micro-top"
            animate={reduce ? undefined : { y: [0, -6, 0] }}
            whileHover={reduce ? undefined : { scale: 1.05 }}
            transition={{ duration: 5, repeat: Infinity, ease: "easeInOut" }}
          >
            <span className="v4-sec-micro-icon">
              <CheckCircle2 size={14} />
            </span>
            <div>
              <b>SHA-256 Integrity</b>
              <small>Tamper-evident PDF</small>
            </div>
          </motion.div>

          <motion.div
            className="v4-sec-micro v4-sec-micro-bottom"
            animate={reduce ? undefined : { y: [0, 6, 0] }}
            whileHover={reduce ? undefined : { scale: 1.05 }}
            transition={{ duration: 5.4, repeat: Infinity, ease: "easeInOut", delay: 0.4 }}
          >
            <span className="v4-sec-micro-icon">
              <Clock3 size={14} />
            </span>
            <div>
              <b>Section 65B Trail</b>
              <small>IP, GPS &amp; timestamps</small>
            </div>
          </motion.div>
        </div>

        {/* Right: White + Electric Blue Stacked Headline & Checklist */}
        <motion.div
          className="v4-security-copy"
          initial={reduce ? false : { opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.55, ease: EASE_OUT }}
        >
          <p className="v4-eyebrow v4-eyebrow-dark">
            <span className="v4-eyebrow-dot" /> ENTERPRISE TRUST &amp; INTEGRITY
          </p>
          <h2 id="v4-sec-title" className="v4-h2 v4-h2-light">
            Cryptographic proof.
            <br />
            <span className="is-blue-light">Audit-ready records.</span>
          </h2>
          <p className="v4-security-lede">
            Every completed agreement is sealed with a cryptographic fingerprint, QR verification
            certificate, and full signer event timeline.
          </p>

          <ul className="v4-security-list">
            <li>
              <Check size={15} /> Expiring, single-use encrypted signing links
            </li>
            <li>
              <Check size={15} /> Instant QR code &amp; SHA-256 hash verification
            </li>
            <li>
              <Check size={15} /> Optional selfie and location evidence
            </li>
            <li>
              <Check size={15} /> Section 65B audit activity &amp; completion certificate
            </li>
          </ul>

          <p className="v4-security-disclaimer">
            Standard eSignature provides standard electronic signature workflows under the IT Act,
            2000. It is not UIDAI Aadhaar eSign.
          </p>
        </motion.div>
      </div>
    </section>
  );
}

/* ============================================================================
   SECTION 9: Pricing Band ("Transparent Plans. Start Free Today.")
   ============================================================================ */
const v4Plans = [
  {
    name: "Personal Free",
    qty: "10 DOCUMENTS / MONTH",
    monthly: "₹0",
    yearly: "₹0",
    suffix: "/ free",
    detail: "Start signing immediately—no credit card required.",
    cta: "Start Free",
    href: "/signup",
    featured: false,
    features: [
      "10 documents every month",
      "WhatsApp & email links",
      "Selfie and location evidence",
      "Section 65B audit trail",
    ],
  },
  {
    name: "Standard",
    qty: "100 DOCUMENTS / MONTH",
    monthly: "₹1,500",
    yearly: "₹18,000",
    suffix: "/ month",
    detail: "Built for growing teams with regular client agreements.",
    cta: "Choose Standard",
    href: "/signup",
    featured: true,
    badge: "MOST POPULAR",
    features: [
      "100 documents every month",
      "Multi-party routing",
      "Bulk CSV dispatch",
      "Priority email support",
    ],
  },
  {
    name: "Business",
    qty: "500 DOCUMENTS / MONTH",
    monthly: "Contact",
    yearly: "Contact",
    suffix: "",
    detail: "For multi-department teams and high-volume approvals.",
    cta: "Contact Sales",
    href: "/contact",
    featured: false,
    features: [
      "500 documents every month",
      "Shared team templates",
      "Usage analytics",
      "Dedicated onboarding",
    ],
  },
  {
    name: "Business Pro",
    qty: "1,000 DOCUMENTS / MONTH",
    monthly: "Contact",
    yearly: "Contact",
    suffix: "",
    detail: "For high-throughput operations and field networks.",
    cta: "Contact Sales",
    href: "/contact",
    featured: false,
    features: [
      "1,000 documents every month",
      "Workflow customization",
      "Priority SLA onboarding",
      "Dedicated account support",
    ],
  },
  {
    name: "Enterprise",
    qty: "CUSTOM VOLUME",
    monthly: "Custom",
    yearly: "Custom",
    suffix: "",
    detail: "Tailored limits, security reviews, and deployment options.",
    cta: "Talk to Enterprise",
    href: "/contact",
    featured: false,
    features: [
      "Custom document capacity",
      "Enterprise security review",
      "Custom storage & deployment",
      "Dedicated support plan",
    ],
  },
] as const;

export function PricingV4Section() {
  const [billing, setBilling] = useState<"monthly" | "yearly">("monthly");
  const reduce = useReducedMotion();

  return (
    <section className="v4-section v4-pricing-section" id="pricing">
      <div className="v4-container">
        <div className="v4-center-head">
          <p className="v4-eyebrow">
            <span className="v4-eyebrow-dot" /> TRANSPARENT PRICING
          </p>
          <h2 className="v4-h2">
            Start free today.
            <br />
            <span className="is-blue">Scale as you grow.</span>
          </h2>
          <p className="v4-subcopy">
            Begin with 10 free documents every month, or unlock team capacity with Standard and
            Enterprise plans.
          </p>

          {/* Monthly / Yearly Pill Toggle */}
          <div className="v4-billing-row">
            <div className="v4-billing-toggle" role="group" aria-label="Billing period">
              {(["monthly", "yearly"] as const).map((mode) => (
                <button
                  key={mode}
                  type="button"
                  aria-pressed={billing === mode}
                  className={billing === mode ? "is-active" : ""}
                  onClick={() => setBilling(mode)}
                >
                  {billing === mode && (
                    <motion.span
                      layoutId="v4-billing-pill"
                      className="v4-billing-pill-bg"
                      transition={{ type: "spring", stiffness: 380, damping: 30 }}
                    />
                  )}
                  <span className="relative z-10">
                    {mode === "monthly" ? "Monthly" : "Yearly"}
                  </span>
                </button>
              ))}
            </div>
            <small>Standard: ₹1,500/mo or ₹18,000/yr</small>
          </div>
        </div>

        <div className="v4-plan-grid">
          {v4Plans.map((plan, idx) => {
            const price = billing === "yearly" ? plan.yearly : plan.monthly;
            const suffix =
              plan.name === "Standard"
                ? billing === "yearly"
                  ? "/ year"
                  : "/ month"
                : plan.suffix;

            return (
              <motion.article
                key={plan.name}
                className={`v4-plan-card ${plan.featured ? "is-featured" : ""}`}
                initial={reduce ? false : { opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.12 }}
                transition={{ duration: 0.45, delay: idx * 0.05, ease: EASE_OUT }}
                whileHover={reduce ? undefined : { y: -6 }}
              >
                <div className="v4-plan-head">
                  <h3>{plan.name}</h3>
                  {"badge" in plan && plan.badge && (
                    <span className="v4-plan-badge">{plan.badge}</span>
                  )}
                </div>
                <small className="v4-plan-qty">{plan.qty}</small>

                <div className="v4-plan-price">
                  <strong>{price}</strong>
                  {suffix && <span>{suffix}</span>}
                </div>
                <p className="v4-plan-detail">{plan.detail}</p>

                <Link
                  className={
                    plan.featured
                      ? "v4-pill-primary v4-btn-shimmer v4-w-full"
                      : "v4-pill-outline v4-w-full"
                  }
                  href={plan.href}
                >
                  {plan.cta}
                </Link>

                <ul className="v4-plan-features">
                  {plan.features.map((f) => (
                    <li key={f}>
                      <Check size={13} /> {f}
                    </li>
                  ))}
                </ul>
              </motion.article>
            );
          })}
        </div>

        <div className="v4-compare-bar">
          <Link href="/pricing">
            <span>▸ Compare all five plans &amp; credit limits</span>
            <ArrowRight size={15} />
          </Link>
        </div>
      </div>
    </section>
  );
}

/* ============================================================================
   SECTION 11: FAQ Band ("Everything You Need to Know.")
   ============================================================================ */
const faqs = [
  {
    q: "How fast can I send my first document for signature?",
    a: "Under 60 seconds. Create a free workspace (10 documents/month included), upload a PDF or DOCX, drag a signature field, and send a WhatsApp or email link.",
  },
  {
    q: "Do signers need to create an account or install an app?",
    a: "No. Signers tap the secure link on WhatsApp or email and sign directly in their mobile or desktop browser—zero downloads or sign-ups required.",
  },
  {
    q: "How does Selfie and location evidence work?",
    a: "When enabled by the sender, the signer is prompted with a clear consent flow to capture a live camera selfie and GPS coordinates before submitting their signature. Both are embedded in the audit record.",
  },
  {
    q: "Can multiple parties sign in a specific order?",
    a: "Yes. You can configure sequential signing (Signer 1 → Signer 2) or parallel signing so all parties can sign simultaneously.",
  },
  {
    q: "How is a signed PDF protected against tampering?",
    a: "Upon completion, Standard eSignature generates a SHA-256 cryptographic hash of the sealed PDF, attaches a Section 65B audit certificate with event timestamps, and includes a QR code for instant verification.",
  },
  {
    q: "Is Standard eSignature the same as UIDAI Aadhaar eSign?",
    a: "No. Standard eSignature provides electronic signature workflows, consent-based selfie/GPS context, and cryptographic audit trails under the IT Act, 2000. It is not a regulated UIDAI Aadhaar eSign service.",
  },
] as const;

export function FaqV4Section() {
  const [openIndex, setOpenIndex] = useState<number | null>(0);
  const reduce = useReducedMotion();

  return (
    <section className="v4-section v4-faq-section" id="faq">
      <div className="v4-container v4-faq-grid">
        <div className="v4-faq-left">
          <p className="v4-eyebrow">
            <span className="v4-eyebrow-dot" /> FREQUENTLY ASKED QUESTIONS
          </p>
          <h2 className="v4-h2">
            Everything you
            <br />
            <span className="is-blue">need to know.</span>
          </h2>
          <p>Have a custom volume or enterprise compliance question?</p>
          <Link className="v4-pill-outline" href="/contact">
            Talk to our team
          </Link>
        </div>

        <div className="v4-faq-list">
          {faqs.map((item, idx) => {
            const isOpen = openIndex === idx;
            return (
              <div key={item.q} className={`v4-faq-item ${isOpen ? "is-open" : ""}`}>
                <button
                  type="button"
                  aria-expanded={isOpen}
                  onClick={() => setOpenIndex(isOpen ? null : idx)}
                >
                  <span>{item.q}</span>
                  <Plus
                    size={16}
                    style={{
                      transform: isOpen ? "rotate(45deg)" : "rotate(0deg)",
                      transition: "transform 0.22s ease",
                    }}
                  />
                </button>
                <AnimatePresence initial={false}>
                  {isOpen && (
                    <motion.div
                      initial={reduce ? false : { height: 0, opacity: 0 }}
                      animate={{ height: "auto", opacity: 1 }}
                      exit={reduce ? undefined : { height: 0, opacity: 0 }}
                      transition={{ duration: 0.24, ease: EASE_OUT }}
                      style={{ overflow: "hidden" }}
                    >
                      <p className="v4-faq-answer">{item.a}</p>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
