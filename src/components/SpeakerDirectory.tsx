"use client";

import { useEffect, useMemo, useState, useSyncExternalStore } from "react";
import { CommunitySpeakerDeck, SpeakerPortrait, type SpeakerScene } from "./CommunitySpeakerDeck";
import s from "./SpeakerDirectory.module.css";

type DirectoryEvent={id:number;slug:string;title:string};
const emptyHash=()=> "";
const pageHash=()=>window.location.hash.slice(1);
function subscribeHash(callback:()=>void) {
  window.addEventListener("hashchange",callback);
  return ()=>window.removeEventListener("hashchange",callback);
}
const pageSize=12;
const normalized=(value:string)=>value.trim().toLocaleLowerCase();

export function SpeakerDirectory({people,events}:{people:SpeakerScene[];events:DirectoryEvent[]}) {
  const [query,setQuery]=useState("");
  const [event,setEvent]=useState("");
  const [limit,setLimit]=useState(pageSize);
  const hash=useSyncExternalStore(subscribeHash,pageHash,emptyHash);
  const spotlight=hash==="speaker-spotlights" || events.some(item=>item.slug===hash);
  useEffect(()=>{
    if (!spotlight || !hash) return;
    const frame=window.requestAnimationFrame(()=>document.getElementById(hash)?.scrollIntoView({block:"start",behavior:"instant"}));
    return ()=>window.cancelAnimationFrame(frame);
  },[hash,spotlight]);
  const matches=useMemo(()=>{
    const wanted=events.find(item=>item.slug===event)?.id;
    const needle=normalized(query);
    return people.filter(person=>(wanted===undefined||person.eventIds.includes(wanted)) &&
      (!needle||normalized([person.name,person.session?.topic,person.highlight?.idea,person.highlight?.role].filter(Boolean).join(" ")).includes(needle)));
  },[event,events,people,query]);

  return <section id="speaker-directory" className={s.shell} aria-labelledby="speaker-directory-title" data-speaker-directory>
    <header className={s.header}>
      <div><p>THE COMMUNITY DIRECTORY</p><h2 id="speaker-directory-title">Find your next talk.</h2></div>
      <nav aria-label="Speaker archive views">
        <a href="#speaker-directory" aria-current={!spotlight?"true":undefined}>Directory</a>
        <a href="#speaker-spotlights" aria-current={spotlight?"true":undefined}>Full spotlights</a>
      </nav>
    </header>
    {spotlight ? <CommunitySpeakerDeck people={people} events={events} /> :
      <>
        <div className={s.filters}>
          <label>Search names or topics<input type="search" placeholder="Try LangGraph or Shreya" value={query} onChange={event=>{setQuery(event.target.value);setLimit(pageSize);}} /></label>
          <label>Filter by past event<select value={event} onChange={change=>{setEvent(change.target.value);setLimit(pageSize);}}>
            <option value="">All events</option>
            {events.map(item=><option key={item.slug} value={item.slug}>{item.title}</option>)}
          </select></label>
        </div>
        <p className={s.results} aria-live="polite" data-speaker-result>{matches.length ? `Showing ${Math.min(limit,matches.length)} of ${matches.length} speakers` : "No speakers match. Try a different name, topic or event."}</p>
        <ul className={s.cards}>
          {matches.slice(0,limit).map(person=><li key={person.name} className={s.card} data-directory-speaker>
            <div className={s.portrait}><SpeakerPortrait name={person.name} /></div>
            <div className={s.info}>
              <h3>{person.name}</h3>
              {person.highlight?.role && <p className={s.role}>{person.highlight.role}</p>}
              <p>{person.session?.topic ?? person.highlight?.event ?? person.session?.event ?? "Community talk"}</p>
              {person.highlight && <details className={s.takeaway}>
                <summary aria-label={"Talk takeaway from " + person.name}>Talk takeaway</summary>
                <p>{person.highlight.idea}</p>
                <small>Paraphrased from event coverage.</small>
              </details>}
              <div className={s.links}>
                {person.linkedin && <a href={person.linkedin} aria-label={person.name+" on LinkedIn"}>LinkedIn</a>}
                {person.session?.source && <a href={person.session.source}>Talk source</a>}
              </div>
            </div>
          </li>)}
        </ul>
        {limit<matches.length&&<button type="button" className={s.more} onClick={()=>setLimit(n=>n+pageSize)}>Show {Math.min(pageSize,matches.length-limit)} more</button>}
      </>}
  </section>;
}
