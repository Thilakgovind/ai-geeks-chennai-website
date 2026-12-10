"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { useMotion } from "@/components/motion/MotionProvider";

/** Drift only the photo layer; the text and map controls stay steady. */
export function CursorDrift({ children }: { children: ReactNode }) {
  const { staticBaseline } = useMotion();
  const layer = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = layer.current;
    const stage = el?.closest<HTMLElement>("[data-cursor-stage]");
    if (!el || !stage || staticBaseline || !matchMedia("(hover: hover) and (pointer: fine)").matches) return;
    function reset() {
      el!.style.setProperty("--drift-x", "0px");
      el!.style.setProperty("--drift-y", "0px");
    }
    function drift(event: PointerEvent) {
      if (event.pointerType === "touch") return;
      const bounds = stage!.getBoundingClientRect();
      const x = Math.max(-0.5, Math.min(0.5, (event.clientX - bounds.left) / Math.max(bounds.width, 1) - 0.5));
      const y = Math.max(-0.5, Math.min(0.5, (event.clientY - bounds.top) / Math.max(bounds.height, 1) - 0.5));
      el!.style.setProperty("--drift-x", `${(x * -36).toFixed(2)}px`);
      el!.style.setProperty("--drift-y", `${(y * -24).toFixed(2)}px`);
    }
    stage.addEventListener("pointermove", drift, { passive: true });
    stage.addEventListener("pointerleave", reset);
    return () => {
      stage.removeEventListener("pointermove", drift);
      stage.removeEventListener("pointerleave", reset);
      reset();
    };
  }, [staticBaseline]);
  return <div ref={layer} data-cursor-photo className="pointer-events-none absolute -inset-6 motion-safe:transition-transform motion-safe:duration-300 motion-safe:ease-out" style={{ transform: "translate3d(var(--drift-x, 0px), var(--drift-y, 0px), 0)" }}>{children}</div>;
}
