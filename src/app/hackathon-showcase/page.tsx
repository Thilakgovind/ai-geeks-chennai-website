import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import { Calendar, Code2, Flag, Trophy } from "lucide-react";
import styles from "./BuildRoom.module.css";
import { archiveEvents, coverForEvent, eventName } from "@/lib/communityArchive";

export const metadata: Metadata = {
  title: "Hackathons and buildathons | AI Geeks Chennai",
  description:"Upcoming community build sessions and documented AI Geeks Chennai hackathon entries.",
};
const archive = archiveEvents.filter(event => ["sq1-buildathon","prompt-war"].includes(event.slug)).reverse();

export default function HackathonShowcasePage() {
  const milestones = [
    { title:"Get the brief", Icon:Flag, copy:"The organizers will explain the problem statement and what to build before the timed block." },
    { title:"Build something small", Icon:Code2, copy:"Choose one useful idea and focus on a prototype your team can explain in a short demo." },
    { title:"Review and demo", Icon:Trophy, copy:"Follow the organizers’ instructions for presenting or handing in your build. No judging rubric has been published here." },
  ];
  return <main className="aig-community-type mx-auto max-w-6xl px-4 pb-20 pt-28 text-[#F7EFE1] sm:px-8">
    <header className={styles.intro} data-build-room>
      <p>AI GEEKS CHENNAI / THE BUILD ROOM</p>
      <h1 id="hackathons-title">Hackathons{" "}<br/>&amp; buildathons<span>.</span></h1>
      <a href="#buildathon-brief">See the next build session ↓</a>
    </header>
    <section id="buildathon-brief" className={styles.brief} aria-labelledby="next-build-title">
      <p className="text-xs font-bold uppercase tracking-[.2em] text-[#91AAD5]">Planned anniversary session</p>
      <h2 id="next-build-title" className="mt-2 text-3xl font-bold">Buildathon at YuniQ</h2>
      <p className="mt-3 flex gap-2 text-sm text-[#CCD7F0]"><Calendar size={18} aria-hidden="true" /> Saturday, 12 December · build time 11:45 AM–12:30 PM IST</p>
      <div className={styles.steps}>
        {milestones.map(({title,Icon,copy},index)=><details key={title} className={styles.step}>
          <summary className="flex cursor-pointer items-center gap-2 font-semibold"><span className={styles.number}>0{index+1}</span><Icon size={18} aria-hidden="true" />{title}</summary>
          <p className="mt-2 text-sm leading-relaxed text-[#CCD7F0]">{copy}</p>
        </details>)}
      </div>
      <p className="mt-5 text-sm text-[#CCD7F0]">No separate buildathon registration or public results are announced here.</p>
      <Link href="/events#save-the-date" className="aig-route-link mt-4">Anniversary venue and details</Link>
    </section>
    <section className="mt-10" aria-labelledby="hackathons-archive-title">
      <h2 id="hackathons-archive-title" className="text-2xl font-bold">Past challenges</h2>
      <ul className="mt-4 grid gap-3 sm:grid-cols-2">
        {archive.map(event=>{
          const cover=coverForEvent(event.id);
          return <li key={event.id} data-hackathon-archive={event.slug} className={styles.archive}>
            {cover&&<div className={styles.photo} data-kind={cover.kind}><Image src={cover.src} fill alt={eventName(event)+(cover.kind==="poster"?" poster":" event photo")} sizes="(max-width:640px) 94vw, 40vw" /></div>}
            <div><p className={styles.archiveKind}>{cover?.kind==="poster"?"Event poster":"Event archive"}</p><h3>{eventName(event)}</h3>
              {event.date&&<time dateTime={event.date}>{new Intl.DateTimeFormat("en-IN",{dateStyle:"long",timeZone:"UTC"}).format(new Date(event.date))}</time>}
              <Link href={"/events/"+event.slug}>View archive entry ↗</Link>
            </div>
          </li>;
        })}
      </ul>
    </section>
  </main>;
}
