"use client";

import { useRef, useState, useSyncExternalStore } from "react";
import Image from "next/image";
import Link from "next/link";
import type { CommunitySession } from "@/data/community-archive/speakers";

export type PastProgram = {
  id: number;
  slug: string;
  name: string;
  date: string | null;
  venue: string | null;
  source: string;
  sourceLabel: string;
  orderLabel: string;
  sessions: (CommunitySession & { label?: string; time?: string })[];
};

const glass = "rounded-xl border border-[#A5B4E3]/35 bg-[#121A38]";
const interaction = "focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-300";
export function ArchiveIcon({ kind }: { kind: "speaker" | "calendar" | "photo" }) {
  return <span className={`inline-grid size-10 shrink-0 place-items-center border-white/25 text-sky-100 backdrop-blur-sm ${glass}`} aria-hidden="true">
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" className="size-5">
      {kind === "speaker" ? <><rect x="9" y="3" width="6" height="12" rx="3" /><path d="M5 11a7 7 0 0 0 14 0M12 18v3m-3 0h6" /></> :
      kind === "calendar" ? <><rect x="4" y="6" width="16" height="14" rx="2" /><path d="M8 4v4m8-4v4M4 10h16m-12 4h2m4 0h2m-8 3h2" /></> :
      <><rect x="3" y="5" width="18" height="14" rx="2" /><circle cx="8" cy="10" r="1" /><path d="m21 16-5-5-6 7" /></>}
    </svg>
  </span>;
}

const storageKey = "aig.archive.saved-sessions.v1";
const changed = "aig-agenda-saved";
const blank=()=>"[]";
function readSaved() {
  try { return localStorage.getItem(storageKey) || blank(); } catch { return blank(); }
}
function subscribeSaved(listener: () => void) {
  window.addEventListener(changed, listener);
  window.addEventListener("storage", listener);
  return () => { window.removeEventListener(changed,listener); window.removeEventListener("storage",listener); };
}
function names(raw: string): string[] {
  try { const data: unknown=JSON.parse(raw); return Array.isArray(data) ? data.filter((entry): entry is string => typeof entry==="string") : []; } catch { return []; }
}

