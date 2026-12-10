"use client";

import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight, CalendarDays, CarFront, ChevronLeft, ChevronRight, MapPin, TrainFront, X } from "lucide-react";
import { useId, useRef, useState, useSyncExternalStore, type KeyboardEvent } from "react";
import { CopyPromo } from "@/app/tickets/CopyPromo";
import { devCarnival, type DevCarnivalPoster } from "@/data/event-ticketing";
import styles from "./DevCarnivalGuide.module.css";

const panels = [
  { id: "posters", title: "Posters" },
  { id: "venue", title: "Getting there" },
  { id: "partner", title: "Partner & code" },
] as const;
type Panel = typeof panels[number]["id"];
type RouteMode = "rail" | "road";
const guideChanged = "aig-devcarnival-guide";
const noSharedPanel = () => "";
function sharedPanel() { return new URLSearchParams(window.location.search).get("devcarnival") ?? ""; }
function subscribeGuide(listener: () => void) {
  window.addEventListener("popstate", listener);
  window.addEventListener(guideChanged, listener);
  return () => {
    window.removeEventListener("popstate", listener);
    window.removeEventListener(guideChanged, listener);
  };
}
const routes = [
  { id: "rail", label: "Suburban train", Icon: TrainFront, steps: ["Chennai suburban network", "Paranur station", "Infosys campus"],
    caption: "Mahindra World City lists Paranur as its suburban rail connection. Check your train and plan the last leg to campus.",
    guide: devCarnival.railTimetable, source: "Southern Railway timetable" },
  { id: "road", label: "Road", Icon: CarFront, steps: ["GST Road / NH 32", "Mahindra World City", "Infosys campus"],
    caption: "Mahindra World City is on GST Road (NH 32). Use the organizer’s campus pin for the final turn.",
    guide: devCarnival.cityGuide, source: "Mahindra World City location guide" },
] as const;

