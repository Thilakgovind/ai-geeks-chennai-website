"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowLeft, ArrowRight, ArrowUpRight, Pause, Play } from "lucide-react";
import { archiveEvents, coverForEvent, eventName } from "@/lib/communityArchive";
import { shouldUseStaticBaseline } from "@/lib/motion-prefs";
import { useClientValue } from "@/lib/useClientValue";
import s from "./BuildTrackGallery.module.css";

const tracks = [
  { label: "All events", ids: [...archiveEvents].map(event=>event.id) },
  { label: "AI and agents", ids: [1, 3, 4, 6, 8, 9, 10, 13] },
  { label: "Buildathons and workshops", ids: [2, 5, 7, 11, 12] },
  { label: "Community meetups", ids: [1, 3, 4, 5, 6, 8, 13] },
];
const coverOrder=[5,13,1,7,10,3,8,6,2,4,9,11,12];
const entries = [...archiveEvents].sort((a,b)=>(coverOrder.indexOf(a.id)+13)%13-(coverOrder.indexOf(b.id)+13)%13).map(event=>({
  id:event.id, title:eventName(event), shortTitle:event.id===11?"Open Source in the Age of AI":eventName(event),
  slug:event.slug, date:event.date, venue:event.venue, media:coverForEvent(event.id)
}));

function dateLabel(value: string | null) {
  return value ? new Intl.DateTimeFormat("en-IN",{dateStyle:"medium",timeZone:"UTC"}).format(new Date(value+"T00:00:00Z")) : "Archive entry";
}

