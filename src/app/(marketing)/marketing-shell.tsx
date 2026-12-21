"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import {
  ArrowUpRight,
  ChevronDown,
  FileSignature,
  Menu,
  ShieldCheck,
  Sparkles,
  X,
} from "lucide-react";

const navigation = {
  Platform: {
    summary: "A considered path from document to signed record.",
    links: [
      ["Electronic signatures", "/products/electronic-signatures", "Prepare and complete agreements."],
      ["Request signatures", "/products/request-signatures", "Invite recipients and follow progress."],
      ["Document editor", "/products/document-editor", "Place fields and assign signers."],
      ["Templates", "/products/templates", "Reuse your prepared documents."],
      ["Mobile signing", "/products/mobile-signing", "Sign in a phone browser."],
    ],
    feature: ["How it works", "Follow the four-step signing flow.", "/how-it-works"],
  },
  Solutions: {
    summary: "Workflows shaped around the way your teams work.",
    links: [
      ["Construction & roofing", "/industries/construction", "Approvals, work orders and handovers."],
      ["Real estate", "/industries/real-estate", "Leases and property records."],
      ["Human resources", "/teams/hr", "Offer letters and onboarding."],
      ["Sales teams", "/teams/sales", "Proposals and customer approvals."],
      ["Manufacturing", "/industries/manufacturing", "Purchase and delivery records."],
    ],
    feature: ["All solutions", "See how teams use eSignature.", "/solutions"],
  },
} as const;

