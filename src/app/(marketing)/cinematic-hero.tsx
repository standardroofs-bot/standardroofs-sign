"use client";

import { useRef } from "react";
import Link from "next/link";
import {
  motion,
  useMotionValue,
  useReducedMotion,
  useSpring,
  useTransform,
} from "framer-motion";
import { ArrowDown, Check, FileCheck2, Play } from "lucide-react";

const EASE_OUT: [number, number, number, number] = [0.22, 1, 0.36, 1];

export function CinematicHero() {
  const reduce = useReducedMotion();
  const stageRef = useRef<HTMLDivElement>(null);

  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);

  const springConfig = { stiffness: 120, damping: 20, mass: 0.7 };
  const smoothX = useSpring(mouseX, springConfig);
  const smoothY = useSpring(mouseY, springConfig);

  const rotateX = useTransform(smoothY, [-0.5, 0.5], [10, -10]);
  const rotateY = useTransform(smoothX, [-0.5, 0.5], [-12, 12]);
  const leftX = useTransform(smoothX, [-0.5, 0.5], [22, -22]);
  const leftY = useTransform(smoothY, [-0.5, 0.5], [16, -16]);
  const rightX = useTransform(smoothX, [-0.5, 0.5], [-22, 22]);
  const rightY = useTransform(smoothY, [-0.5, 0.5], [-16, 16]);

  function handleMouseMove(e: React.MouseEvent<HTMLDivElement>) {
    if (reduce || !stageRef.current) return;
    const rect = stageRef.current.getBoundingClientRect();
    mouseX.set((e.clientX - rect.left) / rect.width - 0.5);
    mouseY.set((e.clientY - rect.top) / rect.height - 0.5);
  }

  function handleMouseLeave() {
    mouseX.set(0);
    mouseY.set(0);
  }

  return (
    <section className="v4-exact-hero" aria-labelledby="v4-hero-title">
      <div className="v4-exact-bg-glow" aria-hidden="true" />

      <div className="v4-container v4-exact-inner">
        <motion.div
          className="v4-exact-header"
          initial={reduce ? false : { opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, ease: EASE_OUT }}
        >
          <p className="v4-exact-eyebrow">
            <span className="v4-eyebrow-dot" />
            DIGITAL AGREEMENTS, MADE SIMPLE
          </p>

          <h1 id="v4-hero-title" className="v4-exact-title">
            <span>Make it official.</span>
            <span className="is-blue">Make it effortless.</span>
          </h1>

          <p className="v4-exact-sub">
            Prepare, send, sign and manage documents from any browser.
            <br />
            The whole agreement, beautifully connected.
          </p>

          <div className="v4-exact-ctas">
            <Link className="v4-pill-primary v4-btn-shimmer" href="/signup">
              Start free
            </Link>
            <Link className="v4-pill-outline" href="#draft-to-done">
              Experience the product <Play size={11} fill="currentColor" />
            </Link>
          </div>
        </motion.div>

        {/* Centered Interactive 3D Stage — Uncropped */}
        <div
          ref={stageRef}
          onMouseMove={handleMouseMove}
          onMouseLeave={handleMouseLeave}
          className="v4-exact-stage"
          aria-label="Interactive 3D agreement document signed with a royal blue fountain pen and ribbon"
        >
          {/* Left Floating Mini 3D Glass Document Icon + Label */}
          <motion.div
            className="v4-exact-side v4-exact-left"
            style={reduce ? undefined : { x: leftX, y: leftY }}
            initial={reduce ? false : { opacity: 0, x: -24 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.65, delay: 0.2, ease: EASE_OUT }}
          >
            <motion.div
              className="v4-exact-doc-orb"
              animate={reduce ? undefined : { y: [0, -10, 0], rotate: [-8, -4, -8] }}
              transition={{ duration: 5.5, repeat: Infinity, ease: "easeInOut" }}
            >
              <FileCheck2 size={22} />
            </motion.div>
            <span className="v4-exact-left-caption">
              <i /> Every agreement in motion.
            </span>
          </motion.div>

          {/* Center 3D Visual — Full, Uncropped with 3D Tilt + Breathing Float */}
          <motion.div
            className="v4-exact-center-3d"
            style={
              reduce
                ? undefined
                : {
                    rotateX,
                    rotateY,
                    transformStyle: "preserve-3d",
                  }
            }
            initial={reduce ? false : { opacity: 0, scale: 0.94, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            transition={{ duration: 0.75, delay: 0.1, ease: EASE_OUT }}
          >
            <motion.div
              className="v4-exact-img-float"
              animate={
                reduce
                  ? undefined
                  : {
                      y: [0, -9, 0],
                      rotateZ: [0, 0.6, 0, -0.6, 0],
                    }
              }
              transition={{ duration: 6.5, repeat: Infinity, ease: "easeInOut" }}
            >
              <div className="v4-exact-orb-halo" aria-hidden="true" />
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/images/hero-3d.jpg"
                alt="Translucent 3D agreement document signed with a royal blue fountain pen and satin ribbon"
                className="v4-exact-hero-img"
              />
            </motion.div>
          </motion.div>

          {/* Right Floating 3D Checkmark Orb + "10 free documents" */}
          <motion.div
            className="v4-exact-side v4-exact-right"
            style={reduce ? undefined : { x: rightX, y: rightY }}
            initial={reduce ? false : { opacity: 0, x: 24 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.65, delay: 0.25, ease: EASE_OUT }}
          >
            <motion.div
              className="v4-exact-check-orb"
              animate={reduce ? undefined : { y: [0, -10, 0], scale: [1, 1.05, 1] }}
              transition={{ duration: 5, repeat: Infinity, ease: "easeInOut", delay: 0.4 }}
            >
              <Check size={24} strokeWidth={3} />
            </motion.div>
            <div className="v4-exact-right-caption">
              <strong>10 free documents</strong>
              <span>No card needed</span>
            </div>
          </motion.div>
        </div>
      </div>

      {/* Exact Slim Bottom Flow Bar */}
      <div className="v4-exact-flowbar">
        <div className="v4-container v4-exact-flowbar-inner">
          <div className="v4-exact-fb-left">
            <span>From first draft</span>
            <b>to final record.</b>
          </div>

          <div className="v4-exact-fb-steps" aria-label="Agreement flow">
            <span>Prepare</span>
            <i />
            <span>Send</span>
            <i />
            <span>Sign</span>
            <i />
            <span>Verify</span>
          </div>

          <Link className="v4-exact-fb-link" href="/how-it-works">
            Explore the signing experience <ArrowDown size={12} />
          </Link>
        </div>
      </div>
    </section>
  );
}
