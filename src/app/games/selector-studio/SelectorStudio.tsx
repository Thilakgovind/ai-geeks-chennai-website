"use client";
import { useEffect,useRef,useState } from "react";
import { CalendarDays,Check,Search } from "lucide-react";
import { chennaiDay,circuitStats,POINTS_PER_DAY,scoreFrom } from "../daily-circuit-rules";
import { selectorFor,checkSelector,SAMPLE_HTML,SELECTOR_STUDIO_KEY } from "./selector-rules";

const focus = "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F7EFE1]";
export function SelectorStudio(){
  const [day,setDay]=useState("");
  const [days,setDays]=useState<string[]>([]);
  const [choice,setChoice]=useState<number|null>(null);
  const [result,setResult]=useState<ReturnType<typeof checkSelector>>(null);
  const [unsaved,setUnsaved]=useState(false);
  const lastDay=useRef("");
  const temporary=useRef(new Set<string>());
  function sync(){
    const now=chennaiDay();
    if(lastDay.current!==now){lastDay.current=now;setDay(now);setChoice(null);setResult(null);}
    try{setDays([...new Set([...scoreFrom(localStorage.getItem(SELECTOR_STUDIO_KEY),now),...temporary.current])]);}
    catch{setUnsaved(true);}
  }
  useEffect(()=>{
    sync();
    const listener=(e:StorageEvent)=>{if(e.key===SELECTOR_STUDIO_KEY||e.key===null)sync();};
    const timer=window.setInterval(sync,30_000);
    window.addEventListener("focus",sync);window.addEventListener("storage",listener);
    return()=>{window.clearInterval(timer);window.removeEventListener("focus",sync);window.removeEventListener("storage",listener);};
  },[]);
  if(!day)return <p role="status">Loading today’s SQL case…</p>;
  const puzzle=selectorFor(day);
  const done=days.includes(day);
  const stats=circuitStats(days,day);
  const date=new Intl.DateTimeFormat("en-IN",{dateStyle:"full",timeZone:"Asia/Kolkata"}).format(new Date(day+"T00:00:00Z"));
  function submit(e:React.FormEvent){
    e.preventDefault();
    if(chennaiDay()!==day){sync();return;}
    if(choice===null||done)return;
    const current=checkSelector(day,choice,document);
    setResult(current);
    if(!current?.passed)return;
    try{
      const latest=scoreFrom(localStorage.getItem(SELECTOR_STUDIO_KEY),day);
      const next=[...new Set([...days,...latest,day])].sort();
      localStorage.setItem(SELECTOR_STUDIO_KEY,JSON.stringify(next));setDays(next);
    }catch{temporary.current.add(day);setDays(previous=>[...new Set([...previous,day])]);setUnsaved(true);}
  }
  return <div className="space-y-4">
    <div className="grid grid-cols-2 gap-3">
      <div className="rounded-2xl border border-[#91AAD5]/35 bg-[#1C307B]/45 p-4"><p className="text-sm">Current streak</p><p className="text-xl font-bold">{stats.streak} {stats.streak===1?"day":"days"}</p></div>
      <div className="rounded-2xl border border-[#91AAD5]/35 bg-[#1C307B]/45 p-4"><p className="text-sm">This month</p><p className="text-xl font-bold">{stats.points} points</p></div>
    </div>
    <form onSubmit={submit} className="min-w-0 rounded-3xl border border-[#91AAD5]/40 bg-[#090D26]/90 p-4 sm:p-7">
      <p className="flex items-center gap-2 text-sm font-semibold text-[#91AAD5]"><CalendarDays size={16} aria-hidden="true"/><time dateTime={day}>{date}</time> · IST</p>
      <h2 className="mt-4 text-2xl font-bold">Match the requested elements</h2>
      <p className="mt-2 leading-relaxed">{puzzle.goal}</p>
      <p className="mt-2 text-sm text-[#91AAD5]">Target IDs: <code>{puzzle.target.map(id=>"#"+id).join(", ")}</code></p>
      <pre aria-label="Example HTML" tabIndex={0} className={"mt-4 max-w-full overflow-x-auto rounded-xl border border-[#91AAD5]/40 bg-[#1C307B]/25 p-3 text-xs sm:p-4 sm:text-sm "+focus}><code>{SAMPLE_HTML}</code></pre>
      {!done && <fieldset className="mt-5 space-y-2">
        <legend className="mb-2 text-sm font-bold">Complete <code>SELECT id FROM projects WHERE …</code></legend>
        {puzzle.options.map((item,i)=><label key={item} className={"flex cursor-pointer items-start gap-3 rounded-xl border p-3 text-sm "+(choice===i?"border-[#91AAD5] bg-[#1C307B]/80":"border-[#91AAD5]/30 bg-[#1C307B]/30 hover:bg-[#1C307B]/55")}>
          <input type="radio" name="css-selector" checked={choice===i} onChange={()=>{setChoice(i);setResult(null);}} className={"mt-0.5 h-4 w-4 shrink-0 accent-[#91AAD5] "+focus}/><code className="min-w-0 break-words">{item}</code></label>)}
      </fieldset>}
      {done?<div role="status" className="mt-4 rounded-xl border border-[#91AAD5]/60 bg-[#1C307B]/65 p-3">
        <p className="flex items-center gap-2 font-bold"><Check size={17} aria-hidden="true"/> Selector matched. +{POINTS_PER_DAY} points.</p>
        <p className="mt-2 text-sm">{puzzle.note} The next puzzle opens at midnight in Chennai.</p>
      </div>:<button type="submit" disabled={choice===null} className={"mt-4 inline-flex min-h-12 items-center gap-2 rounded-full border border-[#F7EFE1]/45 bg-[#931732] px-5 font-bold hover:bg-[#B90122] disabled:opacity-50 "+focus}><Search size={16} aria-hidden="true"/> Check selector</button>}
      {result && <p role="status" className={"mt-3 rounded-lg border p-3 text-sm "+(result.passed?"border-[#91AAD5]/55 bg-[#1C307B]/50":"border-[#931732] bg-[#340A17]")}>
        Your selector matched: {result.found.length?result.found.join(", "):"no elements"}. {!result.passed&&"That doesn’t match the brief. Revise the filter and try again."}
      </p>}
    </form>
    <p className="text-sm text-[#91AAD5]">Selectors run against the fictional example only. Progress stays in this browser. No public rankings or prizes.</p>
    {unsaved&&<p role="status" className="text-sm">Browser storage is unavailable. Progress may reset after refresh.</p>}
  </div>;
}
