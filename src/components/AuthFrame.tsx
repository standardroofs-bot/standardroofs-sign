"use client";

import Link from "next/link";
import { motion, useReducedMotion } from "framer-motion";
import { ShieldCheck, LockKeyhole, Check } from "lucide-react";
import { BrandLogo } from "@/components/BrandLogo";

const EASE_OUT: [number, number, number, number] = [0.22, 1, 0.36, 1];

export function AuthFrame({
  children,
  mode,
}: {
  children: React.ReactNode;
  mode: "login" | "signup" | "recovery";
}) {
  const reduce = useReducedMotion();
  const captions = {
    login: [
      "Welcome back",
      "Your agreements, signature requests and verified records are ready when you are.",
    ],
    signup: [
      "A clear path to signature",
      "Bring your team, customers and business agreements into one secure workspace.",
    ],
    recovery: [
      "Account recovery",
      "We’ll help you regain access with a one time code sent to your registered email.",
    ],
  } as const;
  const [title, description] = captions[mode];

  return (
    <main className="auth-page">
      <div className="auth-top">
        <Link
          className="auth-brand"
          href="/"
          style={{ display: "inline-flex", alignItems: "center", whiteSpace: "nowrap", flexShrink: 0 }}
        >
          <BrandLogo size={38} wordmarkClassName="text-[19px]" variant="monogram" />
        </Link>
        <nav className="auth-top-nav" aria-label="Account navigation">
          <Link aria-current={mode === "login" ? "page" : undefined} href="/login">
            Sign In
          </Link>
          <Link aria-current={mode === "signup" ? "page" : undefined} href="/signup">
            Create Account
          </Link>
          <Link className="auth-back" href="/">
            Website
          </Link>
        </nav>
      </div>

      <motion.div
        className="auth-layout"
        initial={reduce ? false : { opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.48, ease: EASE_OUT }}
      >
        <section className="auth-aside">
          <div className="auth-orb auth-orb-one" />
          <div className="auth-orb auth-orb-two" />
          <div className="auth-aside-content">
            <span className="auth-kicker">
              <ShieldCheck size={15} /> BUSINESS SIGNING WORKSPACE
            </span>
            <h1>{title}</h1>
            <p>{description}</p>
            <div className="auth-assurances">
              <span>
                <Check size={15} /> Every action recorded
              </span>
              <span>
                <Check size={15} /> Built for business agreements
              </span>
              <span>
                <Check size={15} /> Protected document access
              </span>
            </div>
          </div>
          <div className="auth-aside-foot">
            <LockKeyhole size={15} /> Secure access for your workspace
          </div>
        </section>

        <section className="auth-panel-wrap">
          <div className="auth-panel">
            {children}
            <p className="auth-legal">
              By continuing, you agree to our <Link href="/terms">Terms</Link> and{" "}
              <Link href="/privacy">Privacy Policy</Link>.
            </p>
          </div>
        </section>
      </motion.div>

      <footer className="auth-footer">
        <span>© {new Date().getFullYear()} Standard eSignature</span>
        <span>Commercial electronic signatures for business</span>
      </footer>
    </main>
  );
}
