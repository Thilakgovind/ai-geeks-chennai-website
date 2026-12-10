"use client";
import { RankedResult, saveRankProof } from "@/components/DailyRank";
import { useEffect,useRef,useState } from "react";
import { Check,MapPin,RotateCcw,Send,Undo2 } from "lucide-react";
import { chennaiDay,circuitStats,POINTS_PER_DAY,scoreFrom } from "../daily-circuit-rules";
import { available,checkPacketRoute,nodes,packetMapFor,PACKET_ROUTE_KEY,routeLatency,type Router } from "./packet-rules";
const focus="focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F7EFE1]";

export function PacketRoute(){
  const [day,setDay]=useState("");
  const [days,setDays]=useState<string[]>([]);
  const [route,setRoute]=useState<Router[]>(["S"]);
  const [result,setResult]=useState<ReturnType<typeof checkPacketRoute>|null>(null);
  const [unsaved,setUnsaved]=useState(false);
  const seen=useRef("");
  const temporary=useRef(new Set<string>());
  function refresh(){
    const now=chennaiDay();
    if(now!==seen.current){seen.current=now;setDay(now);setRoute(["S"]);setResult(null);}
    try{setDays([...new Set([...scoreFrom(localStorage.getItem(PACKET_ROUTE_KEY),now),...temporary.current])]);}
    catch{setUnsaved(true);}
  }
  useEffect(()=>{
    refresh();
    const sync=(e:StorageEvent)=>{if(e.key===PACKET_ROUTE_KEY||e.key===null)refresh();};
    const timer=window.setInterval(refresh,30_000);window.addEventListener("focus",refresh);window.addEventListener("storage",sync);
    return()=>{window.clearInterval(timer);window.removeEventListener("focus",refresh);window.removeEventListener("storage",sync);};
  },[]);
  if(!day)return <p role="status">Loading today’s packet map…</p>;
  const map=packetMapFor(day), done=days.includes(day), stats=circuitStats(days,day), here=route.at(-1)!;
  // Keep connections readable while each daily map rotates router labels.
  const pos: Record<Router, readonly [number, number]> = {
    S: [36, 111], A: [129, 52], B: [129, 169],
    C: [248, 52], D: [248, 169], T: [344, 111],
  };
  pos[map[0][1]] = [129, 52];
  pos[map[1][1]] = [129, 169];
  pos[map[2][1]] = [248, 52];
  pos[map[4][1]] = [248, 169];
  const neighbours=here==="T"?[]:available(map,here).filter(({to})=>!route.includes(to));
  const latency=routeLatency(map,route)??0;
  const date=new Intl.DateTimeFormat("en-IN",{dateStyle:"full",timeZone:"Asia/Kolkata"}).format(new Date(day+"T00:00:00Z"));
  function submit(){
    if(chennaiDay()!==day){refresh();return;}
    if(done)return;
    const verdict=checkPacketRoute(map,route);setResult(verdict);
    if(!verdict.passed)return;
      saveRankProof("packet-route",day,route);
    try{
      const next=[...new Set([...days,...scoreFrom(localStorage.getItem(PACKET_ROUTE_KEY),day),day])].sort();
      localStorage.setItem(PACKET_ROUTE_KEY,JSON.stringify(next));setDays(next);
    }catch{temporary.current.add(day);setDays(previous=>[...new Set([...previous,day])]);setUnsaved(true);}
  }
  function edgeUsed(a:Router,b:Router){return route.some((node,i)=>i>0&&((node===a&&route[i-1]===b)||(node===b&&route[i-1]===a)));}
  return <div className="space-y-4">
    <div className="grid grid-cols-2 gap-3">
      <div className="rounded-2xl border border-[#91AAD5]/35 bg-[#1C307B]/45 p-4"><p className="text-sm">Current streak</p><p className="text-xl font-bold">{stats.streak} {stats.streak===1?"day":"days"}</p></div>
      <div className="rounded-2xl border border-[#91AAD5]/35 bg-[#1C307B]/45 p-4"><p className="text-sm">This month</p><p className="text-xl font-bold">{stats.points} points</p></div>
    </div>
    <article className="rounded-3xl border border-[#91AAD5]/40 bg-[#090D26]/90 p-4 sm:p-7">
      <p className="flex items-center gap-2 text-sm font-semibold text-[#91AAD5]"><MapPin size={16} aria-hidden="true"/><time dateTime={day}>{date}</time> · IST</p>
      <h2 className="mt-3 text-2xl font-bold">Reach T with minimum delay</h2>
      <p className="mt-2 leading-relaxed">Start at S. Each connection has a latency in milliseconds. A route with fewer hops is not necessarily faster.</p>
      <div className="mt-4 grid items-start gap-4 sm:grid-cols-[1.2fr_1fr]">
        <div className="min-w-0">
          <svg aria-hidden="true" viewBox="0 0 380 220" className="w-full rounded-xl border border-[#91AAD5]/45 bg-[#1C307B]/45">
            {map.map(([a,b,ms])=><g key={a+b}>
              <line x1={pos[a][0]} y1={pos[a][1]} x2={pos[b][0]} y2={pos[b][1]} stroke={edgeUsed(a,b)?"#F7EFE1":"#91AAD5"} strokeWidth={edgeUsed(a,b)?3:1.5}/>
              <rect x={(pos[a][0]+pos[b][0])/2-13} y={(pos[a][1]+pos[b][1])/2-10} width="26" height="20" rx="5" fill="#090D26"/>
              <text x={(pos[a][0]+pos[b][0])/2} y={(pos[a][1]+pos[b][1])/2+4} fill="#F7EFE1" fontSize="12" textAnchor="middle">{ms}</text>
            </g>)}
            {nodes.map(node=><g key={node}><circle cx={pos[node][0]} cy={pos[node][1]} r="16" fill={route.includes(node)?"#F7EFE1":"#090D26"} stroke="#91AAD5" strokeWidth="1.5"/>
              <text x={pos[node][0]} y={pos[node][1]+5} fill={route.includes(node)?"#090D26":"#F7EFE1"} textAnchor="middle" fontWeight="700" fontSize="14">{node}</text>
            </g>)}
          </svg>
          <details className="mt-3 rounded-xl border border-[#91AAD5]/35 p-3 text-sm">
            <summary className={"cursor-pointer font-bold "+focus}>All connections and latencies</summary>
            <ul className="mt-2 grid grid-cols-2 gap-x-2 gap-y-1">{map.map(([a,b,ms])=><li key={a+b}>{a} to {b}: {ms} ms</li>)}</ul>
          </details>
        </div>
        <div className="rounded-xl border border-[#91AAD5]/35 bg-[#1C307B]/30 p-3 sm:p-4">
          <h3 className="font-bold">Your route</h3>
          <p aria-live="polite" className="mt-1 font-mono text-sm">{route.join(" → ")} · {latency} ms</p>
          {done?<div role="status" className="mt-3 rounded-lg border border-[#91AAD5]/55 bg-[#1C307B]/60 p-3">
            <p className="flex items-center gap-2 font-bold"><Check size={17} aria-hidden="true"/> Packet delivered. +{POINTS_PER_DAY} points.</p>
            <p className="mt-2 text-sm">You found a lowest-latency route. A new map opens at midnight in Chennai.</p>
          </div>:<>
            <h4 className="mt-3 text-sm font-bold">Available next hops</h4>
            <div className="mt-2 flex flex-wrap gap-2">
              {neighbours.map(({to,ms})=><button key={to} type="button" className={"min-h-11 rounded-lg border border-[#91AAD5]/60 bg-[#1C307B] px-3 text-sm font-bold hover:bg-[#2F53A3] "+focus} onClick={()=>{setRoute(path=>[...path,to]);setResult(null);}}>{to} · {ms} ms</button>)}
              {!neighbours.length&&<p className="text-sm text-[#F7EFE1]">{here==="T"?"Destination reached. Check the route.":"No unused connection. Undo and try a different hop."}</p>}
            </div>
            <div className="mt-4 flex flex-wrap gap-2">
              <button type="button" disabled={here!=="T"} onClick={submit} className={"inline-flex min-h-11 items-center gap-1.5 rounded-full border border-[#F7EFE1]/45 bg-[#931732] px-4 text-sm font-bold hover:bg-[#B90122] disabled:opacity-45 "+focus}><Send size={14} aria-hidden="true"/> Check route</button>
              <button type="button" disabled={route.length<=1} onClick={()=>{setRoute(path=>path.slice(0,-1));setResult(null);}} className={"inline-flex min-h-11 items-center gap-1.5 rounded-full border border-[#91AAD5]/45 px-3 text-sm font-bold disabled:opacity-45 "+focus}><Undo2 size={14} aria-hidden="true"/> Undo</button>
              <button type="button" disabled={route.length<=1} onClick={()=>{setRoute(["S"]);setResult(null);}} className={"inline-flex min-h-11 items-center gap-1.5 rounded-full border border-[#91AAD5]/45 px-3 text-sm font-bold disabled:opacity-45 "+focus}><RotateCcw size={14} aria-hidden="true"/> Reset</button>
            </div>
            {result&&!result.passed&&<p role="status" className="mt-3 rounded-lg border border-[#931732] bg-[#340A17] p-3 text-sm">Your packet arrived, but there’s a faster route than {result.latency} ms. Try another path.</p>}
          </>}
        </div>
      </div>
    </article>
    <p className="text-sm text-[#91AAD5]">Fictional offline network. No packets are sent. Progress is saved only in this browser. No public rankings or prizes.</p>
    {unsaved&&<p role="status" className="text-sm">Browser storage is unavailable. Progress may reset after refresh.</p>}
  <RankedResult game="packet-route" day={day} />
    </div>;
}
