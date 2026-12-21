"use client";

import { useEffect, useRef } from "react";

export function MotionChoreography() {
  const progressRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const bar = progressRef.current;

    let rafId = 0;
    const updateProgress = () => {
      rafId = 0;
      if (!bar) return;
      const doc = document.documentElement;
      const max = doc.scrollHeight - window.innerHeight;
      const ratio = max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0;
      bar.style.transform = `scaleX(${ratio})`;
    };
    const onScroll = () => {
      if (!rafId) rafId = window.requestAnimationFrame(updateProgress);
    };
    updateProgress();
    window.addEventListener("scroll", onScroll, { passive: true });

    if (reduced) {
      return () => {
        window.removeEventListener("scroll", onScroll);
        if (rafId) window.cancelAnimationFrame(rafId);
      };
    }

    let cancelled = false;
    let revert = () => {};

    void Promise.all([import("gsap"), import("gsap/ScrollTrigger")]).then(([{ gsap }, { ScrollTrigger }]) => {
      if (cancelled) return;
      gsap.registerPlugin(ScrollTrigger);
      const root = document.querySelector(".marketing-site");
      if (!root) return;

      const ctx = gsap.context(() => {
        const revealSingle = (selector: string, fromVars: gsap.TweenVars) => {
          root.querySelectorAll<HTMLElement>(selector).forEach((el) => {
            gsap.from(el, {
              ...fromVars,
              duration: 0.72,
              ease: "power3.out",
              // Keep server-rendered content visible until its scroll trigger actually runs.
              // `from()` otherwise applies opacity: 0 during setup, so a missed or delayed
              // ScrollTrigger refresh can leave whole sections hidden indefinitely.
              immediateRender: false,
              clearProps: "transform",
              scrollTrigger: { trigger: el, start: "top 86%", once: true },
            });
          });
        };

        const revealStagger = (containerSel: string, itemSel: string, fromVars: gsap.TweenVars) => {
          root.querySelectorAll<HTMLElement>(containerSel).forEach((container) => {
            const items = container.querySelectorAll<HTMLElement>(itemSel);
            if (!items.length) return;
            gsap.from(items, {
              ...fromVars,
              duration: 0.65,
              stagger: 0.08,
              ease: "power3.out",
              immediateRender: false,
              clearProps: "transform",
              scrollTrigger: { trigger: container, start: "top 84%", once: true },
            });
          });
        };

        revealSingle(".section-heading-row, .template-story-head, .workflow-premium-heading, .editorial-copy, .mobile-signing-copy, .ecosystem-copy, .trust-premium-copy, .pricing-premium-inner > div:first-child, .faq-premium-grid > div:first-child", {
          y: 22,
          opacity: 0,
        });

        revealSingle(".editorial-visual, .phone-visual, .trust-visual, .developer-window, .pricing-preview-card, .ecosystem-map", {
          y: 28,
          scale: 0.965,
          opacity: 0,
        });

        revealStagger(".template-flow", "article", { y: 20, scale: 0.97, opacity: 0 });
        revealStagger(".platform-grid", ".platform-card", { y: 22, scale: 0.97, opacity: 0 });
        revealStagger(".workflow-path", "article", { y: 20, opacity: 0 });
        revealStagger(".industry-card-grid", ".industry-card", { y: 18, scale: 0.97, opacity: 0 });
        revealStagger(".faq-list", "details", { y: 14, opacity: 0 });
      }, root);

      revert = () => ctx.revert();
    }).catch(() => {});

    // Interactive 3D perspective tilt + specular spotlight on fine pointers
    const finePointer = window.matchMedia("(pointer: fine)").matches;
    const cleanups: Array<() => void> = [];
    if (finePointer) {
      const tiltSelectors = ".platform-card, .industry-card, .editorial-visual, .phone-frame, .trust-paper, .pricing-preview-card, .developer-window";
      document.querySelectorAll<HTMLElement>(tiltSelectors).forEach((card) => {
        const isLarge = card.matches(".editorial-visual, .phone-frame, .trust-paper, .pricing-preview-card, .developer-window");
        const maxTilt = isLarge ? 5.5 : 4;
        const onMove = (e: PointerEvent) => {
          const rect = card.getBoundingClientRect();
          if (!rect.width || !rect.height) return;
          const px = (e.clientX - rect.left) / rect.width;
          const py = (e.clientY - rect.top) / rect.height;
          const rx = (0.5 - py) * maxTilt * 2;
          const ry = (px - 0.5) * maxTilt * 2;
          card.style.setProperty("--mx", `${(px * 100).toFixed(1)}%`);
          card.style.setProperty("--my", `${(py * 100).toFixed(1)}%`);
          card.style.transform = `perspective(1000px) rotateX(${rx.toFixed(2)}deg) rotateY(${ry.toFixed(2)}deg) translateY(-3px)`;
        };
        const onLeave = () => {
          card.style.transform = "";
        };
        card.addEventListener("pointermove", onMove);
        card.addEventListener("pointerleave", onLeave);
        cleanups.push(() => {
          card.removeEventListener("pointermove", onMove);
          card.removeEventListener("pointerleave", onLeave);
          card.style.transform = "";
        });
      });
    }

    return () => {
      cancelled = true;
      revert();
      cleanups.forEach((fn) => fn());
      window.removeEventListener("scroll", onScroll);
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, []);

  return <div className="scroll-progress-track" aria-hidden="true"><div className="scroll-progress-bar" ref={progressRef} /></div>;
}
