"use client";

import { RankedResult, saveRankProof } from "@/components/DailyRank";
import { useEffect, useRef, useState } from "react";
import { CalendarDays, Check, CircuitBoard, Code2, Flame, Play, Trophy, X } from "lucide-react";
import { chennaiDay, circuitFor, circuitStats, POINTS_PER_DAY, runCircuit, SCORE_KEY, scoreFrom } from "./daily-circuit-rules";

export function DailyCircuit() {
  const [day, setDay] = useState("");
  const [completed, setCompleted] = useState<string[]>([]);
  const [selected, setSelected] = useState<number | null>(null);
  const [results, setResults] = useState<ReturnType<typeof runCircuit>>(null);
  const [saveError, setSaveError] = useState(false);
  const temporaryDays = useRef(new Set<string>());
  const activeDay = useRef("");

  useEffect(() => {

    function read() {
      const now = chennaiDay();
      if (now !== activeDay.current) {
        activeDay.current = now;
        setDay(now);
        setSelected(null);
        setResults(null);
      }
      try { setCompleted([...new Set([...scoreFrom(localStorage.getItem(SCORE_KEY), now), ...temporaryDays.current])]); }
      catch { setSaveError(true); }
    }
    const sync = (event: StorageEvent) => { if (event.key === SCORE_KEY || event.key === null) read(); };
    read();
    const interval = window.setInterval(read, 1000 * 30);
    window.addEventListener("focus", read);
    window.addEventListener("storage", sync);
    return () => {
      window.clearInterval(interval);
      window.removeEventListener("focus", read);
      window.removeEventListener("storage", sync);
    };
  }, []);

  if (!day) return <div className="rounded-2xl border border-[#91AAD5]/25 p-6 text-[#91AAD5]" role="status">Loading the Chennai daily circuit…</div>;
  const circuit = circuitFor(day);
  const done = completed.includes(day);
  const { streak, points } = circuitStats(completed, day);
  const dateLabel = new Intl.DateTimeFormat("en-IN", { dateStyle: "full", timeZone: "Asia/Kolkata" }).format(new Date(day + "T00:00:00Z"));

  function submit(event: React.FormEvent) {
    event.preventDefault();
    if (selected === null || done) return;
    const actualDay = chennaiDay();
    if (actualDay !== day) {
      activeDay.current = actualDay;
      setDay(actualDay);
      setSelected(null);
      setResults(null);
      return;
    }
    const checks = runCircuit(circuit, selected);
    setResults(checks);
    if (checks?.every(item => item.passed)) {
      saveRankProof("debug-circuit",day,selected);
      try {
        const latest = scoreFrom(localStorage.getItem(SCORE_KEY), day);
        const next = [...new Set([...completed, ...latest, day])].sort();
        localStorage.setItem(SCORE_KEY, JSON.stringify(next));
        window.dispatchEvent(new Event("aigeeks-game-complete"));
        setCompleted(next);
      } catch {
        setSaveError(true);
        temporaryDays.current.add(day);
        setCompleted(previous => [...new Set([...previous, day])]);
      }
    }
  }

  return (
    <div className="space-y-5">
      <div className="grid grid-cols-2 gap-3">
        <div className="rounded-2xl border border-[#91AAD5]/35 bg-[#1C307B]/45 px-4 py-3 sm:px-6">
          <p className="flex items-center gap-2 text-sm font-medium text-[#F7EFE1]"><Flame size={17} aria-hidden="true" /> Current streak</p>
          <p className="mt-1 text-2xl font-extrabold tabular-nums">{streak} {streak === 1 ? "day" : "days"}</p>
        </div>
        <div className="rounded-2xl border border-[#91AAD5]/35 bg-[#1C307B]/45 px-4 py-3 sm:px-6">
          <p className="flex items-center gap-2 text-sm font-medium text-[#F7EFE1]"><Trophy size={17} aria-hidden="true" /> This month</p>
          <p className="mt-1 text-2xl font-extrabold tabular-nums">{points} points</p>
        </div>
      </div>

      <form onSubmit={submit} className="min-w-0 rounded-3xl border border-[#91AAD5]/40 bg-[#090D26]/90 p-4 shadow-2xl shadow-black/35 sm:p-7">
        <div className="flex flex-wrap items-center justify-between gap-2 text-sm">
          <p className="flex items-center gap-2 text-[#91AAD5]"><CalendarDays size={16} aria-hidden="true" /><time dateTime={day}>{dateLabel}</time><span>· IST</span></p>
          <p className="flex items-center gap-1.5 rounded-full border border-[#91AAD5]/40 bg-[#1C307B]/55 px-3 py-1 font-semibold"><Code2 size={14} aria-hidden="true" /> JavaScript · {circuit.label}</p>
        </div>
        <h2 className="mt-5 text-2xl font-bold sm:text-3xl">Patch the broken line</h2>
        <p className="mt-2 max-w-[64ch] leading-relaxed">{circuit.mission}</p>
        <div className="mt-4 rounded-xl border border-[#931732]/75 bg-[#340A17] p-3 sm:p-4">
          <p className="mb-1 text-xs font-bold uppercase tracking-wider text-[#F7EFE1]">Current code</p>
          <code className="block whitespace-pre-wrap break-words text-sm font-medium text-[#F7EFE1]">{circuit.broken}</code>
        </div>

        <p className="mt-4 rounded-lg border border-[#91AAD5]/25 bg-[#1C307B]/25 px-3 py-2 text-sm">
          Example: <code>{JSON.stringify(circuit.checks[0].input)}</code> should return <code>{JSON.stringify(circuit.checks[0].expected)}</code>.
        </p>

        {!done && <fieldset className="mt-5 space-y-2">
          <legend className="mb-2 text-sm font-bold">Choose a replacement</legend>
          {circuit.choices.map((choice, index) => (
            <label key={choice.code} htmlFor={"patch-" + index} className={"flex cursor-pointer items-start gap-3 rounded-xl border px-3 py-3.5 text-sm " +
              (selected === index ? "border-[#91AAD5] bg-[#1C307B]/80" : "border-[#91AAD5]/30 bg-[#1C307B]/30 hover:bg-[#1C307B]/55")}>
              <input type="radio" name="patch" id={"patch-" + index} value={index} checked={selected === index} onChange={() => { setSelected(index); setResults(null); }}
                className="mt-0.5 h-4 w-4 shrink-0 accent-[#91AAD5] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F7EFE1]" />
              <code className="min-w-0 break-words">{choice.code}</code>
            </label>
          ))}
        </fieldset>}

        {done ? <div className="mt-5 rounded-xl border border-[#91AAD5]/60 bg-[#1C307B]/55 px-4 py-3" role="status">
          <p className="flex items-center gap-2 font-bold"><Check size={19} aria-hidden="true" /> Today’s circuit is complete. +{POINTS_PER_DAY} points.</p>
          <p className="mt-2 text-sm">{circuit.explanation} A new puzzle opens at midnight in Chennai.</p>
        </div> : <button type="submit" disabled={selected === null}
          className="mt-5 inline-flex min-h-12 items-center gap-2 rounded-full border border-[#F7EFE1]/50 bg-[#931732] px-5 font-bold text-[#F7EFE1] hover:bg-[#B90122] focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-[#F7EFE1] disabled:cursor-not-allowed disabled:opacity-50">
          <Play size={16} aria-hidden="true" /> Run 3 tests
        </button>}

        <div aria-live="polite" aria-atomic="true">
          {results && (
            <div className="mt-5 border-t border-[#91AAD5]/25 pt-4">
              <h3 className="font-bold">{results.filter(test => test.passed).length} of {results.length} tests passed</h3>
              {results.some(test => !test.passed) && <p className="mt-1 text-sm text-[#F7EFE1]">Check the failed inputs and try another patch.</p>}
              <ul className="mt-3 grid gap-2 sm:grid-cols-3">
                {results.map((test, i) => <li key={i} className={"min-w-0 rounded-lg border px-3 py-2 text-sm " + (test.passed ? "border-[#91AAD5]/60 bg-[#1C307B]/60" : "border-[#931732] bg-[#340A17]")}>
                  <p className="flex items-center gap-1.5 font-bold">{test.passed ? <Check size={14} aria-hidden="true" /> : <X size={14} aria-hidden="true" />} Test {i + 1}: {test.passed ? "Pass" : "Fail"}</p>
                  <p className="mt-1 break-words">Input: <code>{JSON.stringify(test.input)}</code></p>
                  <p className="break-words">Expected: <code>{JSON.stringify(test.expected)}</code></p>
                  <p className="break-words">Actual: <code>{JSON.stringify(test.actual)}</code></p>
                </li>)}
              </ul>
            </div>
          )}
        </div>

        {saveError && <p role="status" className="mt-4 text-sm">Browser storage is unavailable. Progress may reset after refresh.</p>}
      </form>

      <div className="rounded-2xl border border-[#91AAD5]/30 bg-[#1C307B]/25 px-4 py-4 text-sm sm:px-6">
        <h2 className="flex items-center gap-2 text-base font-bold"><CircuitBoard size={17} aria-hidden="true" /> Awards &amp; goodies</h2>
        <p className="mt-1">No prizes have been announced for this challenge.</p>
        <p className="mt-2 text-[#91AAD5]">Points and streaks are saved only in this browser. There’s no public leaderboard for this game yet.</p>
      </div>
    <RankedResult game="debug-circuit" day={day} />
    </div>
  );
}
