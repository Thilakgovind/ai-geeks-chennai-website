"use client";
import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import { Check, Trophy } from "lucide-react";
import styles from "./DailyLabLobby.module.css";
import { chennaiDay, SCORE_KEY, personalScoreFor } from "./daily-circuit-rules";
import { GIT_RELAY_KEY } from "./git-relay/git-relay-rules";
import { GATE_LAB_KEY } from "./gate-lab/gate-rules";
import { SQL_DETECTIVE_KEY } from "./sql-detective/sql-rules";
import { PACKET_ROUTE_KEY } from "./packet-route/packet-rules";

import { SELECTOR_STUDIO_KEY } from "./selector-studio/selector-rules";



const games = [
  ["Debug Circuit", SCORE_KEY], ["Git Relay", GIT_RELAY_KEY], ["Gate Lab", GATE_LAB_KEY],
  ["SQL Detective", SQL_DETECTIVE_KEY], ["Packet Route", PACKET_ROUTE_KEY], ["CSS Selector Studio", SELECTOR_STUDIO_KEY],
] as const;

type ScoreState = { score: ReturnType<typeof personalScoreFor> | null; available: boolean };
const PracticeScore = createContext<ScoreState>({ score: null, available: true });

export function DailyPracticeProvider({ children }: { children: ReactNode }) {
  const [score,setScore]=useState<ReturnType<typeof personalScoreFor>|null>(null);
  const [available,setAvailable]=useState(true);
  useEffect(()=>{
    function refresh() {
      try { setScore(personalScoreFor(chennaiDay(), games.map(([,key])=>localStorage.getItem(key)))); setAvailable(true); }
      catch { setAvailable(false); }
    }
    refresh();
    const timer=window.setInterval(refresh,15_000);
    window.addEventListener("focus",refresh);
    window.addEventListener("storage",refresh);
    window.addEventListener("aigeeks-game-complete",refresh);
    return()=>{window.clearInterval(timer);window.removeEventListener("focus",refresh);window.removeEventListener("storage",refresh);window.removeEventListener("aigeeks-game-complete",refresh);};
  },[]);
  return <PracticeScore.Provider value={{ score, available }}>{children}</PracticeScore.Provider>;
}

export function DailyPracticeSummary() {
  const { score, available } = useContext(PracticeScore);
  if (!available) return <p className={styles.practiceSummary}>Practice is available, but this browser can't save progress.</p>;
  return <p className={styles.practiceSummary} aria-live="polite" data-daily-practice-summary>
    {score ? `${score.completed} of ${games.length} solved today · this browser` : "Loading today's practice progress."}
  </p>;
}

export function DailyGameStatus({ index }: { index: number }) {
  const { score, available } = useContext(PracticeScore);
  return available && score?.byGame[index]?.completed ? <small className={styles.solved} data-today-solved><Check aria-hidden="true" size={14}/> Solved today</small> : null;
}

export function PersonalScore() {
  const { score, available } = useContext(PracticeScore);
  return <section aria-labelledby="personal-game-score" className="mt-5 rounded-2xl border border-[#91AAD5]/40 bg-[#1C307B]/45 p-4 sm:p-6">
    <p className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#91AAD5]"><Trophy size={17} aria-hidden="true"/> Saved in this browser</p>
    <h2 id="personal-game-score" className="mt-2 text-xl font-bold">Your monthly scoreboard</h2>
    {!available?<p className="mt-2 text-sm">Browser storage is unavailable.</p>:score?<div>
      <p className="mt-2 flex flex-wrap items-baseline gap-x-3 gap-y-1"><span className="text-3xl font-extrabold tabular-nums">{score.points} points</span><span className="text-sm">{score.completed} / {games.length} games completed today</span></p>
      <ul className="mt-3 grid gap-1.5 text-sm sm:grid-cols-2">
        {games.map(([title],i)=><li key={title} className="flex justify-between gap-2 rounded-lg border border-[#91AAD5]/25 px-3 py-2"><span>{title}</span><span className="whitespace-nowrap font-bold tabular-nums">{score.byGame[i].points} pts</span></li>)}
      </ul>
    </div>:<p className="mt-2 text-sm text-[#91AAD5]">Loading saved progress…</p>}
  </section>;
}
