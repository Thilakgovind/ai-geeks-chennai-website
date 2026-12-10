"use client";

import { RankedResult, saveRankProof } from "@/components/DailyRank";
import { useEffect, useRef, useState } from "react";
import { ArrowRight, Check, GitBranch, Play, RotateCcw, X } from "lucide-react";
import { chennaiDay, circuitStats, POINTS_PER_DAY, scoreFrom } from "../daily-circuit-rules";
import { checkRelay, GIT_RELAY_KEY, relayFor } from "./git-relay-rules";

const focus = "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F7EFE1]";
export function GitRelay() {
  const [day, setDay] = useState("");
  const [days, setDays] = useState<string[]>([]);
  const [queue, setQueue] = useState<string[]>([]);
  const [failed, setFailed] = useState(false);
  const [unsaved, setUnsaved] = useState(false);
  const seen = useRef("");
  const temporary = useRef(new Set<string>());

  function refresh() {
    const now = chennaiDay();
    if (seen.current !== now) {
      seen.current = now;
      setDay(now);
      setQueue([]);
      setFailed(false);
    }
    try { setDays([...new Set([...scoreFrom(localStorage.getItem(GIT_RELAY_KEY), now), ...temporary.current])]); }
    catch { setUnsaved(true); }
  }

  useEffect(() => {
    refresh();
    const tick = window.setInterval(refresh, 30_000);
    const sync = (event: StorageEvent) => { if (event.key === GIT_RELAY_KEY || event.key === null) refresh(); };
    window.addEventListener("focus", refresh);
    window.addEventListener("storage", sync);
    return () => {
      window.clearInterval(tick);
      window.removeEventListener("focus", refresh);
      window.removeEventListener("storage", sync);
    };
  }, []);

  if (!day) return <p role="status">Loading today’s relay…</p>;
  const mission = relayFor(day);
  const done = days.includes(day);
  const stats = circuitStats(days, day);
  const dateLabel = new Intl.DateTimeFormat("en-IN", { dateStyle: "full", timeZone: "Asia/Kolkata" }).format(new Date(day + "T00:00:00Z"));
  function run() {
    if (chennaiDay() !== day) { refresh(); return; }
    if (done) return;
    const passed = checkRelay(mission, queue);
    setFailed(!passed);
    if (!passed) return;
      saveRankProof("git-relay",day,queue);
    try {
      const latest = scoreFrom(localStorage.getItem(GIT_RELAY_KEY), day);
      const next = [...new Set([...days, ...latest, day])].sort();
      localStorage.setItem(GIT_RELAY_KEY, JSON.stringify(next));
      setDays(next);
    } catch {
      temporary.current.add(day);
      setDays(previous => [...new Set([...previous, day])]);
      setUnsaved(true);
    }
  }

  return <div className="space-y-4">
    <div className="grid grid-cols-2 gap-3">
      <div className="rounded-2xl border border-[#91AAD5]/35 bg-[#1C307B]/45 p-4"><p className="text-sm">Current streak</p><p className="mt-1 text-xl font-extrabold">{stats.streak} {stats.streak === 1 ? "day" : "days"}</p></div>
      <div className="rounded-2xl border border-[#91AAD5]/35 bg-[#1C307B]/45 p-4"><p className="text-sm">This month</p><p className="mt-1 text-xl font-extrabold">{stats.points} points</p></div>
    </div>
    <article className="rounded-3xl border border-[#91AAD5]/40 bg-[#090D26]/90 p-4 sm:p-7">
      <p className="flex items-center gap-2 text-sm font-semibold text-[#91AAD5]"><GitBranch size={16} aria-hidden="true" /> <time dateTime={day}>{dateLabel}</time> · IST</p>
      <h2 className="mt-3 text-2xl font-bold sm:text-3xl">{mission.name}</h2>
      <p className="mt-2 max-w-[65ch] leading-relaxed">{mission.task}</p>
      {done ? <div role="status" className="mt-5 rounded-xl border border-[#91AAD5]/60 bg-[#1C307B]/60 p-4">
        <p className="flex items-center gap-2 font-bold"><Check size={18} aria-hidden="true" /> Today’s relay is complete. +{POINTS_PER_DAY} points.</p>
        <p className="mt-2">{mission.lesson}</p>
        <p className="mt-2 text-sm">The next relay opens at midnight in Chennai.</p>
      </div> : <>
        <h3 className="mt-5 font-bold">Choose {mission.target.length} commands in order</h3>
        <ul className="mt-2 grid gap-2 sm:grid-cols-2">
          {mission.cards.map(card => {
            const used = queue.includes(card.id);
            return <li key={card.id}><button type="button" disabled={used || queue.length >= mission.target.length}
              className={"block h-full min-h-14 w-full rounded-xl border border-[#91AAD5]/35 bg-[#1C307B]/40 p-3 text-left hover:bg-[#1C307B]/75 disabled:opacity-40 " + focus}
              onClick={() => { setQueue(current => [...current, card.id]); setFailed(false); }}>
              <code className="block break-words text-sm font-bold">{card.command}</code><span className="mt-1 block text-xs text-[#F7EFE1]">{card.detail}</span>
            </button></li>;
          })}
        </ul>
        <h3 className="mt-5 font-bold">Your command sequence</h3>
        <ol className="mt-2 space-y-2" aria-live="polite">
          {Array.from({ length: mission.target.length }, (_, i) => {
            const card = mission.cards.find(candidate => candidate.id === queue[i]);
            return <li key={i} className="flex min-h-11 items-center gap-2 rounded-lg border border-[#91AAD5]/35 bg-[#1C307B]/25 px-2.5 sm:px-3">
              <span className="min-w-6 font-bold tabular-nums text-[#91AAD5]">{i + 1}.</span>
              <ArrowRight className="hidden shrink-0 text-[#91AAD5] sm:block" size={15} aria-hidden="true" />
              {card ? <><code className="min-w-0 flex-1 break-words text-sm">{card.command}</code>
                <button type="button" aria-label={"Remove step " + (i + 1)} className={"inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full hover:bg-[#931732]/70 " + focus}
                  onClick={() => { setQueue(current => current.filter((_, index) => i !== index)); setFailed(false); }}><X size={17} aria-hidden="true" /></button></>
                : <span className="text-sm text-[#91AAD5]">Choose a command</span>}
            </li>;
          })}
        </ol>
        <div className="mt-4 flex flex-wrap gap-3">
          <button type="button" disabled={queue.length !== mission.target.length} onClick={run} className={"inline-flex min-h-12 items-center gap-2 rounded-full border border-[#F7EFE1]/45 bg-[#931732] px-5 font-bold hover:bg-[#B90122] disabled:opacity-50 " + focus}><Play size={16} aria-hidden="true" /> Check sequence</button>
          <button type="button" disabled={queue.length === 0} onClick={() => { setQueue([]); setFailed(false); }} className={"inline-flex min-h-12 items-center gap-2 rounded-full border border-[#91AAD5]/35 px-5 font-bold hover:bg-[#1C307B]/80 disabled:opacity-50 " + focus}><RotateCcw size={16} aria-hidden="true" /> Reset</button>
        </div>
        {failed && <p role="status" className="mt-4 rounded-lg border border-[#931732] bg-[#340A17] p-3">That sequence doesn’t match the goal yet. Remove or reset steps and try again.</p>}
      </>}
    </article>
    <p className="text-sm text-[#91AAD5]">This is a simulation; no Git commands are executed. Progress is saved only in this browser. No public rankings or prizes.</p>
    {unsaved && <p role="status" className="text-sm">Browser storage is unavailable. Progress may reset after refresh.</p>}
  <RankedResult game="git-relay" day={day} />
    </div>;
}
