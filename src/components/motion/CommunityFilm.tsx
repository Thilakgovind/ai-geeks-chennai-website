"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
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
    <section className="aig-film" data-scene={index + 1} aria-labelledby="aig-film-title">
      <div className="aig-film-media" aria-hidden="true" key={scene.photo.src}>
        <Image src={scene.photo.src} alt="" fill sizes="100vw" className="object-cover" />
      </div>
      <div className="aig-film-content">
        <p className="aig-film-kicker">A short film in photographs · Chennai</p>
        <h2 id="aig-film-title">A city that builds together.</h2>
        <div aria-live={playing ? "off" : "polite"} className="aig-film-scene">
          <span>{String(index + 1).padStart(2, "0")} / {scene.photo.year}</span>
          <strong>{scene.title}</strong>
          <p>{scene.line}</p>
        </div>
        <div className="aig-film-actions">
          <button type="button" onClick={() => {
            if (!playing && index === last) setIndex(0);
            setPlaying(!playing);
          }}>{playing ? "Pause intro" : index === last ? "Replay intro" : "Play intro"}</button>
          <Link href="/gallery">Photo library</Link>
        </div>
        <nav className="aig-film-chapters" aria-label="Film chapters">
          {frames.map((frame, i) => (
            <button key={frame.title} type="button" aria-pressed={i === index} onClick={() => {
              setIndex(i);
              setPlaying(false);
            }}><span>{String(i + 1).padStart(2, "0")}</span> {frame.title}</button>
          ))}
        </nav>
      </div>
    </section>
  );
}
