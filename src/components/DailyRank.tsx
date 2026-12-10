"use client";

import {useEffect,useRef,useState} from "react";
import type {RankedGame} from "@/lib/daily-rank-rules";

const key=(game:RankedGame)=>"aig.daily-rank-proof."+game;
const update="aig-daily-rank-proof";
const scored="aig-daily-rank-counted";
type Proof={day:string;answer:unknown};
export function saveRankProof(game:RankedGame,day:string,answer:unknown){
  try { sessionStorage.setItem(key(game),JSON.stringify({day,answer}));window.dispatchEvent(new Event(update)); } catch {}
}
function readProof(game:RankedGame,day:string):Proof|null{
  try {const p=JSON.parse(sessionStorage.getItem(key(game))||"null");return p?.day===day?p:null;}catch{return null;}
}

export function RankedResult({game,day}:{game:RankedGame;day:string}){
  const [proof,setProof]=useState<Proof|null>(null);
  const [enabled,setEnabled]=useState(false),[sending,setSending]=useState(false),[status,setStatus]=useState("");
  const code=useRef<HTMLInputElement>(null);
  useEffect(()=>{
    const load=()=>setProof(readProof(game,day));
    load();window.addEventListener(update,load);
    return()=>window.removeEventListener(update,load);
  },[game,day]);
  useEffect(()=>{
    if(!proof)return;
    let live=true;
    fetch("/api/daily-rank",{cache:"no-store"}).then(r=>r.json()).then(data=>{if(live)setEnabled(data.state==="ready");}).catch(()=>{});
    return()=>{live=false;};
  },[proof]);
  if(!proof||!enabled)return null;
  async function post(){
    const token=code.current?.value.trim();
    if(!token||!proof||sending)return;
    setSending(true);setStatus("");
    try{
      const res=await fetch("/api/daily-rank",{method:"POST",headers:{"Content-Type":"application/json",Authorization:"Bearer "+token},body:JSON.stringify({game,...proof})});
      const data=await res.json();
      const message:Record<string,string>={counted:"Added to the overall board.",already_counted:"Already counted for this game today.",invalid_code:"This organizer code is invalid or expired.",expired_day:"This solve belongs to a previous Chennai day.",invalid_answer:"The server couldn’t validate this solve.",alias_conflict:"Ask the organizer for a unique public alias."};
      setStatus(message[data.state]||"The board is unavailable. Your practice score is still on this device.");
      if(data.state==="counted"||data.state==="already_counted"){if(code.current)code.current.value="";window.dispatchEvent(new Event(scored));}
    }catch{setStatus("The board is unavailable. Your practice score is still on this device.");}finally{setSending(false);}
  }
  return <section className="mt-4 rounded-xl border border-[#91AAD5]/40 bg-[#101633] p-4" aria-label="Publish solved challenge to the overall board">
    <h2 className="font-semibold">Count this solve on the overall board</h2>
    <p className="mt-1 text-sm text-[#CCD7F0]">Optional. Your organizer-assigned alias and scored solves will be public.</p>
    <label className="mt-3 block text-sm">Organizer rank code<input ref={code} type="password" autoComplete="off" maxLength={420} className="mt-1 block w-full max-w-md rounded-lg border border-[#91AAD5]/50 bg-[#090D26] p-2.5"/></label>
    <button type="button" onClick={post} disabled={sending} className="aig-route-link mt-3">{sending?"Checking…":"Add verified solve"}</button>
    {status&&<p role="status" className="mt-2 text-sm text-[#91AAD5]">{status}</p>}
  </section>;
}

type BoardData={state:"disabled"|"unavailable"|"ready";month:string;leaders:{alias:string;points:number;days:number}[]};
export function RankBoard(){
  const [data,setData]=useState<BoardData|null>(null);
  useEffect(()=>{
    let live=true;
    let controller:AbortController|undefined;
    function refresh(){
      controller?.abort();controller=new AbortController();
      fetch("/api/daily-rank",{cache:"no-store",signal:controller.signal}).then(r=>r.json()).then(value=>{if(live)setData(value);}).catch(e=>{
        if(live&&e?.name!=="AbortError")setData({state:"unavailable",month:"",leaders:[]});
      });
    }
    refresh();const id=window.setInterval(()=>{if(document.visibilityState==="visible")refresh();},30_000);
    window.addEventListener("focus",refresh);window.addEventListener(scored,refresh);
    return()=>{live=false;controller?.abort();clearInterval(id);window.removeEventListener("focus",refresh);window.removeEventListener(scored,refresh);};
  },[]);
  const month=data?.month?new Intl.DateTimeFormat("en-IN",{month:"long",year:"numeric",timeZone:"UTC"}).format(new Date(data.month+"-01T00:00:00Z")):"This month";
  return <section className="aig-lab-section mt-6 rounded-2xl border border-[#91AAD5]/25 p-4 sm:p-6" id="overall-leaderboard" aria-labelledby="overall-board-title" data-rank-state={data?.state??"loading"}>
    <p className="aig-lab-eyebrow">{month} · Chennai time</p>
    <h2 id="overall-board-title" className="mb-2 text-2xl font-bold">Overall Leaderboard</h2>
    <p className="mb-4 text-sm text-[#CCD7F0]">Adds verified daily solves across five ranked challenges. Practice scores stay on your device.</p>
    {(!data||data.state!=="ready"||!data.leaders.length)?<p role="status" className="rounded-xl border border-[#91AAD5]/30 bg-[#101633] p-4">
      {!data?"Checking the monthly board…":data.state==="disabled"?"Ranked play isn’t open. The daily practice games still work.":data.state==="unavailable"?"Rankings are temporarily unavailable.": "No ranked scores this month yet."}
    </p>:<div className="overflow-auto rounded-xl border border-[#91AAD5]/30 bg-[#101633]">
      <table className="w-full text-left text-sm"><caption className="sr-only">Overall ranking for {month}</caption>
        <thead className="border-b border-[#91AAD5]/25"><tr><th scope="col" className="p-3">Rank</th><th scope="col" className="p-3">Alias</th><th scope="col" className="p-3">Points</th><th scope="col" className="p-3">Days played</th></tr></thead>
        <tbody>{data.leaders.map((r,i)=><tr key={r.alias} className="border-b border-[#91AAD5]/15"><td className="p-3">{i+1}</td><th scope="row" className="p-3 font-medium">{r.alias}</th><td className="p-3 tabular-nums">{r.points}</td><td className="p-3 tabular-nums">{r.days}</td></tr>)}</tbody>
      </table>
    </div>}
    <p className="mt-3 text-sm text-[#CCD7F0]">Awards &amp; goodies: none announced.</p>
  </section>;
}
