# Motion Design Guide

## Principles

- Use motion to clarify state changes and focus, not to decorate every section.
- Keep entrances short and avoid layout shifts. Static content must remain understandable when animation is disabled.
- Honor `prefers-reduced-motion`; never trap scrolling or move keyboard focus as an animation side effect.
- Stop or reduce offscreen work and clean up observers, listeners and timelines.

## Homepage

- Hero document float: slow, low amplitude; signature stroke: measured draw-on loop; pointer response: subtle and restricted to the scene.
- CTA and navigation: brief color/elevation feedback with visible focus styles.
- Product demonstrations: progress only through explicit visitor interaction.
- Scroll storytelling is optional; do not make access to content depend on ScrollTrigger.

## Implementation notes

The initial R3F scene uses `useFrame`, low-power renderer preference and a DPR cap. Reduced-motion, mobile and WebGL fallback selection is in `src/app/(marketing)/hero-experience.tsx`. Any future GSAP/ScrollTrigger use must set up in an effect, use scoped selectors, honor reduced motion and revert/kill its timeline on cleanup.

## Review

Check reduced motion in the browser, keyboard navigation, a mid-range mobile viewport and an unsupported-WebGL environment. Record performance and visual evidence in `docs/VISUAL_QA.md`; do not infer Lighthouse results from compilation.
