"use client";

import { useState } from "react";

export function BroadcastPlayer({ id, state }: { id: string; state: "live" | "replay" }) {
  const [loaded,setLoaded]=useState(false);
  return <div className="mt-5">
    {loaded ? <iframe title={state==="live"?"AI Geeks live broadcast":"AI Geeks replay"}
      className="aspect-video w-full rounded-xl border border-[#91AAD5]/40"
      src={`https://www.youtube-nocookie.com/embed/${id}`}
      allow="encrypted-media; picture-in-picture; fullscreen" referrerPolicy="strict-origin-when-cross-origin" allowFullScreen /> :
      <button type="button" onClick={()=>setLoaded(true)} className="aig-route-link">{state==="live"?"Load live player":"Load replay"}</button>}
    <a className="ml-3 text-sm text-[#91AAD5] underline" href={`https://www.youtube.com/watch?v=${id}`}>Open on YouTube</a>
  </div>;
}
