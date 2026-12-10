"use client";

import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { useClientValue } from "@/lib/useClientValue";
import { useLiteModeToggle } from "@/lib/useLiteModeToggle";
import { shouldSuggestLiteMode, litePromptOverride } from "@/lib/motion-prefs";
import { RollingText } from "@/components/motion/RollingText";
import { siteConfig, uiCopy } from "@/site.config";
import { hasHardwareGpu } from "@/lib/gpu";

import { NETWORK_NODES, NETWORK_EDGES } from "./neuralGeometry";

const NETWORK_COLORS = ["#2f53a3","#91aad5","#931732"] as const;



/* ------------------------------------------------------------------ *
 * Geometry + timeline, lifted verbatim from loader.html.
 *
 * Start: a row of four circles (diameter 157) on a white field. They bounce
 * in a staggered wave — that wave is the loader loop, driven as compositor
 * transforms on HTML discs (not SVG attributes). Once loading finishes,
 * the wave plays out its current cycle, then the circles spiral inward, orbit,
 * and stretch into the AI Geeks `> <` mark, at which point the enter CTA fades in.
 * ------------------------------------------------------------------ */

/** Set when the lite-mode prompt is dismissed (here or in the pre-hydration
 *  boot preloader in app/layout.tsx), so it doesn't re-nag within the session. */
const PROMPT_DISMISSED_KEY = "devfest-lite-prompt-dismissed";

const TAU = Math.PI * 2;
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const clamp = (x: number, a: number, b: number) => (x < a ? a : x > b ? b : x);
/** smootherstep — flat velocity at both ends, so nothing snaps. */
const smoother = (t: number) => t * t * t * (t * (t * 6 - 15) + 10);

const SY = 516.5;
const START_D = 157;
const END_W = 302.5;
const END_H = 130.6;
const C = { x: 863.55, y: 517.4 }; // centre of the final mark

type DotSpec = {
  key: string;
  colorVar: string;
  sx: number; // start-row x
  ex: number; // final-mark x
  ey: number; // final-mark y
  rot: number; // final tilt (deg)
  slot: number; // extra orbit angle (deg) placing dots on a square grid mid-flight
  stagger: number; // entrance / bounce order, left → right
};

// Paint order = z-order (bottom → top): red behind blue, green above yellow.
const SPEC: DotSpec[] = [
  { key: "red", colorVar: "#b90122", sx: 714.5, ex: 695.0, ey: 467.3, rot: -35.7, slot: 28.45, stagger: 1 },
  { key: "blue", colorVar: "#2f53a3", sx: 415.5, ex: 695.0, ey: 567.5, rot: 35.7, slot: -28.45, stagger: 0 },
  { key: "yellow", colorVar: "#91aad5", sx: 1013.5, ex: 1032.1, ey: 567.5, rot: -35.7, slot: -61.55, stagger: 2 },
  { key: "green", colorVar: "#931732", sx: 1312.5, ex: 1032.1, ey: 467.3, rot: 35.7, slot: 61.55, stagger: 3 },
];

// Precomputed polar placement of each dot on the orbit ring around C.
const GEO = SPEC.map((s) => {
  const dx = s.ex - C.x;
  const dy = s.ey - C.y;
  return { baseA: Math.atan2(dy, dx), R: Math.hypot(dx, dy), slotDelta: (s.slot * Math.PI) / 180 };
});

// Morph window (loader.html T0 → END). Driven linearly; the smoother inside
// shapes the actual velocity.
const MORPH_DUR = 2.6;
const TURNS = 2;

// Staggered bounce wave, in wave-time units.
const B_AMP = 32;
const B_START = 0.5;
const B_DUR = 0.78;
const B_STAG = 0.12;
const WAVE_END = 1.64; // point at which every dot is back at rest
const bump = (u: number) => (u <= 0 || u >= 1 ? 0 : (1 - Math.cos(TAU * u)) / 2);
const bounceY = (i: number, t: number) =>
  -B_AMP * bump((t - (B_START + SPEC[i].stagger * B_STAG)) / B_DUR);

// The final mark rectangles (in the SVG's viewBox space), used to punch the
// mark's shape out of the white field on enter — turning the logo into a
// transparent window onto whatever is behind it.
const MARK_RECTS = SPEC.map((s) => ({
  cx: s.ex,
  cy: s.ey,
  w: END_W,
  h: END_H,
  rot: s.rot,
  rx: Math.min(END_W, END_H) / 2,
}));

/**
 * A CSS mask (`url(...)`) that is opaque white everywhere except the mark's
 * shapes, which are cut to transparent — so applying it to the white field
 * leaves mark-shaped holes aligned exactly over the on-screen logo (`rect` is
 * the live bounding box of the mark <svg>; viewBox is "0 250 1728 535").
 */
