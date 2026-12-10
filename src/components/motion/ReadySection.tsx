"use client";

import { useRef } from "react";
import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useMotion } from "./MotionProvider";

gsap.registerPlugin(useGSAP,ScrollTrigger);

const notes = [
  { label: "01 / Watch", title: "See how AI gets built.", description: "Talks and live demos from people building in Chennai." },
  { label: "02 / Build", title: "Try it with other builders.", description: "Workshops, meetups, and buildathons where you can get hands-on." },
  { label: "03 / Share", title: "Bring what you learned.", description: "Show a demo, share a lesson, or find someone to build with." },
];

export function ReadySection() {
  const scope = useRef<HTMLElement>(null);
  const { staticBaseline } = useMotion();

  useGSAP(() => {
    if (staticBaseline || !scope.current) return;
    const panels = Array.from(scope.current.querySelectorAll<HTMLElement>("[data-aig-note]"));
    const meter = scope.current.querySelector("[data-aig-note-progress]");
    if (!panels.length) return;

    const timeline = gsap.timeline({ paused: true });
    gsap.set(panels.slice(1), { opacity: 0, y: 28 });
    for (let i = 1; i < panels.length; i++) {
      const at = i - .26;
      timeline.to(panels[i - 1], { opacity: 0, y: -23, duration: .18, ease: "power2.in" }, at);
      timeline.to(panels[i], { opacity: 1, y: 0, duration: .24, ease: "power2.out" }, at + .12);
    }
    if (meter) timeline.fromTo(meter, {scaleX: .08}, {scaleX: 1, ease: "none", duration: notes.length},0);
    const position = (trigger: ScrollTrigger) => {
      timeline.progress(trigger.progress);
      scope.current?.setAttribute("data-visible-note", String(trigger.progress < .29 ? 1 : trigger.progress < .62 ? 2 : 3));
    };
    ScrollTrigger.create({
      trigger: scope.current,
      start: "top top",
      end: "bottom bottom",
      onUpdate: position,
      onRefresh: position,
    });
  }, {scope, dependencies:[staticBaseline], revertOnUpdate:true});

  return <section ref={scope} aria-label="What to expect" className={staticBaseline ? "px-6 py-16 text-white" : "relative h-[205svh] text-white"}>
    <div className={staticBaseline ? "mx-auto grid max-w-5xl gap-7 sm:grid-cols-3" : "sticky top-0 isolate mx-auto grid h-[100svh] max-w-6xl content-center justify-items-center gap-6 px-6 text-center sm:gap-10"}>
      {notes.map((note,i) => <article data-aig-note key={note.label} className={staticBaseline ? "border-t border-white/20 pt-4" : `col-start-1 row-start-1 w-full min-w-0 self-center px-1 sm:px-6 ${i ? "opacity-0" : ""}`}>
        <p className="mb-3 text-xs font-semibold uppercase tracking-[.24em] text-white/65">{note.label}</p>
        <h2 className={staticBaseline ? "text-2xl font-bold leading-tight" : "mx-auto max-w-5xl text-balance text-[clamp(2.15rem,8.5vw,7.5rem)] font-bold leading-[1.03] sm:leading-[.94] tracking-[-.055em]"}>{note.title}</h2>
        <p className="mx-auto mt-4 max-w-lg text-sm leading-relaxed text-white/75 sm:text-base">{note.description}</p>
      </article>)}
      {!staticBaseline && <div aria-hidden="true" className="col-start-1 row-start-2 h-0.5 w-28 bg-white/25 sm:w-36"><div data-aig-note-progress className="h-full w-full origin-left bg-white" /></div>}
    </div>
  </section>;
}