const programChanged = "aig-agenda-program";
const readProgram = () => new URLSearchParams(window.location.search).get("event") ?? "";
const firstProgram = () => "";
function subscribeProgram(listener: () => void) {
  window.addEventListener("popstate", listener);
  window.addEventListener(programChanged, listener);
  return () => {
    window.removeEventListener("popstate", listener);
    window.removeEventListener(programChanged, listener);
  };
}
export function CommunitySpeakerAgenda({ programs }: { programs: PastProgram[] }) {
  const slug = useSyncExternalStore(subscribeProgram, readProgram, firstProgram);
  const selected = programs.find(program => program.slug === slug)?.id ?? programs[0]?.id;
  function setSelected(id: number) {
    const program = programs.find(program => program.id === id);
    if (!program || readProgram() === program.slug) return;
    const url = new URL(window.location.href);
    url.searchParams.set("event", program.slug);
    window.history.pushState(null, "", url);
    window.dispatchEvent(new Event(programChanged));
  }
  const [view, setView] = useState<"all"|"timed"|"saved">("all");
  const [flash, setFlash] = useState("");
  const programTitle = useRef<HTMLHeadingElement>(null);
  const keys = new Set(names(useSyncExternalStore(subscribeSaved,readSaved,blank)));
  const savedPrograms = programs.flatMap(program => {
    const count = program.sessions.filter((_, index) => keys.has(program.id + ":" + index)).length;
    return count ? [{ id: program.id, name: program.name, count }] : [];
  });
  const savedCount = savedPrograms.reduce((total, program) => total + program.count, 0);
  const current = programs.find(program => program.id === selected);
  if (!current) return null;
  const rows = current.sessions.map((session,index)=>({session,index,key:current.id+":"+index}))
    .filter(({session,key})=>view==="all" || (view==="timed" ? Boolean(session.time) : keys.has(key)));
  function toggle(key: string) {
    const updated = new Set(names(readSaved()));
    if(updated.has(key)) updated.delete(key); else updated.add(key);
    try { localStorage.setItem(storageKey, JSON.stringify([...updated])); window.dispatchEvent(new Event(changed)); setFlash(""); }
    catch { setFlash("This browser isn't allowing saved sessions."); }
  }
  return (
    <div className="mt-7 grid gap-5 lg:grid-cols-[16rem_1fr]">
      <aside className={`self-start p-4 ${glass}`}>
        <label htmlFor="agenda-event-picker" className="mb-3 flex items-center gap-3 font-bold"><ArchiveIcon kind="calendar" /> Browse past events</label>
        <select id="agenda-event-picker" value={selected} onChange={event => { setSelected(Number(event.target.value)); setView("all"); }} className={`w-full rounded-xl border border-sky-200/30 bg-[#08182a] p-2 text-sm text-white ${interaction}`}>
          {programs.map(program => <option key={program.id} value={program.id}>{program.name}</option>)}
        </select>
        <div className="mt-5 border-t border-sky-200/20 pt-4" data-saved-agenda>
          <h2 className="text-sm font-bold">Saved across events</h2>
          <p className="mt-1 text-xs text-slate-300" aria-live="polite">
            {savedCount ? `${savedCount} saved on this device` : "Save a session to find it here later."}
          </p>
          {savedPrograms.length > 0 && <ul className="mt-2 space-y-1">
            {savedPrograms.map(program => <li key={program.id}>
              <button type="button" data-saved-program={program.id}
                aria-current={program.id === selected && view === "saved" ? "true" : undefined}
                className={`flex min-h-11 w-full items-center justify-between gap-2 rounded-lg border border-sky-200/25 px-2.5 py-2 text-left text-sm text-sky-100 aria-current:bg-[#20345C] ${interaction}`}
                onClick={() => {
                  setSelected(program.id);
                  setView("saved");
                  requestAnimationFrame(() => {
                    programTitle.current?.focus({ preventScroll: true });
                    programTitle.current?.scrollIntoView({ block: "start", behavior: "instant" });
                  });
                }}>
                <span>{program.name}</span><span aria-label={`${program.count} saved sessions`} className="tabular-nums">{program.count}</span>
              </button>
            </li>)}
          </ul>}
        </div>
      </aside>
      <section aria-labelledby="agenda-current-title" className={`p-4 sm:p-7 ${glass}`}>
        <div aria-live="polite">
          <p className="text-sm text-sky-200">{[current.date && new Intl.DateTimeFormat("en-IN",{dateStyle:"medium",timeZone:"UTC"}).format(new Date(current.date+"T00:00:00Z")), current.venue].filter(Boolean).join(" · ")}</p>
          <h2 id="agenda-current-title" ref={programTitle} tabIndex={-1} className="mt-1 scroll-mt-24 text-2xl font-bold sm:text-3xl">{current.name}</h2>
          <p className="mt-2 text-sm text-slate-300">{current.orderLabel}</p>
        </div>
        <div aria-label="Session filter" className="mt-4 flex flex-wrap gap-2">
          {([["all","All sessions"],["timed","With documented times"],["saved","Saved on this device"]] as const).map(([mode,label])=>
            <button type="button" key={mode} aria-pressed={view===mode} onClick={()=>setView(mode)}
              className={`rounded-lg border border-sky-200/30 px-3 py-2 text-sm aria-pressed:bg-[#F7EFE1] aria-pressed:text-[#090D26] ${interaction}`}>{label}</button>)}
        </div>
        {flash && <p role="status" className="mt-2 text-sm text-sky-200">{flash}</p>}
        {!rows.length && <p className="mt-5 text-sm text-slate-300">{view==="saved" ? "No saved sessions for this event." : "Individual start times aren't documented for this event."}</p>}
        <ol className="mt-5 space-y-2">
          {rows.map(({session,index,key}) => (
            <li key={index} className="overflow-hidden rounded-xl border border-sky-200/15 bg-[#08182a]">
              <details className="group">
                <summary className={`flex cursor-pointer list-none items-center gap-3 p-3 [&::-webkit-details-marker]:hidden ${interaction}`}>
                  <span className="min-w-[4rem] shrink-0 border-r border-[#A5B4E3]/30 pr-2 text-xs font-bold tabular-nums text-[#D2DAFC] sm:min-w-[6.5rem]">
                    {session.time||<span aria-label="Time not published">—</span>}
                  </span>
                  <span className="min-w-0 flex-1 font-semibold">{session.topic ?? session.label ?? "Workshop speakers"}</span>
                  <span aria-hidden="true" className="pr-2 text-[#D2DAFC] group-open:rotate-180">⌄</span>
                </summary>
                <div className="border-t border-sky-300/15 p-4 text-sm text-slate-200">
                  {session.speakers.length > 0 ? <p>{session.speakers.join(" • ")}</p> : <p>Community activity</p>}
                  {session.photo && <div className="relative mt-3 aspect-video max-w-lg overflow-hidden rounded-xl bg-[#071323]"><Image src={session.photo} alt={session.photoAlt ?? ""} fill className="object-contain" sizes="(max-width: 640px) 100vw, 32rem" /></div>}
                </div>
              </details>
              <button type="button" aria-pressed={keys.has(key)} aria-label={(keys.has(key)?"Remove saved session: ":"Save session: ")+(session.topic ?? session.label ?? "Workshop speakers")}
                onClick={()=>toggle(key)} className={`ml-3 mb-3 rounded-md border border-sky-200/30 px-3 py-1.5 text-xs text-sky-100 ${interaction}`}>
                {keys.has(key) ? "Saved" : "Save session"}
              </button>
            </li>
          ))}
        </ol>
        <div className="mt-5 flex flex-wrap gap-5 text-sm font-semibold text-sky-200">
          <a href={current.source} className="underline">{current.sourceLabel}</a>
          <Link href={`/community-speakers#${current.slug}`} className="underline">See speakers</Link>
          <Link href={`/events/${current.slug}`} className="underline">See event photos</Link>
        </div>
      </section>
    </div>
  );
}
