"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import type { ArchivePhoto } from "@/lib/schemas";

const story = [
  { title: "The first meetup", match: "YuniQ December Meetup", line: "A room at YuniQ. The beginning of AI Geeks Chennai." },
  { title: "Learning together", match: "Generative AI Meetup", line: "The conversation moved from what AI can do to what we can make with it." },
  { title: "A look under the hood", match: "AI Geeks Meetup at IBM", line: "At IBM, speakers shared how they put these tools to work." },
  { title: "Time to build", match: "Buildathon at SQ1", line: "Ideas left the whiteboard and became demos." },
  { title: "Chennai comes together", match: "Chennai AI Sangamam", line: "Different communities. One room full of builders." },
] as const;

export function CommunityFilm({ photos }: { photos: readonly ArchivePhoto[] }) {
  const frames = story.flatMap((scene) => {
    const photo = photos.find((p) => p.title === scene.match && !p.src.endsWith("01-mic-opening.jpeg"));
    return photo ? [{ ...scene, photo }] : [];
  });
  const [index, setIndex] = useState(0);
  const [playing, setPlaying] = useState(false);
  const last = frames.length - 1;
  const swipeOrigin = useRef<{ id: number; x: number; y: number } | null>(null);
  const [direction, setDirection] = useState<"next" | "prev">("next");
  function choose(next: number) {
    setDirection(next < index ? "prev" : "next");
    setIndex(next);
    setPlaying(false);
  }
  useEffect(() => {
    if (!playing) return;
    const timer = window.setTimeout(() => {
      if (index >= last) setPlaying(false);
      else setIndex(index + 1);
    }, 3200);
    return () => window.clearTimeout(timer);
  }, [index, last, playing]);
  const scene = frames[index];
  if (!scene) return null;
  return (
    <section className="aig-film" data-scene={index + 1} data-direction={direction} aria-labelledby="aig-film-title"
      onPointerDown={(event) => {
        if (!event.isPrimary || event.button !== 0 || (event.target as Element).closest("a,button")) return;
        swipeOrigin.current = { id: event.pointerId, x: event.clientX, y: event.clientY };
        event.currentTarget.setPointerCapture(event.pointerId);
      }}
      onPointerCancel={() => { swipeOrigin.current = null; }}
      onPointerUp={(event) => {
        const start = swipeOrigin.current;
        swipeOrigin.current = null;
        if (!start || start.id !== event.pointerId) return;
        const dx = event.clientX - start.x, dy = event.clientY - start.y;
        if (Math.abs(dx) < 40 || Math.abs(dx) < Math.abs(dy) * 1.35) return;
        choose(Math.max(0, Math.min(last, index + (dx < 0 ? 1 : -1))));
      }}>
      <div className="aig-film-media" aria-hidden="true" key={scene.photo.src}>
        <Image src={scene.photo.src} alt="" fill sizes="100vw" className="object-cover" />
      </div>
      <div className="aig-film-content">
        <p className="aig-film-kicker">AI Geeks Chennai / A short film in photographs</p>
        <h2 id="aig-film-title">A city that builds together.</h2>
        <div aria-live={playing ? "off" : "polite"} className="aig-film-scene">
          <span>{String(index + 1).padStart(2, "0")} / {scene.photo.year}</span>
          <strong>{scene.title}</strong>
          <p>{scene.line}</p>
        </div>
        <div className="aig-film-actions">
          <Link href="/events" data-aig-primary>Explore events</Link>
          <button type="button" onClick={() => {
            if (!playing && index === last) setIndex(0);
            setPlaying(!playing);
          }}>{playing ? "Pause intro" : index === last ? "Replay intro" : "Play intro"}</button>
          <Link href="/gallery">Photo library</Link>
        </div>
        <nav className="aig-film-chapters" aria-label="Film chapters">
          {frames.map((frame, i) => (
            <button key={frame.title} type="button" aria-pressed={i === index} onClick={() => choose(i)}><span>{String(i + 1).padStart(2, "0")}</span> {frame.title}</button>
          ))}
        </nav>
      </div>
    </section>
  );
}
