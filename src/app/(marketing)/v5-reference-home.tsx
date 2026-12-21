"use client";

import { useEffect } from "react";

export function V5ReferenceHome({ markup }: { markup: string }) {
  useEffect(() => {
    let cancelled = false;
    const urls = ["/v5-motion/app.js", "/v5-motion/scene.js", "/v5-motion/motion.js"];
    const scripts: HTMLScriptElement[] = [];
    const load = async () => {
      for (const src of urls) {
        if (cancelled) return;
        await new Promise<void>((resolve, reject) => {
          const script = document.createElement("script");
          script.src = src;
          script.async = false;
          script.onload = () => resolve();
          script.onerror = () => reject(new Error(`Unable to load ${src}`));
          scripts.push(script);
          document.body.appendChild(script);
        });
      }
    };
    void load().catch((error: unknown) => console.error("Motion preview initialization failed", error));
    return () => {
      cancelled = true;
      window.dispatchEvent(new Event("v5dispose"));
      scripts.forEach((script) => script.remove());
    };
  }, []);

  return <div className="v5-home" dangerouslySetInnerHTML={{ __html: markup }} />;
}
