"use client";

import { useRef, useState } from "react";
import Image from "next/image";
import styles from "./SpeakerTimeline.module.css";

export type SpeakerChapter = { id: number; slug: string; title: string; date: string | null; venue: string | null; photo?: { src: string; kind: string }; count: number };

function dateLabel(date: string | null) {
  return date ? new Intl.DateTimeFormat("en-IN", { dateStyle: "medium", timeZone: "UTC" }).format(new Date(date + "T00:00:00Z")) : null;
}

export function SpeakerTimeline({ chapters }: { chapters: SpeakerChapter[] }) {
  const [selected, setSelected] = useState(0);
  const buttons = useRef<(HTMLButtonElement | null)[]>([]);
  const chapter = chapters[selected];
  if (!chapter) return null;
  return (
    <section className={styles.timeline} aria-labelledby="speaker-film-title">
      <div className={styles.heading}>
        <div><p className={styles.eyebrow}>THE COMMUNITY ARCHIVE</p><h2 id="speaker-film-title">Pick a chapter</h2></div>
        <a href="#speaker-spotlights">Browse all speakers <span aria-hidden="true">↓</span></a>
      </div>
      <div className={styles.rail} role="group" aria-label="Choose an event chapter" onKeyDown={event => {
        const dir = event.key === "ArrowRight" ? 1 : event.key === "ArrowLeft" ? -1 : 0;
        if (!dir && event.key !== "Home" && event.key !== "End") return;
        event.preventDefault();
        const next = event.key === "Home" ? 0 : event.key === "End" ? chapters.length - 1 : (selected + dir + chapters.length) % chapters.length;
        setSelected(next);
        buttons.current[next]?.focus();
      }}>
        {chapters.map((item, index) => <button key={item.id} type="button" aria-pressed={index === selected}
          ref={node => { buttons.current[index] = node; }}
          onClick={() => setSelected(index)} aria-label={`Chapter ${index + 1}: ${item.title}`}>
          <span>{String(index + 1).padStart(2, "0")}</span><span>{item.date?.slice(0, 4) ?? "Undated"}</span>
        </button>)}
      </div>
      <div className={styles.stage} aria-live="polite" aria-atomic="true">
        <article key={chapter.id} className={styles.scene}>
          <div className={styles.frame}>
            {chapter.photo ? <Image src={chapter.photo.src} alt="" fill sizes="(max-width: 660px) 92vw, 460px"
              className={chapter.photo.kind === "photo" ? styles.photo : styles.poster} /> : <span aria-hidden="true">{String(selected + 1).padStart(2, "0")}</span>}
          </div>
          <div className={styles.copy}>
            <p className={styles.eyebrow}>CHAPTER {String(selected + 1).padStart(2, "0")} / {chapters.length}</p>
            <h3>{chapter.title}</h3>
            <p>{[dateLabel(chapter.date), chapter.venue].filter(Boolean).join(" · ") || "Community meetup"}</p>
            <a href={`#${chapter.slug}`}>{chapter.count === 1 ? "Meet the speaker" : `Meet ${chapter.count} speakers`} <span aria-hidden="true">↘</span></a>
          </div>
        </article>
      </div>
    </section>
  );
}