export function BuildTrackGallery() {
  const [track, setTrack] = useState(0);
  const [index, setIndex] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [visible, setVisible] = useState(false);
  const root = useRef<HTMLElement>(null);
  const showcase = useRef<HTMLDivElement>(null);
  const pickerFocus = useRef<HTMLButtonElement>(null);
  const start = useRef<{x:number;y:number}|null>(null);
  const staticBaseline = useClientValue(shouldUseStaticBaseline, true);
  const items=entries.filter(event=>tracks[track].ids.includes(event.id));
  const count=items.length;
  const active=items[index]??items[0];
  function move(delta:number) {setPlaying(false);setIndex(i=>(i+delta+count)%count);}
  useEffect(() => {
    if (!showcase.current || !("IntersectionObserver" in window)) return;
    const observer = new IntersectionObserver(([entry]) => setVisible(entry.isIntersecting), { threshold:.35 });
    observer.observe(showcase.current);
    return () => observer.disconnect();
  }, []);
  useEffect(() => {
    if (staticBaseline || !playing || !visible || count < 2) return;
    const timer = window.setInterval(() => {if (!document.hidden) setIndex(i => (i + 1) % count);}, 4200);
    return () => window.clearInterval(timer);
  }, [playing, visible, staticBaseline, count]);

  return <section ref={root} id="build-tracks" className={s.shell} aria-labelledby="build-track-title">
    <div className={s.masthead}><span>AI GEEKS CHENNAI</span><span>THE EVENT ARCHIVE / {entries.length} EVENTS</span></div>
    <header className={s.heading}>
      <h2 id="build-track-title">Pick your build track<span>.</span></h2>
      <p>Explore the meetups, talks and buildathons that shaped the community. Every event gets one cover.</p>
    </header>
    <div className={s.filters} role="group" aria-label="Filter event archive">
      {tracks.map((entry,i)=><button type="button" key={entry.label} aria-pressed={i===track}
        onClick={()=>{setTrack(i);setIndex(0);setPlaying(false);}}>{entry.label}</button>)}
    </div>
    {active && <div ref={showcase} className={s.showcase} data-home-event={active.id} tabIndex={-1} role="region" aria-label="Selected archive event" onKeyDown={event=>{
      if(event.key==="ArrowLeft"||event.key==="ArrowRight"){event.preventDefault();move(event.key==="ArrowRight"?1:-1);}
    }}>
      <div className={s.picture} data-kind={active.media?.kind??"none"}
        onPointerDown={event=>{if(event.isPrimary)start.current={x:event.clientX,y:event.clientY};}}
        onPointerCancel={()=>{start.current=null;}} onPointerUp={event=>{
          const point=start.current;start.current=null;
          if(point&&Math.abs(event.clientX-point.x)>42&&Math.abs(event.clientX-point.x)>Math.abs(event.clientY-point.y)*1.35)
            move(event.clientX<point.x?1:-1);
        }}>
        {active.media ? <Image key={active.media.src} src={active.media.src} alt={active.title + (active.media.kind==="poster"?" event poster":" event photo")} fill sizes="(max-width:760px) 95vw, 57vw" draggable={false} /> :
          <span className={s.noPicture}>No archival image</span>}
        <span className={s.badge}>{active.media?.kind==="poster"?"Official event poster":active.media?"Archive photo":"Archive entry"}</span>
      </div>
      <div className={s.details}>
        <div aria-live={playing?"off":"polite"} aria-atomic="true">
          <p className={s.date}>{dateLabel(active.date)}{active.venue ? " · " + active.venue : ""}</p>
          <h3>{active.title}</h3>
          <div className={s.viewerLinks}>
            <Link href={`/events/${active.slug}`} className={s.archiveLink}>Open event archive <ArrowUpRight size={16} aria-hidden="true" /></Link>
            <button type="button" className={s.archiveLink} onClick={()=>{
              const origin=pickerFocus.current?.isConnected?pickerFocus.current:root.current?.querySelector<HTMLButtonElement>('[data-home-cover] button[aria-pressed="true"]');
              origin?.focus();
            }}>Back to covers</button>
          </div>
        </div>
        <div className={s.controls}>
          <button type="button" onClick={()=>move(-1)} aria-label="Previous archive event"><ArrowLeft size={20} aria-hidden="true"/></button>
          <span>{String(index+1).padStart(2,"0")} / {String(count).padStart(2,"0")}</span>
          <button type="button" onClick={()=>move(1)} aria-label="Next archive event"><ArrowRight size={20} aria-hidden="true"/></button>
          {!staticBaseline&&<button type="button" onClick={()=>setPlaying(value=>!value)} aria-label={playing?"Pause event rotation":"Play event rotation"}>{playing?<Pause size={16} aria-hidden="true"/>:<Play size={16} aria-hidden="true"/>}</button>}
        </div>
      </div>
    </div>}

    <div className={s.coverIntro} id="event-cover-index">
      <p>CHOOSE A COVER</p>
      <p>{count} {count === 1 ? "event" : "events"} in this track</p>
    </div>
    <ul className={s.grid} aria-label="Event covers">
      {items.map((event,i)=><li key={event.id} data-home-cover={event.id} data-kind={event.media?.kind??"none"}>
        <button type="button" aria-pressed={i===index} onClick={(event)=>{
          pickerFocus.current=event.currentTarget;
          setIndex(i);setPlaying(false);
          showcase.current?.focus({preventScroll:true});
          showcase.current?.scrollIntoView({block:"start",behavior:staticBaseline?"instant":"smooth"});
        }}>
          <span className={s.thumb} data-kind={event.media?.kind??"none"}>
            {event.media?<Image src={event.media.src} alt="" fill sizes="(max-width:520px) 40vw, (max-width:760px) 25vw, 18vw" />:null}
          </span>
          <span className={s.cardName}>{event.shortTitle}</span>
          {event.media?.kind==="poster"&&<span className={s.posterTag}>Poster</span>}
        </button>
      </li>)}
    </ul>
    <nav className={s.footer} aria-label="Explore the archive"><Link href="/gallery">All event albums <ArrowUpRight size={15} aria-hidden="true"/></Link><Link href="/community-speakers">Past speakers <ArrowUpRight size={15} aria-hidden="true"/></Link><Link href="/team">Core team <ArrowUpRight size={15} aria-hidden="true"/></Link></nav>
  </section>;
}
