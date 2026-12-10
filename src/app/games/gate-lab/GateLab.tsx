"use client";

import { RankedResult, saveRankProof } from "@/components/DailyRank";
import { useEffect, useRef, useState } from "react";
import { Check, CircuitBoard, Play, X } from "lucide-react";
import { chennaiDay, circuitStats, scoreFrom, POINTS_PER_DAY } from "../daily-circuit-rules";
import { gates, gatePuzzleFor, testCircuit, GATE_LAB_KEY, type Gate } from "./gate-rules";

const focus = "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F7EFE1]";
export function GateLab() {
  const [day, setDay] = useState("");
  const [days, setDays] = useState<string[]>([]);
  const [g1, setG1] = useState<Gate | "">("");
  const [g2, setG2] = useState<Gate | "">("");
  const [checks, setChecks] = useState<ReturnType<typeof testCircuit> | null>(null);
  const [unsaved, setUnsaved] = useState(false);
  const seen = useRef("");
  const temporary = useRef(new Set<string>());

  function refresh() {
    const now = chennaiDay();
    if (seen.current !== now) {
      seen.current = now;
      setDay(now);
      setG1(""); setG2(""); setChecks(null);
    }
    try { setDays([...new Set([...scoreFrom(localStorage.getItem(GATE_LAB_KEY), now), ...temporary.current])]); }
    catch { setUnsaved(true); }
  }
  useEffect(() => {
    refresh();
    const timer = window.setInterval(refresh, 30_000);
    const sync = (event: StorageEvent) => { if (event.key === GATE_LAB_KEY || event.key === null) refresh(); };
    window.addEventListener("focus", refresh);
    window.addEventListener("storage", sync);
    return () => {
      window.clearInterval(timer);
      window.removeEventListener("focus", refresh);
      window.removeEventListener("storage", sync);
    };
  }, []);

  if (!day) return <p role="status">Loading today’s gate lab…</p>;
  const rows = gatePuzzleFor(day);
  const stats = circuitStats(days, day);
  const done = days.includes(day);
  const passes = checks?.filter(row => row.passed).length ?? 0;
  const dateLabel = new Intl.DateTimeFormat("en-IN", { dateStyle: "full", timeZone: "Asia/Kolkata" }).format(new Date(day + "T00:00:00Z"));

  function run(event: React.FormEvent) {
    event.preventDefault();
    if (chennaiDay() !== day) { refresh(); return; }
    if (!g1 || !g2 || done) return;
    const result = testCircuit(rows, g1, g2);
    setChecks(result);
    if (!result.every(row => row.passed)) return;
      saveRankProof("gate-lab",day,[g1,g2]);
    try {
      const latest = scoreFrom(localStorage.getItem(GATE_LAB_KEY), day);
      const next = [...new Set([...days, ...latest, day])].sort();
      localStorage.setItem(GATE_LAB_KEY, JSON.stringify(next));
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
    <form onSubmit={run} className="rounded-3xl border border-[#91AAD5]/40 bg-[#090D26]/90 p-4 sm:p-7">
      <p className="flex items-center gap-2 text-sm font-semibold text-[#91AAD5]"><CircuitBoard size={16} aria-hidden="true" /> <time dateTime={day}>{dateLabel}</time> · IST</p>
      <h2 className="mt-3 text-2xl font-bold">Build the circuit</h2>
      <p className="mt-2 max-w-[65ch] leading-relaxed">Gate 1 reads A and B. Gate 2 combines that result with C. Choose both gates so the final output matches all eight rows.</p>
      <div className="mt-5 grid items-start gap-5 sm:grid-cols-[1fr_1fr]">
        <div className="min-w-0">
          <div className="rounded-xl border border-[#91AAD5]/45 bg-[#1C307B]/45 p-3 text-sm sm:p-4">
            <p className="font-semibold">A and B → Gate 1</p>
            <p className="mt-2 font-semibold">Gate 1 output and C → Gate 2</p>
          </div>
          {!done && <div className="mt-4 grid grid-cols-2 gap-2">
            <label className="block text-sm font-bold">Gate 1
              <select className={"mt-1 min-h-12 w-full rounded-xl border border-[#91AAD5]/50 bg-[#1C307B] px-2 text-[#F7EFE1] " + focus}
                value={g1} onChange={e => {setG1(e.target.value as Gate | ""); setChecks(null);}}>
                <option value="">Choose</option>{gates.map(value => <option key={value}>{value}</option>)}
              </select>
            </label>
            <label className="block text-sm font-bold">Gate 2
              <select className={"mt-1 min-h-12 w-full rounded-xl border border-[#91AAD5]/50 bg-[#1C307B] px-2 text-[#F7EFE1] " + focus}
                value={g2} onChange={e => {setG2(e.target.value as Gate | ""); setChecks(null);}}>
                <option value="">Choose</option>{gates.map(value => <option key={value}>{value}</option>)}
              </select>
            </label>
          </div>}
          {done ? <div role="status" className="mt-4 rounded-xl border border-[#91AAD5]/60 bg-[#1C307B]/65 p-3">
            <p className="flex items-center gap-2 font-bold"><Check size={17} aria-hidden="true" /> Circuit complete. +{POINTS_PER_DAY} points.</p>
            {g1 && g2 && <p className="mt-1 text-sm">Gate 1: {g1}. Gate 2: {g2}.</p>}
            <p className="mt-1 text-sm">The next lab unlocks at midnight in Chennai.</p>
          </div> : <button type="submit" disabled={!g1 || !g2}
            className={"mt-4 inline-flex min-h-12 items-center gap-2 rounded-full border border-[#F7EFE1]/45 bg-[#931732] px-5 font-bold hover:bg-[#B90122] disabled:opacity-50 " + focus}><Play size={16} aria-hidden="true" /> Test circuit</button>}
          {!done && checks && <p role="status" className="mt-3 rounded-lg border border-[#931732] bg-[#340A17] p-3 text-sm">{passes} of 8 rows match. Try a different pair of gates.</p>}
          {!done && <details className="mt-4 rounded-xl border border-[#91AAD5]/35 p-3 text-sm"><summary className={"cursor-pointer font-bold " + focus}>Gate reference</summary>
            <ul className="mt-2 list-disc space-y-1 pl-5"><li>AND: 1 only when both inputs are 1.</li><li>OR: 1 when either input or both inputs are 1.</li><li>XOR: 1 when exactly one input is 1.</li></ul>
          </details>}
        </div>
        <div className="overflow-hidden rounded-xl border border-[#91AAD5]/45 bg-[#1C307B]/25">
          <table className="w-full table-fixed text-center text-xs tabular-nums sm:text-sm">
            <caption className="bg-[#1C307B]/65 p-3 text-left font-bold">Truth table</caption>
            <thead className="border-b border-[#91AAD5]/45"><tr>
              {["A", "B", "C", "Target", ...(checks ? ["Yours"] : [])].map(label => <th key={label} scope="col" className="py-2 font-bold">{label}</th>)}
            </tr></thead>
            <tbody>{rows.map(({a,b,c,expected}, i) => <tr key={i} className="border-b border-[#91AAD5]/20 last:border-none">
              {[a,b,c,expected].map((value,j) => <td key={j} className={"py-2.5 " + (j === 3 ? "font-bold text-[#F7EFE1]" : "")}>{value}</td>)}
              {checks && <td className={"py-2.5 font-bold " + (checks[i].passed ? "bg-[#2F53A3]/65" : "bg-[#931732]/65")}>
                <span className="inline-flex items-center justify-center gap-1">{checks[i].actual}{checks[i].passed ? <Check size={12} aria-hidden="true" /> : <X size={12} aria-hidden="true" />}<span className="sr-only">{checks[i].passed ? "matches target" : "does not match target"}</span></span>
              </td>}
            </tr>)}</tbody>
          </table>
        </div>
      </div>
    </form>
    <p className="text-sm text-[#91AAD5]">Progress is saved only in this browser. No public rankings or prizes.</p>
    {unsaved && <p role="status" className="text-sm">Browser storage is unavailable. Progress may reset after refresh.</p>}
  <RankedResult game="gate-lab" day={day} />
    </div>;
}
