"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useMotion } from "@/components/motion/MotionProvider";
import Image from "next/image";
import { speakerPortraits } from "@/data/community-archive/speakerPortraits";
import styles from "./CommunitySpeakerDeck.module.css";

export type SpeakerScene = { name: string; linkedin?: string; eventIds: number[]; session?: { topic?: string; event: string; source: string; shared: boolean; moderator: boolean }; highlight?: { idea: string; source: string; event?: string; role?: string } };
type DeckEvent = { id: number; slug: string };

export function SpeakerPortrait({ name }: { name: string }) {
  const portrait = speakerPortraits[name] ?? speakerPortraits[name + " (moderator)"];
  const crop = portrait?.crop;
  if (portrait && crop) {
    return <Image src={portrait.src} alt="" width={crop.width} height={crop.height}
      sizes="(max-width: 640px) 540px, 850px" className={styles.cropped} draggable={false}
      style={{ width: (crop.width / crop.size) * 100 + "%", left: (-crop.x / crop.size) * 100 + "%", top: (-crop.y / crop.size) * 100 + "%" }} />;
  }
  if (portrait) return <Image src={portrait.src} alt="" fill sizes="(max-width: 640px) 46vw, 270px" className={styles.photo} draggable={false} />;
  return <div className={styles.placeholder}>
    <b aria-hidden="true">{name.split(/\s+/).slice(0, 2).map(word => word[0]).join("")}</b>
    <small>Portrait unavailable</small>
  </div>;
}