function buildHoleMask(rect: DOMRect, vw: number, vh: number): string {
  const k = rect.width / 1728;
  const holes = MARK_RECTS.map((r) => {
    const cx = rect.left + (r.cx / 1728) * rect.width;
    const cy = rect.top + ((r.cy - 250) / 535) * rect.height;
    const w = r.w * k;
    const h = r.h * k;
    return `<rect x="${(cx - w / 2).toFixed(1)}" y="${(cy - h / 2).toFixed(1)}" width="${w.toFixed(1)}" height="${h.toFixed(1)}" rx="${(r.rx * k).toFixed(1)}" fill="black" transform="rotate(${r.rot} ${cx.toFixed(1)} ${cy.toFixed(1)})"/>`;
  }).join("");
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${vw}" height="${vh}"><defs><mask id="h"><rect width="${vw}" height="${vh}" fill="white"/>${holes}</mask></defs><rect width="${vw}" height="${vh}" fill="white" mask="url(#h)"/></svg>`;
  return `url("data:image/svg+xml,${encodeURIComponent(svg)}")`;
}

type LoaderProps = {
  /** True once everything is ready. The bounce finishes its current loop, then hands off. */
  loadingComplete: boolean;
  /**
   * First visit of the session: play the full dots→brackets morph and the enter
   * CTA. On a refresh (already seen this session) this is false — the bounce
   * just fades out to reveal the page, no morph and no CTA.
   */
  playIntro: boolean;
  /**
   * The asset load has passed the slow threshold (see SLOW_AFTER in
   * useAssetsLoaded). Surfaces the lite-mode prompt while the visitor waits —
   * this is the measured signal; `shouldSuggestLiteMode()` is the instant one.
   */
  slowLoad: boolean;
  /** Fired when the visitor clicks the CTA — mount the flythrough behind the mask holes. */
  onEnter: () => void;
  /** Fired once the white field has fully cleared — the flythrough can start flying now. */
  onReveal: () => void;
  /** Fired on the refresh path once the bounce has faded out — release the page. */
  onDismiss: () => void;
};

/**
 * The full-screen intro. A white field (per the brand mark's own artwork),
 * portalled to <body> so it sits above the hallway and outside the hero's
 * stacking context.
 *
 * Exposed to assistive tech as a dialog rather than hidden: it holds the enter
 * CTA (which is also focused once it appears), and it locks body scroll while
 * it is up. Marking the container aria-hidden while focusing a button inside it
 * is the `aria-hidden-focus` violation — the AT is told the subtree does not
 * exist, then focus lands in it, leaving a screen-reader user with no announced
 * way forward.
 *
 * It carries no aria-modal: modality would hide sibling content from assistive
 * tech while this overlay is up.
 */
export function Loader({ loadingComplete, playIntro, slowLoad, onEnter, onReveal, onDismiss }: LoaderProps) {
  const mounted = useClientValue(() => true, false);
  const rootRef = useRef<HTMLDivElement>(null);
  const flightRef = useRef<HTMLDivElement>(null);
  const bounceRef = useRef<HTMLDivElement>(null);
  const svgRef = useRef<SVGSVGElement>(null);
  const markMotionRef = useRef<HTMLDivElement>(null);
  const ctaRef = useRef<HTMLButtonElement>(null);
  const liteLinkRef = useRef<HTMLButtonElement>(null);
  const promptRef = useRef<HTMLDivElement>(null);
  const [ctaReady, setCtaReady] = useState(false);
  const [entered, setEntered] = useState(false);
  const [promptDismissed, setPromptDismissed] = useState(false);
  const { setLite } = useLiteModeToggle();

  // The pre-hydration boot preloader (app/layout.tsx) shows the same prompt, and
  // if it was dismissed there this one must stay down too — otherwise the same
  // question comes straight back the moment React takes over.
  const bootPromptDismissed = useClientValue(() => {
    try {
      return sessionStorage.getItem(PROMPT_DISMISSED_KEY) === "1";
    } catch {
      return false;
    }
  }, false);

  function dismissPrompt() {
    setPromptDismissed(true);
    try {
      sessionStorage.setItem(PROMPT_DISMISSED_KEY, "1");
    } catch {
      /* private mode / storage disabled — the in-memory state still holds */
    }
  }

  // A one-tap way out *before* sitting through the whole intro, when the load
  // is going to be a slog. Two signals: `slowLoad` — measured, the load has
  // actually been dragging (the reliable one) — and `shouldSuggestLiteMode()` —
  // instant, from `navigator.connection` / device specs / the ?lite-prompt
  // override. Only while the dots are still loading (first visit only); replaced
  // by the Enter CTA the moment the mark settles, never on the refresh fade.
  const suggestLite = useClientValue(shouldSuggestLiteMode, false);
  // ?lite-prompt=1/0 (dev) wins outright; otherwise either signal shows it.
  const promptOverride = useClientValue(litePromptOverride, null);
  const showLitePrompt =
    playIntro &&
    !ctaReady &&
    !promptDismissed &&
    !bootPromptDismissed &&
    (promptOverride ?? (slowLoad || suggestLite));

  // Read the latest loading state from inside the (once-only) GSAP setup
  // without listing it as a dep — flipping it must not tear down the timeline.
  const loadingRef = useRef(loadingComplete);
  useEffect(() => {
    loadingRef.current = loadingComplete;
  }, [loadingComplete]);

  // Likewise for the hand-off branch and the refresh dismiss callback, so the
  // once-only bounce loop always reads the current values.
  const playIntroRef = useRef(playIntro);
  const onDismissRef = useRef(onDismiss);
  useEffect(() => {
    playIntroRef.current = playIntro;
    onDismissRef.current = onDismiss;
  }, [playIntro, onDismiss]);

  useGSAP(
    () => {
      const svg = svgRef.current;
      const bounceLayer = bounceRef.current;
      if (!svg || !bounceLayer) return;
      const links = Array.from(svg.querySelectorAll<SVGLineElement>("[data-intro-edge]"));
      const nodes = Array.from(svg.querySelectorAll<SVGEllipseElement>("[data-intro-node]"));
      const balls = Array.from(bounceLayer.querySelectorAll<HTMLElement>("[data-bounce-dot]"));
      if (!links.length || !nodes.length || balls.length !== SPEC.length) return;

      // Compositor-only bounce: yPercent on HTML discs, never SVG attributes.
      // Amplitude matches the old SVG bump (B_AMP / START_D ≈ 20% of the disc).
      // force3D (translate3d) only when a hardware GPU is compositing — on
      // software GL the extra layers cost more than they save.
      const useGPU = hasHardwareGpu();
      gsap.set(balls, { force3D: useGPU, yPercent: 0 });

      /** The bounce, at wave-time t. Only the inner disc's translateY changes.
       *  Optimized with direct styles & toFixed(3) for hardware-accelerated subpixel smoothness. */
      function renderBounce(t: number) {
        for (let i = 0; i < SPEC.length; i += 1) {
          const yPct = (bounceY(i, t) / START_D) * 100;
          balls[i].style.transform = useGPU 
            ? `translate3d(0, ${yPct.toFixed(3)}%, 0)`
            : `translateY(${yPct.toFixed(3)}%)`;
        }
      }

      function showMarkSvg() {
        if (!bounceLayer) return;
        bounceLayer.style.visibility = "hidden";
        gsap.set(balls, { yPercent: 0, force3D: false });
        gsap.set(svg, { autoAlpha: 1 });
      }

      gsap.set(svg, { autoAlpha: 0 });
      gsap.set(links, { opacity: 0, strokeDasharray: 1, strokeDashoffset: 1 });
      gsap.set(nodes, { opacity: 0, scale: 0.45, transformOrigin: "50% 50%" });
      // One shared orbit drives both the nodes and the links, so the lines follow their endpoints.
      const assembly = { progress: 0 };
      function renderAssembly(p: number) {
        const settle = 1 - Math.pow(1 - p, 3);
        const orbit = (1 - p) * Math.PI * 1.12;
        const positions = NETWORK_NODES.map(([x, y], index) => {
          const angle = index * 2.39996 + orbit;
          const startX = 320 + 264 * Math.cos(angle);
          const startY = 150 + 122 * Math.sin(angle);
          return [lerp(startX, x, settle), lerp(startY, y, settle)] as const;
        });
        positions.forEach(([x, y], i) => {
          nodes[i].setAttribute("cx", x.toFixed(1));
          nodes[i].setAttribute("cy", y.toFixed(1));
        });
        NETWORK_EDGES.forEach(([a, b], i) => {
          links[i].setAttribute("x1", positions[a][0].toFixed(1));
          links[i].setAttribute("y1", positions[a][1].toFixed(1));
          links[i].setAttribute("x2", positions[b][0].toFixed(1));
          links[i].setAttribute("y2", positions[b][1].toFixed(1));
        });
      }
      function startMorph() {
        renderAssembly(0);
        showMarkSvg();
        gsap.timeline({ onComplete: () => setCtaReady(true) })
          .to(assembly, {progress: 1, duration: 1.65, ease: "power1.inOut", onUpdate: () => renderAssembly(assembly.progress)}, 0)
          .to(nodes, {opacity: 1, scale: 1, stagger: 0.062, duration: 0.48, ease: "back.out(1.8)"}, 0.06)
          .to(links, {opacity: 1, strokeDashoffset: 0, stagger: 0.026, duration: 0.58, ease: "power2.out"}, 0.74);
      }

      // Refresh path: no morph, no CTA — the dots have done their job as the
      // preloader, so the whole white field simply fades out to reveal the page.
      function dismiss() {
        const root = rootRef.current;
        if (!root) {
          onDismissRef.current();
          return;
        }
        gsap.to(root, {
          autoAlpha: 0,
          duration: 0.7,
          ease: "power2.out",
          onComplete: () => onDismissRef.current(),
        });
      }

      // The bounce loop. onRepeat fires at each cycle boundary, where every dot
      // is at rest — the only clean moment to hand off. So the wave always plays
      // out its current cycle before it either morphs (first visit) or fades.
      const wave = { t: B_START };
      const bounce = gsap.to(wave, {
        t: WAVE_END,
        duration: 0.95,
        ease: "none",
        repeat: -1,
        repeatDelay: 0.3,
        onUpdate: () => renderBounce(wave.t),
        onRepeat: () => {
          if (!loadingRef.current) return;
          bounce.kill();
          if (playIntroRef.current) startMorph();
          else dismiss();
        },
      });
    },
    { scope: rootRef },
  );

  // Reveal the CTA (and the lite-mode link beside it) once the mark has
  // settled — same fade, same moment, so the secondary link never appears
  // before the primary action does.
  useGSAP(
    () => {
      if (!ctaReady || !ctaRef.current) return;
      const targets = [ctaRef.current, liteLinkRef.current].filter((el): el is HTMLButtonElement => el !== null);
      gsap.fromTo(
        targets,
        { autoAlpha: 0, y: 10 },
        { autoAlpha: 1, y: 0, duration: 0.6, ease: "power2.out" },
      );
      ctaRef.current.focus({ preventScroll: true });
    },
    { scope: rootRef, dependencies: [ctaReady] },
  );

  // Ease the lite prompt in when it appears. It has no fade-out — when
  // `showLitePrompt` flips false the node unmounts and the Enter CTA fading in
  // over the same spot covers the swap.
  useGSAP(
    () => {
      if (!showLitePrompt || !promptRef.current) return;
      gsap.fromTo(
        promptRef.current,
        { autoAlpha: 0, y: 8 },
        { autoAlpha: 1, y: 0, duration: 0.5, ease: "power2.out" },
      );
    },
    { scope: rootRef, dependencies: [showLitePrompt] },
  );

  /*
   * Skips the intro entirely rather than playing `handleEnter`'s zoom/portal
   * reveal — the whole point of choosing lite here is to not sit through the
   * full-mode entrance. `onDismiss()` (== HeroSection's `releaseIntro`) is
   * reused for its cleanup, not its "refresh, no morph" meaning: it undoes
   * exactly the two things the layout-effect lock in HeroSection sets and
   * never cleans up on its own (`document.body.style.overflow`, `#main`'s
   * `aria-busy`) — without it the page would stay scroll-locked underneath
   * the fresh static-baseline mount `setLite(true)` triggers.
   */
  function handleSwitchToLite() {
    onDismiss();
    setLite(true);
  }

  useGSAP(() => {
    if (!ctaReady || entered) return;
    const root = rootRef.current;
    const foreground = svgRef.current;
    const background = root?.querySelector<SVGSVGElement>("[data-intro-web-backdrop]");
    const bridges = background?.querySelector<SVGPathElement>("[data-intro-web-bridges]");
    if (!foreground || !background || !bridges) return;
    const links = [
      [[205,225],[104,166]], [[198,148],[184,76]], [[303,150],[184,76]],
      [[665,146],[415,61]], [[788,156],[521,115]], [[895,290],[531,240]],
      [[623,633],[531,240]], [[378,642],[310,232]], [[221,679],[176,234]],
      [[157,417],[104,166]],
    ] as const;
    const foregroundNodes = foreground.querySelectorAll<SVGEllipseElement>("[data-intro-node]");
    const backgroundNodes = background.querySelectorAll<SVGEllipseElement>("[data-intro-mesh-node]");
    const outline = background.querySelector<SVGPathElement>("[data-intro-mesh-edges]");
    const coords = Array.from(backgroundNodes, node => [Number(node.getAttribute("cx")), Number(node.getAttribute("cy"))] as const);
    const edges = (outline?.getAttribute("d") ?? "").match(/[ML][\d.]+\s+[\d.]+/g) ?? [];
    const resting = edges.map(edge => edge.slice(1).split(/\s+/).map(Number));
    const pointer = { x: 500, y: 380, tx: 500, ty: 380, strength: 0, target: 0 };
    const camera = window.matchMedia("(prefers-reduced-motion: reduce)");
    const follow = (event: PointerEvent) => {
      if (camera.matches || (event.pointerType !== "mouse" && event.pointerType !== "pen")) return;
      const transform = background.getScreenCTM();
      if (!transform) return;
      const point = new DOMPoint(event.clientX, event.clientY).matrixTransform(transform.inverse());
      pointer.tx = point.x; pointer.ty = point.y;
      if (pointer.strength < .01) { pointer.x = point.x; pointer.y = point.y; }
      pointer.target = 1;
    };
    const rest = () => { pointer.target = 0; };
    const bend = (x: number, y: number) => {
      const dx = pointer.x - x, dy = pointer.y - y;
      const proximity = Math.max(0, 1 - Math.hypot(dx, dy) / 245);
      const force = proximity * proximity * pointer.strength * .72;
      return [x + dx * force, y + dy * force] as const;
    };
    root?.addEventListener("pointermove", follow, { passive: true });
    root?.addEventListener("pointerleave", rest);
    camera.addEventListener("change", rest);

    let wasActive = false;
    let lastSize = "";
    let last = "";
    const connect = () => {
      const front = foreground.getScreenCTM();
      const back = background.getScreenCTM();
      if (!front || !back) return;
      const scaleKey = [front.a, front.d, back.a, back.d].join("/");
      if (scaleKey !== lastSize) {
        const fitDots = (dots: NodeListOf<SVGEllipseElement>, matrix: DOMMatrix) => {
          const rx = (3.5 / Math.max(.01, Math.abs(matrix.a))).toFixed(3);
          const ry = (3.5 / Math.max(.01, Math.abs(matrix.d))).toFixed(3);
          dots.forEach((dot) => { dot.setAttribute("rx", rx); dot.setAttribute("ry", ry); });
        };
        fitDots(foregroundNodes, front);
        fitDots(backgroundNodes, back);
        lastSize = scaleKey;
      }
      pointer.x += (pointer.tx - pointer.x) * .18;
      pointer.y += (pointer.ty - pointer.y) * .18;
      pointer.strength += (pointer.target - pointer.strength) * .15;
      if (Math.abs(pointer.target - pointer.strength) < .002) pointer.strength = pointer.target;
      if (pointer.strength > 0 || wasActive) {
        backgroundNodes.forEach((node, index) => {
          const [x, y] = bend(...coords[index]);
          node.setAttribute("cx", x.toFixed(2)); node.setAttribute("cy", y.toFixed(2));
        });
        outline?.setAttribute("d", resting.map(([x, y], index) => {
          const [a, b] = bend(x, y);
          return (index % 2 === 0 ? "M" : "L") + a.toFixed(2) + " " + b.toFixed(2);
        }).join(" "));
        wasActive = pointer.strength > 0;
      }

      const inverse = back.inverse();
      const path = links.map(([[x, y], [u, v]]) => {
        const point = new DOMPoint(u, v).matrixTransform(front).matrixTransform(inverse);
        const [a, b] = bend(x, y);
        return "M" + a.toFixed(2) + " " + b.toFixed(2) + "L" + point.x.toFixed(1) + " " + point.y.toFixed(1);
      }).join(" ");
      if (path !== last) { bridges.setAttribute("d", path); last = path; }
    };
    connect();
    gsap.ticker.add(connect);
    return () => {
      gsap.ticker.remove(connect);
      root?.removeEventListener("pointermove", follow);
      root?.removeEventListener("pointerleave", rest);
      camera.removeEventListener("change", rest);
    };
  }, { scope: rootRef, dependencies: [ctaReady, entered], revertOnUpdate: true });

  const handleEnter = () => {
    if (!ctaReady || entered) return;
    const root = rootRef.current;
    const svg = svgRef.current;
    const flight = flightRef.current;
    if (!root || !svg) return;
    const source = svg.querySelector<SVGImageElement>("[data-intro-center-logo]");
    const start = source?.getBoundingClientRect();
    const target = document.querySelector<HTMLElement>('.site-nav a[href="/"] img')?.getBoundingClientRect();
    const quiet = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    setEntered(true);
    onEnter();

    if (quiet) {
      gsap.set(root, { autoAlpha: 0 });
      onReveal();
      return;
    }
    const controls = [ctaRef.current, liteLinkRef.current].filter(Boolean);
    const backdrop = root.querySelector("[data-intro-web-backdrop]");
    const logoHub = svg.querySelector(".aig-intro-logo-hub");
    const timeline = gsap.timeline({ onComplete: onReveal });
    timeline.to(controls, { autoAlpha: 0, y: 8, duration: .19 }, 0);
    if (flight && start && start.width > 0) {
      const endX = (target?.width ? target.left + target.width / 2 : 38) - (start.left + start.width / 2);
      const endY = (target?.height ? target.top + target.height / 2 : 34) - (start.top + start.height / 2);
      const endScale = (target?.width || 36) / start.width;
      gsap.set(flight, { autoAlpha: 1, left: start.left, top: start.top, width: start.width, height: start.height });
      if (logoHub) timeline.set(logoHub, { autoAlpha: 0 }, 0);
      // Roll once around an inset viewport ellipse, then dock in the real header.
      const spin = { turns: 0 };
      const originX = start.left + start.width / 2;
      const originY = start.top + start.height / 2;
      const midX = window.innerWidth / 2;
      const midY = window.innerHeight / 2;
      const radiusX = Math.max(30, midX - Math.max(start.width, 42));
      const radiusY = Math.max(30, midY - Math.max(start.height, 42));
      const orbitStartY = midY + radiusY - originY;
      timeline
        .to(flight, { x: midX - originX, y: orbitStartY, scale: .71, duration: .25, ease: "power2.in" }, 0)
        .to(spin, {
          turns: 1, duration: 1.05, ease: "sine.inOut",
          onUpdate: () => {
            const angle = Math.PI / 2 - spin.turns * 2 * Math.PI;
            gsap.set(flight, {
              x: midX + Math.cos(angle) * radiusX - originX,
              y: midY + Math.sin(angle) * radiusY - originY,
              rotation: spin.turns * 360,
            });
          },
        }, .25)
        .to(flight, { x: endX, y: endY, scale: endScale, rotation: 360, borderRadius: "8px", duration: .38, ease: "back.out(1.2)" }, 1.3);
    }
    timeline.to(svg, { scale: 1.1, autoAlpha: 0, duration: .43, ease: "power2.out" }, .15);
    if (backdrop) timeline.to(backdrop, { scale: 1.1, autoAlpha: 0, duration: .65, ease: "power2.out" }, .1);
    timeline.to(root, { autoAlpha: 0, duration: .48, ease: "power1.out" }, .91);
  };

  if (!mounted) return null;

  return createPortal(
    <>
    <div ref={flightRef} data-intro-logo-flight aria-hidden="true" className="pointer-events-none fixed z-[1010] invisible rounded-full bg-white bg-cover bg-center" style={{ backgroundImage: "url(/community-assets/ai-geeks-community.png)" }} />
    <div
      ref={rootRef}
      role="dialog"
      aria-label={`${siteConfig.name}${uiCopy.loader.introAriaSuffix}`}
      className="fixed inset-0 z-[1000] flex flex-col items-center justify-center gap-2 bg-white"
      style={{ contain: "paint" }}
      onPointerMove={(event) => {
        const mark = markMotionRef.current;
        if (!mark || !ctaReady || entered || event.pointerType !== "mouse" || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
        const x = (event.clientX / window.innerWidth - 0.5) * 32;
        const y = (event.clientY / window.innerHeight - 0.5) * 22;
        mark.style.setProperty("--intro-x", x.toFixed(2) + "px");
        mark.style.setProperty("--intro-y", y.toFixed(2) + "px");
      }}
      onPointerLeave={() => { markMotionRef.current?.style.removeProperty("--intro-x"); markMotionRef.current?.style.removeProperty("--intro-y"); }}
    >
      {ctaReady && (
        <svg data-intro-web-backdrop aria-hidden="true" viewBox="0 0 1000 760" preserveAspectRatio="none" className="pointer-events-none absolute inset-0 h-full w-full">
          <defs><linearGradient id="intro-full-mesh-gradient" x1="0%" y1="15%" x2="100%" y2="85%"><stop stopColor="#2f53a3" /><stop offset=".55" stopColor="#91aad5" /><stop offset="1" stopColor="#931732" /></linearGradient></defs>
          <path data-intro-mesh-edges d="M0 170L49 87 M0 170L24 288 M0 170L112 230 M49 87L115 44 M49 87L179 93 M115 44L179 93 M115 44L198 148 M179 93L198 148 M179 93L257 48 M257 48L353 87 M257 48L303 150 M353 87L303 150 M353 87L443 35 M443 35L543 70 M543 70L636 36 M543 70L665 146 M636 36L727 79 M636 36L665 146 M727 79L665 146 M727 79L788 156 M727 79L817 35 M817 35L912 70 M817 35L788 156 M912 70L972 31 M912 70L1000 154 M972 31L1000 154 M972 31L817 35 M1000 154L980 228 M24 288L82 350 M24 288L112 230 M112 230L205 225 M112 230L198 148 M82 350L157 417 M82 350L112 230 M157 417L62 544 M157 417L0 464 M0 464L62 544 M0 464L82 350 M62 544L114 591 M62 544L22 680 M114 591L22 680 M114 591L221 679 M22 680L122 733 M122 733L221 679 M122 733L114 591 M221 679L308 746 M308 746L410 707 M308 746L378 642 M410 707L378 642 M410 707L509 752 M509 752L606 700 M509 752L623 633 M606 700L623 633 M606 700L710 748 M710 748L814 693 M710 748L623 633 M814 693L907 744 M814 693L922 588 M907 744L1000 664 M907 744L922 588 M1000 664L922 588 M1000 664L975 508 M922 588L975 508 M922 588L899 441 M975 508L899 441 M975 508L961 357 M899 441L961 357 M961 357L895 290 M961 357L980 228 M895 290L844 215 M895 290L980 228 M844 215L788 156 M844 215L980 228 M788 156L665 146 M198 148L303 150 M198 148L257 48 M378 642L221 679 M88 206L112 230 M88 206L24 288 M88 206L49 87 M233 286L205 225 M233 286L157 417 M299 212L205 225 M299 212L303 150 M399 174L303 150 M399 174L353 87 M495 210L399 174 M495 210L543 70 M586 176L495 210 M586 176L665 146 M586 176L636 36 M731 232L665 146 M731 232L788 156 M731 232L844 215 M795 310L731 232 M795 310L895 290 M835 487L899 441 M835 487L922 588 M764 584L835 487 M764 584L814 693 M764 584L710 748 M681 563L764 584 M681 563L623 633 M526 675L623 633 M526 675L509 752 M526 675L410 707 M343 562L378 642 M343 562L221 679 M239 516L343 562 M239 516L157 417 M239 516L114 591 M141 493L239 516 M141 493L157 417 M141 493L62 544" fill="none" stroke="url(#intro-full-mesh-gradient)" strokeOpacity=".53" strokeWidth="1.25" vectorEffect="non-scaling-stroke" />
          <path data-intro-web-bridges fill="none" stroke="url(#intro-full-mesh-gradient)" strokeOpacity=".53" strokeWidth="1.25" vectorEffect="non-scaling-stroke" />
          <g opacity=".64">
          <ellipse data-intro-mesh-node cx="0" cy="170" rx="3.5" ry="3.5" fill="#a01635" />
          <ellipse data-intro-mesh-node cx="49" cy="87" rx="3.5" ry="3.5" fill="#2f53a3" />
          <ellipse data-intro-mesh-node cx="115" cy="44" rx="3.5" ry="3.5" fill="#2f53a3" />
          <ellipse data-intro-mesh-node cx="179" cy="93" rx="3.5" ry="3.5" fill="#2f53a3" />
          <ellipse data-intro-mesh-node cx="257" cy="48" rx="3.5" ry="3.5" fill="#2f53a3" />
          <ellipse data-intro-mesh-node cx="353" cy="87" rx="3.5" ry="3.5" fill="#a01635" />
          <ellipse data-intro-mesh-node cx="443" cy="35" rx="3.5" ry="3.5" fill="#2f53a3" />
          <ellipse data-intro-mesh-node cx="543" cy="70" rx="3.5" ry="3.5" fill="#2f53a3" />
          <ellipse data-intro-mesh-node cx="636" cy="36" rx="3.5" ry="3.5" fill="#2f53a3" />
          <ellipse data-intro-mesh-node cx="727" cy="79" rx="3.5" ry="3.5" fill="#2f53a3" />
          <ellipse data-intro-mesh-node cx="817" cy="35" rx="3.5" ry="3.5" fill="#a01635" />
          <ellipse data-intro-mesh-node cx="912" cy="70" rx="3.5" ry="3.5" fill="#2f53a3" />
          <ellipse data-intro-mesh-node cx="972" cy="31" rx="3.5" ry="3.5" fill="#2f53a3" />
          <ellipse data-intro-mesh-node cx="1000" cy="154" rx="3.5" ry="3.5" fill="#2f53a3" />
          <ellipse data-intro-mesh-node cx="24" cy="288" rx="3.5" ry="3.5" fill="#2f53a3" />
          <ellipse data-intro-mesh-node cx="112" cy="230" rx="3.5" ry="3.5" fill="#a01635" />
          <ellipse data-intro-mesh-node cx="205" cy="225" rx="3.5" ry="3.5" fill="#2f53a3" />
          <ellipse data-intro-mesh-node cx="82" cy="350" rx="3.5" ry="3.5" fill="#2f53a3" />
          <ellipse data-intro-mesh-node cx="157" cy="417" rx="3.5" ry="3.5" fill="#2f53a3" />
          <ellipse data-intro-mesh-node cx="0" cy="464" rx="3.5" ry="3.5" fill="#2f53a3" />
          <ellipse data-intro-mesh-node cx="62" cy="544" rx="3.5" ry="3.5" fill="#a01635" />
          <ellipse data-intro-mesh-node cx="114" cy="591" rx="3.5" ry="3.5" fill="#2f53a3" />
          <ellipse data-intro-mesh-node cx="22" cy="680" rx="3.5" ry="3.5" fill="#2f53a3" />
          <ellipse data-intro-mesh-node cx="122" cy="733" rx="3.5" ry="3.5" fill="#2f53a3" />
          <ellipse data-intro-mesh-node cx="221" cy="679" rx="3.5" ry="3.5" fill="#2f53a3" />
          <ellipse data-intro-mesh-node cx="308" cy="746" rx="3.5" ry="3.5" fill="#a01635" />
          <ellipse data-intro-mesh-node cx="410" cy="707" rx="3.5" ry="3.5" fill="#2f53a3" />
          <ellipse data-intro-mesh-node cx="509" cy="752" rx="3.5" ry="3.5" fill="#2f53a3" />
          <ellipse data-intro-mesh-node cx="606" cy="700" rx="3.5" ry="3.5" fill="#2f53a3" />
          <ellipse data-intro-mesh-node cx="710" cy="748" rx="3.5" ry="3.5" fill="#2f53a3" />
          <ellipse data-intro-mesh-node cx="814" cy="693" rx="3.5" ry="3.5" fill="#a01635" />
          <ellipse data-intro-mesh-node cx="907" cy="744" rx="3.5" ry="3.5" fill="#2f53a3" />
          <ellipse data-intro-mesh-node cx="1000" cy="664" rx="3.5" ry="3.5" fill="#2f53a3" />
          <ellipse data-intro-mesh-node cx="922" cy="588" rx="3.5" ry="3.5" fill="#2f53a3" />
          <ellipse data-intro-mesh-node cx="975" cy="508" rx="3.5" ry="3.5" fill="#2f53a3" />
          <ellipse data-intro-mesh-node cx="899" cy="441" rx="3.5" ry="3.5" fill="#a01635" />
          <ellipse data-intro-mesh-node cx="961" cy="357" rx="3.5" ry="3.5" fill="#2f53a3" />
          <ellipse data-intro-mesh-node cx="895" cy="290" rx="3.5" ry="3.5" fill="#2f53a3" />
          <ellipse data-intro-mesh-node cx="980" cy="228" rx="3.5" ry="3.5" fill="#2f53a3" />
          <ellipse data-intro-mesh-node cx="844" cy="215" rx="3.5" ry="3.5" fill="#2f53a3" />
          <ellipse data-intro-mesh-node cx="788" cy="156" rx="3.5" ry="3.5" fill="#a01635" />
          <ellipse data-intro-mesh-node cx="198" cy="148" rx="3.5" ry="3.5" fill="#2f53a3" />
          <ellipse data-intro-mesh-node cx="303" cy="150" rx="3.5" ry="3.5" fill="#2f53a3" />
          <ellipse data-intro-mesh-node cx="665" cy="146" rx="3.5" ry="3.5" fill="#2f53a3" />
          <ellipse data-intro-mesh-node cx="378" cy="642" rx="3.5" ry="3.5" fill="#2f53a3" />
          <ellipse data-intro-mesh-node cx="623" cy="633" rx="3.5" ry="3.5" fill="#a01635" />
          <ellipse data-intro-mesh-node cx="88" cy="206" rx="3.5" ry="3.5" fill="#2f53a3" />
          <ellipse data-intro-mesh-node cx="233" cy="286" rx="3.5" ry="3.5" fill="#2f53a3" />
          <ellipse data-intro-mesh-node cx="299" cy="212" rx="3.5" ry="3.5" fill="#2f53a3" />
          <ellipse data-intro-mesh-node cx="399" cy="174" rx="3.5" ry="3.5" fill="#2f53a3" />
          <ellipse data-intro-mesh-node cx="495" cy="210" rx="3.5" ry="3.5" fill="#2f53a3" />
          <ellipse data-intro-mesh-node cx="586" cy="176" rx="3.5" ry="3.5" fill="#2f53a3" />
          <ellipse data-intro-mesh-node cx="731" cy="232" rx="3.5" ry="3.5" fill="#2f53a3" />
          <ellipse data-intro-mesh-node cx="795" cy="310" rx="3.5" ry="3.5" fill="#2f53a3" />
          <ellipse data-intro-mesh-node cx="835" cy="487" rx="3.5" ry="3.5" fill="#2f53a3" />
          <ellipse data-intro-mesh-node cx="764" cy="584" rx="3.5" ry="3.5" fill="#2f53a3" />
          <ellipse data-intro-mesh-node cx="681" cy="563" rx="3.5" ry="3.5" fill="#2f53a3" />
          <ellipse data-intro-mesh-node cx="526" cy="675" rx="3.5" ry="3.5" fill="#2f53a3" />
          <ellipse data-intro-mesh-node cx="343" cy="562" rx="3.5" ry="3.5" fill="#2f53a3" />
          <ellipse data-intro-mesh-node cx="239" cy="516" rx="3.5" ry="3.5" fill="#2f53a3" />
          <ellipse data-intro-mesh-node cx="141" cy="493" rx="3.5" ry="3.5" fill="#2f53a3" />
          </g>

        </svg>
      )}

      {/*
       * The only announced loading state. The dots are a decorative rendering
       * of the same thing, so they stay hidden from AT; this line is what a
       * screen reader actually hears, and it changes once the CTA is focusable.
       */}
      <p role="status" aria-live="polite" className="sr-only">
        {ctaReady
          ? uiCopy.loader.readyStatus
          : `${uiCopy.loader.loadingStatusPrefix}${siteConfig.name}${uiCopy.loader.loadingStatusSuffix}`}
      </p>

      <div className="relative w-[min(82vw,720px)]" style={{ aspectRatio: "1728 / 535" }}>
        {ctaReady && !entered && <button type="button" tabIndex={-1} aria-label={uiCopy.loader.enterCtaLabel} data-intro-enter-web className="absolute inset-0 z-10 cursor-pointer" onClick={handleEnter} />}
        {/*
         * Bounce lives on HTML discs so GSAP only writes compositor transforms
         * (yPercent). The SVG stays hidden until the morph, which still needs
         * rounded-rect geometry the discs cannot do.
         */}
        <div ref={bounceRef} aria-hidden="true" className="absolute inset-0">
          {SPEC.map((s) => (
            <div
              key={s.key}
              className="absolute aspect-square"
              style={{
                left: `${(s.sx / 1728) * 100}%`,
                top: `${((SY - 250) / 535) * 100}%`,
                width: `${(START_D / 1728) * 100}%`,
                transform: "translate(-50%, -50%)",
              }}
            >
              <div
                data-bounce-dot
                className="h-full w-full rounded-full"
                style={{ background: s.colorVar, willChange: "transform" }}
              />
            </div>
          ))}
        </div>
        <div ref={markMotionRef} data-intro-network className="pointer-events-none absolute inset-0 motion-safe:transition-transform motion-safe:duration-300 motion-safe:ease-out" style={{ transform: "translate3d(var(--intro-x, 0px), var(--intro-y, 0px), 0)" }}>
          <svg ref={svgRef} aria-hidden="true" viewBox="0 0 640 300" xmlns="http://www.w3.org/2000/svg" className="absolute inset-0 block h-full w-full">
            <defs>
              <linearGradient id="intro-neural-gradient" gradientUnits="userSpaceOnUse" x1="104" x2="531" y1="234" y2="76"><stop stopColor="#2f53a3" /><stop offset=".54" stopColor="#91aad5" /><stop offset="1" stopColor="#931732" /></linearGradient>
            </defs>
            <g stroke="url(#intro-neural-gradient)" strokeWidth={1.25} strokeOpacity=".46" strokeLinecap="round">
              {NETWORK_EDGES.map(([a,b]) => <line key={a + "-" + b} data-intro-edge vectorEffect="non-scaling-stroke" pathLength={1} x1={NETWORK_NODES[a][0]} y1={NETWORK_NODES[a][1]} x2={NETWORK_NODES[b][0]} y2={NETWORK_NODES[b][1]} />)}
            </g>
            {NETWORK_NODES.map(([x,y],i) => <ellipse key={x} data-intro-node cx={x} cy={y} rx={3.5} ry={3.5} fill={NETWORK_COLORS[i % 3]} fillOpacity=".64" />)}
            {ctaReady && (
              <g aria-hidden="true" className={entered ? "aig-intro-logo-hub aig-intro-logo-release" : "aig-intro-logo-hub"}>
                <defs><clipPath id="intro-logo-round"><circle cx="320" cy="150" r="41" /></clipPath></defs>
                <path d="M104 166 Q240 206 320 150 Q416 75 531 240 M176 234 Q235 129 320 150 Q407 212 521 115 M184 76 Q256 82 320 150 L415 61" fill="none" stroke="#349ee9" strokeWidth="1.4" opacity=".55" />
                <circle cx="320" cy="150" r="47" fill="white" stroke="#69c7ff" strokeWidth="2.5" />
                <image data-intro-center-logo href="/community-assets/ai-geeks-community.png" x="279" y="109" width="82" height="82" clipPath="url(#intro-logo-round)" />
              </g>
            )}
            {ctaReady && !entered && <g className="motion-reduce:hidden" aria-hidden="true" data-intro-signals>
              <circle cx="292" cy="130" r="19" fill="none" stroke="#57baf3" strokeWidth="2">
                <animate attributeName="r" values="19;32;45" dur="2.4s" repeatCount="indefinite" />
                <animate attributeName="opacity" values=".6;.22;0" dur="2.4s" repeatCount="indefinite" />
              </circle>
              {[["M104 166 292 130 439 172 531 240","0s"],["M176 234 310 232 439 172 521 115","0.72s"],["M184 76 415 61 439 172 521 115","1.45s"]].map(([path,delay]) =>
                <g key={path}><circle r="8" fill="#acdfff" opacity=".45" /><circle r="3.7" fill="#fff" stroke="#309de9" strokeWidth="1.4" />
                  <animateMotion path={path} begin={delay} dur="2.8s" repeatCount="indefinite" />
                  <animate attributeName="opacity" values="0;1;1;0" keyTimes="0;.12;.8;1" begin={delay} dur="2.8s" repeatCount="indefinite" />
                </g>)}
            </g>}
          </svg>
        </div>
      </div>

      {/* Bottom-anchored: while still loading, the slow-connection / low-power
          lite-mode prompt. Absolutely positioned so it never shifts the
          dots/mark off centre. */}
      <div className="absolute inset-x-0 bottom-[max(1.5rem,env(safe-area-inset-bottom,0px))] flex flex-col items-center gap-3 px-4">
        {showLitePrompt && (
          <div
            ref={promptRef}
            role="group"
            aria-label={uiCopy.loader.litePromptBody}
            style={{ visibility: "hidden" }}
            className="flex w-fit max-w-[min(88vw,340px)] flex-col items-center gap-2 rounded-2xl border border-ink/20 bg-white px-4 py-3 text-center"
          >
            <p className="text-sm text-ink/80">{uiCopy.loader.litePromptBody}</p>
            <div className="flex flex-wrap items-center justify-center gap-x-4 gap-y-1">
              <button
                type="button"
                onClick={handleSwitchToLite}
                className="font-sans text-xs font-semibold uppercase tracking-wider text-ink underline-offset-4 hover:underline"
              >
                {uiCopy.loader.litePromptAcceptLabel}
              </button>
              <button
                type="button"
                onClick={dismissPrompt}
                className="font-sans text-xs font-medium uppercase tracking-wider text-ink/60 underline-offset-4 hover:underline"
              >
                {uiCopy.loader.litePromptDismissLabel}
              </button>
            </div>
          </div>
        )}
      </div>

      <button
        ref={ctaRef}
        type="button"
        onClick={handleEnter}
        style={{ visibility: "hidden" }}
        /*
         * No `outline-none` here: this is the intro's only control, and the
         * ring it used to substitute (ink at 40%) measures 2.85:1 on the white
         * field — under the 3:1 WCAG 1.4.11 needs for a focus indicator. The
         * global `:focus-visible` outline it was overriding is --blue, which is
         * 3.56:1 on white and passes, so the fix is to stop overriding it.
         */
        className="rounded-full px-3 py-1 text-2xl text-ink disabled:opacity-40 sm:text-3xl"
        disabled={entered}
      >
        <RollingText>{uiCopy.loader.enterCtaLabel}</RollingText>
      </button>

      {/* A little below the Enter CTA — its own escape hatch out of the full
          intro, for a visitor who'd rather not sit through it. Styled as a
          plain link (not a GlowButton or Button), since ink-on-white here is
          the enter CTA's own high-contrast idiom, not the site's glass/neon
          one that only reads on the dark backdrops everywhere else. */}
      <button
        ref={liteLinkRef}
        type="button"
        onClick={handleSwitchToLite}
        style={{ visibility: "hidden" }}
        className="mt-2 font-sans text-xs font-semibold uppercase tracking-wider text-ink underline-offset-4 hover:underline"
        disabled={entered}
      >
        {uiCopy.loader.switchToLiteLabel}
      </button>
    </div>
    </>,
    document.body,
  );
}