export function MarketingShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const reduce = useReducedMotion();
  const [open, setOpen] = useState<keyof typeof navigation | null>(null);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setOpen(null);
        setMobileOpen(false);
      }
    };
    const onScroll = () => {
      setScrolled(window.scrollY > 12);
    };
    onScroll();
    window.addEventListener("keydown", onKey);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("scroll", onScroll);
    };
  }, []);

  return (
    <div className="marketing-site v4-site">
      <header
        className={`v4-header ${open ? "menu-open" : ""} ${scrolled ? "is-scrolled" : ""}`}
        onMouseLeave={() => setOpen(null)}
      >
        <div className="v4-nav-inner">
          <Link
            className="v4-brand"
            href="/"
            aria-label="Standard eSignature Home"
            onClick={() => {
              setOpen(null);
              setMobileOpen(false);
            }}
          >
            <span className="v4-brand-mark" aria-hidden="true">
              <FileSignature size={20} strokeWidth={2.2} />
            </span>
            <span className="v4-brand-text">
              <strong className="v4-brand-primary">Standard</strong>
              <strong className="v4-brand-accent">eSignature</strong>
            </span>
          </Link>

          <nav className="v4-nav-main" aria-label="Main navigation">
            {(Object.keys(navigation) as (keyof typeof navigation)[]).map((label) => (
              <button
                key={label}
                type="button"
                className={open === label ? "is-open" : ""}
                aria-expanded={open === label}
                aria-controls="v4-mega-menu"
                onMouseEnter={() => setOpen(label)}
                onClick={() => setOpen(open === label ? null : label)}
              >
                {label}
                <ChevronDown
                  size={14}
                  style={{
                    transform: open === label ? "rotate(180deg)" : "rotate(0deg)",
                    transition: "transform 0.2s ease",
                  }}
                />
              </button>
            ))}
            <Link href="/integrations" className={pathname === "/integrations" ? "is-active" : ""}>
              Integrations
            </Link>
            <Link href="/pricing" className={pathname === "/pricing" ? "is-active" : ""}>
              Pricing
            </Link>
            <Link href="/security" className={pathname === "/security" ? "is-active" : ""}>
              Security
            </Link>
            <Link href="/enterprise" className={pathname === "/enterprise" ? "is-active" : ""}>
              Enterprise
            </Link>
          </nav>

          <div className="v4-nav-actions">
            <Link className="v4-login" href="/login">
              Log in
            </Link>
            <Link className="v4-nav-cta" href="/signup">
              <span>Start free</span>
              <ArrowUpRight size={15} strokeWidth={2.4} />
            </Link>
          </div>

          <button
            type="button"
            className="v4-mobile-toggle"
            aria-label={mobileOpen ? "Close navigation" : "Open navigation"}
            aria-expanded={mobileOpen}
            aria-controls="v4-mobile-menu"
            onClick={() => {
              setMobileOpen(!mobileOpen);
              setOpen(null);
            }}
          >
            {mobileOpen ? <X size={21} /> : <Menu size={21} />}
          </button>
        </div>

        <AnimatePresence>
          {open && (
            <motion.div
              key={open}
              className="v4-mega"
              id="v4-mega-menu"
              initial={reduce ? false : { opacity: 0, y: -8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={reduce ? undefined : { opacity: 0, y: -6 }}
              transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
            >
              <div className="v4-mega-inner">
                <div className="v4-mega-intro">
                  <span className="v4-mega-mark">
                    <Sparkles size={16} />
                  </span>
                  <h2>{open}</h2>
                  <p>{navigation[open].summary}</p>
                  <Link
                    href={open === "Platform" ? "/features" : "/solutions"}
                    onClick={() => setOpen(null)}
                  >
                    Explore {open.toLowerCase()} <ArrowUpRight size={14} />
                  </Link>
                </div>

                <div className="v4-mega-links">
                  {navigation[open].links.map(([label, href, detail]) => (
                    <Link href={href} key={label} onClick={() => setOpen(null)}>
                      <b>{label}</b>
                      <small>{detail}</small>
                    </Link>
                  ))}
                </div>

                <Link
                  href={navigation[open].feature[2]}
                  className="v4-mega-feature"
                  onClick={() => setOpen(null)}
                >
                  <span>
                    <ShieldCheck size={17} />
                  </span>
                  <small>FEATURED</small>
                  <b>{navigation[open].feature[0]}</b>
                  <p>{navigation[open].feature[1]}</p>
                  <i>
                    Explore <ArrowUpRight size={13} />
                  </i>
                </Link>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        <AnimatePresence>
          {mobileOpen && (
            <motion.nav
              className="v4-mobile-menu"
              id="v4-mobile-menu"
              aria-label="Mobile navigation"
              initial={reduce ? false : { opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={reduce ? undefined : { opacity: 0, y: -8 }}
              transition={{ duration: 0.2 }}
            >
              {(Object.keys(navigation) as (keyof typeof navigation)[]).map((label) => (
                <div className="v4-mobile-group" key={label}>
                  <button
                    type="button"
                    onClick={() => setOpen(open === label ? null : label)}
                    aria-expanded={open === label}
                  >
                    {label}
                    <ChevronDown
                      size={15}
                      style={{
                        transform: open === label ? "rotate(180deg)" : "rotate(0deg)",
                        transition: "transform 0.2s ease",
                      }}
                    />
                  </button>
                  {open === label &&
                    navigation[label].links.map(([name, href]) => (
                      <Link href={href} key={name} onClick={() => setMobileOpen(false)}>
                        {name}
                      </Link>
                    ))}
                </div>
              ))}
              <Link href="/integrations" onClick={() => setMobileOpen(false)}>
                Integrations
              </Link>
              <Link href="/pricing" onClick={() => setMobileOpen(false)}>
                Pricing
              </Link>
              <Link href="/enterprise" onClick={() => setMobileOpen(false)}>
                Enterprise
              </Link>
              <Link href="/security" onClick={() => setMobileOpen(false)}>
                Security
              </Link>
              <div className="v4-mobile-actions">
                <Link href="/login" onClick={() => setMobileOpen(false)}>
                  Log in
                </Link>
                <Link className="v4-nav-cta" href="/signup" onClick={() => setMobileOpen(false)}>
                  Start free
                </Link>
              </div>
            </motion.nav>
          )}
        </AnimatePresence>
      </header>

      <main className={`v4-main ${pathname === "/" ? "v4-home-main" : "v3-inner-page"}`}>
        {children}
      </main>

      <footer className="v4-footer">
        <div className="v4-footer-inner">
          <div className="v4-footer-grid">
            <div className="v4-footer-brand">
              <Link className="v4-brand" href="/">
                <span className="v4-brand-mark">
                  <FileSignature size={16} />
                </span>
                <b>
                  standard<span>esignature</span>
                </b>
              </Link>
              <p>Agreements that move work forward.</p>
            </div>

            <div className="v4-footer-col">
              <b>Platform</b>
              <Link href="/how-it-works">Signing studio</Link>
              <Link href="/features">Product overview</Link>
              <Link href="/products/document-editor">Capabilities</Link>
              <Link href="/pricing">Pricing</Link>
            </div>

            <div className="v4-footer-col">
              <b>Solutions</b>
              <Link href="/industries/construction">Construction</Link>
              <Link href="/industries/real-estate">Real estate</Link>
              <Link href="/teams/hr">Human resources</Link>
              <Link href="/industries/manufacturing">Manufacturing</Link>
              <Link href="/solutions">All solutions</Link>
            </div>

            <div className="v4-footer-col">
              <b>Resources</b>
              <Link href="/integrations">Integrations</Link>
              <Link href="/developers">Developers</Link>
              <Link href="/trust">Trust center</Link>
              <Link href="/help">Help &amp; FAQs</Link>
            </div>

            <div className="v4-footer-col">
              <b>Company</b>
              <Link href="/about">About</Link>
              <Link href="/contact">Contact us</Link>
              <Link href="/request-demo">Request a demo</Link>
              <Link href="/enterprise">Enterprise</Link>
            </div>
          </div>

          <div className="v4-footer-bottom">
            <div className="v4-footer-meta">
              <span>© {new Date().getFullYear()} Standard eSignature · Designed for business in India</span>
              <small>
                Standard eSignature is not UIDAI Aadhaar eSign. Illustrative sample agreements are
                shown. Privacy and terms pages are drafts awaiting legal review.
              </small>
            </div>
            <div className="v4-footer-legal-links">
              <Link href="/privacy">Privacy</Link>
              <Link href="/terms">Terms</Link>
              <Link href="/security">Security</Link>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