export function CommunitySpeakerDeck({ people, events }: { people: SpeakerScene[]; events: DeckEvent[] }) {
  const stage = useRef<HTMLElement>(null);
  const active = useRef(0);
  const [index, setIndex] = useState(0);
  const [playing, setPlaying] = useState(false);
  const { lenisRef } = useMotion();

  const advance = useCallback((next: number, animated = true) => {
    const bounded = Math.max(0, Math.min(people.length - 1, next));
    const node = stage.current?.querySelector<HTMLElement>('[data-speaker-index="' + bounded + '"]');
    if (!node) return;
    active.current = bounded;
    setIndex(bounded);
    const reduced = document.documentElement.classList.contains("lite") || matchMedia("(prefers-reduced-motion: reduce)").matches;
    const controls = stage.current?.querySelector<HTMLElement>("."+styles.controls);
    const offset = controls ? parseFloat(getComputedStyle(controls).top) + controls.offsetHeight + 14 : 134;
    const top = Math.max(0, node.getBoundingClientRect().top + window.scrollY - offset);
    if (lenisRef.current) lenisRef.current.scrollTo(top, { immediate:reduced || !animated, duration:.65, force:true });
    else window.scrollTo({ top, behavior:reduced || !animated ? "instant" : "smooth" });
  }, [lenisRef, people.length]);

  useEffect(() => {
    const scenes = stage.current?.querySelectorAll<HTMLElement>("[data-speaker-index]");
    if (!scenes?.length) return;
    let frame = 0;
    const update = () => {
      frame = 0;
      const focus = window.innerHeight * .4;
      const hit = [...scenes].find(el => { const box=el.getBoundingClientRect(); return box.top <= focus && box.bottom > focus; });
      if (hit) {
        const next = Number(hit.dataset.speakerIndex);
        active.current = next;
        setIndex(next);
      }
    };
    const schedule = () => { if (!frame) frame = window.requestAnimationFrame(update); };
    window.addEventListener("scroll", schedule, { passive:true });
    window.addEventListener("resize", schedule);
    schedule();
    return () => { window.removeEventListener("scroll", schedule); window.removeEventListener("resize", schedule); window.cancelAnimationFrame(frame); };
  }, []);

  useEffect(() => {
    if (!playing) return;
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    const stop = () => setPlaying(false);
    const key = (event: KeyboardEvent) => {
      if (["PageUp","PageDown","ArrowUp","ArrowDown","Home","End","Escape"].includes(event.key)) stop();
    };
    const tick = window.setInterval(() => {
      if (media.matches || document.documentElement.classList.contains("lite") || active.current >= people.length - 1) { stop(); return; }
      advance(active.current + 1);
    }, 7200);
    window.addEventListener("wheel", stop, { passive:true });
    window.addEventListener("touchmove", stop, { passive:true });
    window.addEventListener("keydown", key);
    window.addEventListener("blur", stop);
    media.addEventListener("change", stop);
    return () => { window.clearInterval(tick); window.removeEventListener("wheel", stop); window.removeEventListener("touchmove", stop);
      window.removeEventListener("keydown", key); window.removeEventListener("blur", stop); media.removeEventListener("change", stop); };
  }, [advance, people.length, playing]);

  return <section className={styles.screen} id="speaker-spotlights" ref={stage} aria-label="Speaker spotlights">
    <div className={styles.controls}>
      <span className={styles.progress} aria-live={playing ? "off" : "polite"}>Speaker {index + 1} of {people.length}</span>
      <div className={styles.actions} role="group" aria-label="Speaker scene controls" onKeyDown={event => {
        if (event.target instanceof HTMLSelectElement || event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
        const jump = { ArrowUp: index - 1, ArrowDown: index + 1, Home: 0, End: people.length - 1 }[event.key];
        if (jump === undefined) return;
        event.preventDefault();
        setPlaying(false);
        advance(jump);
      }}>
        <button type="button" onClick={() => { setPlaying(false); advance(index - 1); }} disabled={index === 0} aria-label="Previous speaker">←</button>
        <button className={styles.play} type="button" onClick={() => {
          if (playing) { setPlaying(false); return; }
          advance(active.current === people.length - 1 ? 0 : active.current);
          setPlaying(true);
        }}>{playing ? "Pause" : "Play scenes"}</button>
        <button type="button" onClick={() => { setPlaying(false); advance(index + 1); }} disabled={index >= people.length - 1} aria-label="Next speaker">→</button>
        <select aria-label="Jump to speaker" value={index} onChange={event => { setPlaying(false); advance(Number(event.target.value)); }}>
          {people.map((person, i) => <option key={person.name} value={i}>{person.name}</option>)}
        </select>
      </div>
    </div>

    {people.map((person, i) => <article key={person.name} data-speaker-index={i} className={styles.scene} aria-labelledby={"name-" + i}>
      {events.filter(event => people.find(candidate => candidate.eventIds.includes(event.id))?.name === person.name)
        .map(event => <span key={event.id} id={event.slug} className={styles.anchor} />)}
      <div className={styles.shot}>
        <div className={styles.portrait}><SpeakerPortrait name={person.name} /></div>
        <div className={styles.words}>
          <p className={styles.event}>{person.highlight?.event || person.session?.event || "AI Geeks Chennai"}</p>
          <h2 id={"name-" + i}>{person.name}</h2>
          {person.highlight?.role && <p className={styles.role} data-speaker-role>{person.highlight.role}</p>}
          <div className={styles.idea}>
            <p className={styles.tag}>{person.highlight ? (person.session?.shared ? "Shared talk takeaway · paraphrased" : "Talk takeaway · paraphrased") : person.session?.moderator ? "Panel moderated" : person.session?.shared ? "Shared session topic" : "Session topic"}</p>
            <p>{person.highlight?.idea ?? person.session?.topic ?? "A detailed session recap isn’t available."}</p>
          </div>
          <div className={styles.links}>
            {person.linkedin ? <a className={styles.linkedin} href={person.linkedin} aria-label={person.name + " on LinkedIn"}>LinkedIn ↗</a>
              : <span className={styles.missing}>LinkedIn not verified</span>}
            {(person.highlight?.source || person.session?.source) && <a href={person.highlight?.source ?? person.session?.source}>Talk source ↗</a>}
          </div>
        </div>
        <span className={styles.brand} aria-hidden="true"><Image src="/community-assets/ai-geeks-community.png" alt="" width={22} height={22} />AI GEEKS CHENNAI</span>
      </div>
    </article>)}
  </section>;
}
