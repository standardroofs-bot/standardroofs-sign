# 3D Asset Guide

## Hero agreement scene

`src/app/(marketing)/hero-scene.tsx` builds the homepage agreement from original procedural Three.js geometry: a softly rounded page, a restrained blue pen, typeset document lines and a Catmull–Rom signature stroke. React Three Fiber renders the scene; Drei supplies floating motion and rounded paper geometry. The scene uses no remotely hosted model or texture.

`hero-experience.tsx` keeps the experience progressive: server-rendered copy and actions remain HTML, and CSS paper is used on small screens, in reduced-motion mode and when WebGL is unavailable. Keep the CSS poster visually complete if WebGL initialization fails. In scene changes, retain clear contrast, low-amplitude movement, capped DPR and lazy loading.

## Asset language

- Materials: matte white paper, soft sky-blue fields, deep-blue ink and restrained metallic pen details.
- Lighting: broad ambient fill plus one soft key light; avoid neon edges and hard shadow contrast.
- Camera: calm perspective with enough document face-on area to read as a contract, not a floating object.
- Geometry: prefer simple rounded surfaces and original curves; do not pull unlicensed commercial models into the app.
- Performance: avoid large textures, large shadow maps and unbounded frame rates. Disable animation when hidden or reduced motion is preferred.

## Future scenes

The same material vocabulary can extend to a document shelf, a workflow sequence, a mobile signing device, a security/integrity visualization and an integration map. Each scene should teach one product action and have a static SVG/CSS equivalent. Do not advertise unreleased workflow automation, connectors or developer features in those illustrations.
