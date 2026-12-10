"use client";

import Image from "next/image";
import { useRef, useState } from "react";
import { ArrowDown, ArrowLeft, ArrowRight, ArrowUpRight } from "lucide-react";
import type { SpeakerScene } from "./CommunitySpeakerDeck";
import styles from "./SpeakerFrontRow.module.css";

type Feature = SpeakerScene & { photo: string };

export function SpeakerFrontRow({ featured, total }: { featured: Feature[]; total: number }) {
  const [index, setIndex] = useState(0);
  const [direction, setDirection] = useState<"next" | "previous">("next");
  const touch = useRef<{ x: number; y: number } | null>(null);
  if (!featured.length) return null;
  const person = featured[index];
  function change(delta: number) {
    setDirection(delta > 0 ? "next" : "previous");
    setIndex(i => (i + delta + featured.length) % featured.length);
  }
  const count = String(index + 1).padStart(2, "0");
  return <header className={styles.shell} data-speaker-front-row>
    <div className={styles.masthead}>
      <span>AI GEEKS CHENNAI</span><span>COMMUNITY ARCHIVE / 01</span>
    </div>
    <div className={styles.featureLayout}>
    <div className={styles.title}>
      <p className={styles.overline}>{total} voices · one community</p>
      <h1 id="speaker-page-title">Community{" "}<br />speakers<span>.</span></h1>
      <p className={styles.intro}>Meet the builders and speakers who shared what they learned.</p>
      <a href="#speaker-directory">Find a speaker <ArrowDown size={17} aria-hidden /></a>
    </div>
    <section className={styles.reader} aria-label="Featured speakers" data-featured-index={index} data-featured-direction={direction} onKeyDown={e => {
      if (e.key !== "ArrowLeft" && e.key !== "ArrowRight") return;
      e.preventDefault();
      change(e.key === "ArrowLeft" ? -1 : 1);
    }}>
      <div className={styles.image} onPointerDown={e => { if (e.isPrimary) touch.current = {x:e.clientX,y:e.clientY}; }}
        onPointerCancel={() => { touch.current = null; }} onPointerUp={e => {
          const start = touch.current; touch.current = null;
          if (!start) return;
          const dx = e.clientX-start.x, dy = e.clientY-start.y;
          if (Math.abs(dx)>42 && Math.abs(dx)>Math.abs(dy)*1.3) change(dx<0?1:-1);
        }}>
        <Image key={person.photo} src={person.photo} alt={person.name} fill priority={index === 0}
          sizes="(max-width: 760px) 94vw, 50vw" className={styles.photo} draggable={false} />
        <span className={styles.imageTag}>FRONT ROW / {count}</span>
      </div>
      <div className={styles.detail}>
        <div aria-live="polite" aria-atomic="true" key={person.name} className={styles.featureText}>
          <p className={styles.event}>{person.session?.event || "AI Geeks Chennai"}</p>
          <h2>{person.name}</h2>
          <p className={styles.topic}>{person.session?.topic || person.highlight?.idea || "Community talk"}</p>
          <div className={styles.sources}>
            {person.linkedin && <a href={person.linkedin}>LinkedIn <ArrowUpRight size={15} aria-hidden /></a>}
            {person.session?.source && <a href={person.session.source}>Event recap <ArrowUpRight size={15} aria-hidden /></a>}
          </div>
        </div>
        <div className={styles.tools}>
          <button type="button" onClick={() => change(-1)} aria-label="Previous featured speaker"><ArrowLeft size={20} aria-hidden /></button>
          <span aria-label={`Speaker ${index+1} of ${featured.length}`}>{count} / {String(featured.length).padStart(2,"0")}</span>
          <button type="button" onClick={() => change(1)} aria-label="Next featured speaker"><ArrowRight size={20} aria-hidden /></button>
        </div>
      </div>
    </section>
    </div>
  </header>;
}