export function DevCarnivalGuide({ posters }: { posters: readonly DevCarnivalPoster[] }) {
  const id = useId();
  const shared = useSyncExternalStore(subscribeGuide, sharedPanel, noSharedPanel);
  const active: Panel = panels.find(panel => panel.id === shared)?.id ?? (posters.length ? "posters" : "venue");
  const [posterIndex, setPosterIndex] = useState(0);
  const [mode, setMode] = useState<RouteMode>("rail");
  const openPoster = useRef<HTMLButtonElement>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  const poster = posters[posterIndex];
  const route = routes.find(item => item.id === mode)!;
  function setActive(panel: Panel) {
    if (panel === active) return;
    const url = new URL(window.location.href);
    url.searchParams.set("devcarnival", panel);
    url.hash = "upcoming";
    window.history.pushState(null, "", url);
    window.dispatchEvent(new Event(guideChanged));
  }
  function tabKeys(event: KeyboardEvent<HTMLButtonElement>, index: number) {
    const next = event.key === "Home" ? 0 : event.key === "End" ? panels.length - 1
      : event.key === "ArrowRight" ? (index + 1) % panels.length
      : event.key === "ArrowLeft" ? (index + panels.length - 1) % panels.length : -1;
    if (next < 0) return;
    event.preventDefault();
    setActive(panels[next].id);
    document.getElementById(id + "-tab-" + panels[next].id)?.focus();
  }

  return <div className={styles.guide} data-dev-guide>
    <header className={styles.hero}>
      <p className={styles.kicker}>AI GEEKS CHENNAI · COMMUNITY PARTNER</p>
      <h2 id="upcoming-title">{devCarnival.name}</h2>
      <div className={styles.facts}>
        <span><CalendarDays size={17} aria-hidden="true" /> {devCarnival.dates}</span>
        <span><MapPin size={17} aria-hidden="true" /> {devCarnival.venue}</span>
      </div>
      <div className={styles.links}>
        <Link className={styles.primary} href="/tickets#devcarnival">See tickets &amp; promo code <ArrowUpRight size={16} aria-hidden="true" /></Link>
        <a className={styles.textLink} href={devCarnival.directions}>Organizer’s map pin</a>
      </div>
    </header>
    <div className={styles.tabs} role="tablist" aria-label="DevCarnival visitor guide">
      {panels.map(({id:panel,title},index)=><button key={panel} id={id+"-tab-"+panel} role="tab" type="button"
        aria-controls={id+"-panel-"+panel} aria-selected={active===panel} tabIndex={active===panel?0:-1}
        onClick={()=>setActive(panel)} onKeyDown={event=>tabKeys(event,index)}>{title}</button>)}
    </div>
    <div id={id+"-panel-posters"} role="tabpanel" aria-labelledby={id+"-tab-posters"} hidden={active!=="posters"} className={styles.panel}>
      {poster ? <div className={styles.posterLayout}>
        <button type="button" ref={openPoster} className={styles.posterImage} onClick={()=>dialog.current?.showModal()} aria-label={"Enlarge " + poster.title}>
          <Image src={poster.src} alt={poster.title} width={poster.width} height={poster.height}
            sizes="(min-width: 768px) 360px, 90vw" /><span><ArrowUpRight size={15} aria-hidden="true" /> Enlarge</span>
        </button>
        <div className={styles.posterDetails}>
          <p className={styles.kicker}>POSTER {posterIndex+1} / {posters.length}</p>
          <h3>{poster.title}</h3>
          <p aria-live="polite">{poster.caption}</p>
          {poster.photoCredit && <p className={styles.small}>Campus inset: <a href={poster.photoCredit.source} className="underline underline-offset-4">{poster.photoCredit.name}</a>, <a href={poster.photoCredit.license} className="underline underline-offset-4">CC BY 2.0</a> (resized).</p>}
          {posters.length > 1 && <div className={styles.posterNav} aria-label="Browse event posters">
            <button type="button" disabled={posterIndex===0} onClick={()=>setPosterIndex(i=>i-1)}><ChevronLeft size={18} aria-hidden="true"/> Previous</button>
            <button type="button" disabled={posterIndex===posters.length-1} onClick={()=>setPosterIndex(i=>i+1)}>Next <ChevronRight size={18} aria-hidden="true"/></button>
          </div>}
          <p className={styles.small}>Use the ticket link for checkout and the venue tab for directions.</p>
        </div>
      </div> : <p>See <a className={styles.textLink} href={devCarnival.source}>DevCarnival’s event page</a> for the latest event artwork.</p>}
    </div>
    <div id={id+"-panel-venue"} role="tabpanel" aria-labelledby={id+"-tab-venue"} hidden={active!=="venue"} className={styles.panel}>
      <p className={styles.kicker}>VENUE GUIDE / CHENGALPATTU</p>
      <h3>Next stop: Mahindra World City</h3>
      <div className={styles.modeGroup} role="group" aria-label="Travel options">
        {routes.map(({id:travel,label,Icon})=><button key={travel} type="button" aria-pressed={mode===travel} onClick={()=>setMode(travel)}><Icon size={18} aria-hidden="true" /> {label}</button>)}
      </div>
      <div data-dev-travel={mode} aria-live="polite">
        <ol className={styles.stops}>{route.steps.map((stop,index)=><li key={stop}><span aria-hidden="true">{index+1}</span>{stop}</li>)}</ol>
        <p>{route.caption}</p>
        <div className={styles.links}>
          <a className={styles.primary} href={devCarnival.directions}>Open organizer’s map pin <ArrowUpRight size={16} aria-hidden="true" /></a>
          <a className={styles.textLink} href={route.guide}>{route.source}</a>
        </div>
      </div>
    </div>
    <div id={id+"-panel-partner"} role="tabpanel" aria-labelledby={id+"-tab-partner"} hidden={active!=="partner"} className={styles.panel}>
      <p className={styles.kicker}>COMMUNITY PARTNER / AI GEEKS CHENNAI</p>
      <h3>Go with the AI Geeks community</h3>
      <p>DevCarnival organizes the festival; AI Geeks Chennai is a community partner. Passes and payments are handled by the organizer on KonfHub.</p>
      <div className={styles.promo}><CopyPromo code={devCarnival.promo} id={id+"-promo"} /></div>
      <div className={styles.links}>
        <a className={styles.primary} href={devCarnival.checkout}>Open organizer checkout <ArrowUpRight size={16} aria-hidden="true" /></a>
        <a className={styles.textLink} href={devCarnival.partnerPage}>See AI Geeks on DevCarnival</a>
        <Link className={styles.textLink} href="/sponsors#festival-title">See festival sponsors</Link>
      </div>
    </div>
    <dialog ref={dialog} className={styles.dialog} aria-label={poster?.title ?? "Event poster"}
      onClose={()=>openPoster.current?.focus()}>
      <button className={styles.close} type="button" onClick={()=>dialog.current?.close()}><X size={18} aria-hidden="true"/> Close poster</button>
      {poster&&<Image src={poster.src} alt={poster.title} width={poster.width} height={poster.height} sizes="(min-width: 768px) 640px, 90vw" />}
    </dialog>
  </div>;
}
