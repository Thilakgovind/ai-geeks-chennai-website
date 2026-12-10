import Image from "next/image";
import Link from "next/link";
import { ArchiveYearFilter } from "../ArchiveYearFilter";
import { ChennaiStop } from "./ChennaiStop";
import { DevCarnivalGuide } from "./DevCarnivalGuide";
import { devCarnival } from "@/data/event-ticketing";
import { devCarnivalPosters } from "@/data/devcarnival-posters";
import { ArrowUpRight } from "lucide-react";
import { eventCalendarDay, planningState } from "@/lib/community-event-state";
import { coverForEvent, eventName } from "@/lib/communityArchive";
import styles from "./EventPlanning.module.css";
import gallery from "@/data/community-archive/gallery.json";
import { CursorDrift } from "@/components/motion/CursorDrift";
import eventsData from "@/data/community-archive/events.json";
import creditData from "@/data/community-archive/event-credits.json";

const maps = "https://www.google.com/maps/dir/?api=1&destination=YuniQ%2C%204th%20Floor%2C%20Phase%202%2C%20TICEL%20Bio%20Park%2C%20Taramani%2C%20Chennai%20600113";
type Credit = { event_id: number; organization: string; credit: string; evidence_status: string; evidence_url: string; logo_file: string; notes: string };
const credits = creditData as Credit[];
const sponsorCredits = (id: number) => credits.filter(c => c.event_id === id && c.organization && (c.credit.includes("sponsor") || c.credit.startsWith("Event supporter")));
const button = "inline-flex min-h-11 items-center rounded-full border border-sky-300/60 bg-sky-400/10 px-5 text-sm font-semibold text-white transition hover:bg-sky-400/25 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-sky-300";

export function AnniversaryFeature({ headingLevel = 2 }: { headingLevel?: 2 | 3 }) {
  const Heading = headingLevel === 2 ? "h2" : "h3";
  return <section id="save-the-date" aria-labelledby="save-title" className="scroll-mt-12 bg-[#071323] text-white">
    <div className={headingLevel === 2 ? "bg-[#bdefff] px-5 py-8 text-center text-[#071323] sm:py-12" : "sr-only"}>
      <Heading id="save-title" className="text-[clamp(2.5rem,8vw,6.5rem)] font-bold leading-[.95] tracking-[-.045em]">Next Event</Heading>
    </div>
    <div data-cursor-stage className="relative isolate flex min-h-[min(76svh,780px)] items-end justify-center overflow-hidden bg-[#0f2540]">
      <CursorDrift><Image src="/community-assets/ticel-phase-2.jpg" alt="Exterior of TICEL Bio Park Phase II in Taramani, Chennai" fill sizes="100vw" className="object-cover object-center" /></CursorDrift>
      <div className="pointer-events-none absolute inset-0 z-0 bg-gradient-to-t from-[#020817] via-[#020817]/70 to-[#06162b]/5" />
      <div className="relative z-10 w-full max-w-5xl px-5 pb-9 pt-36 text-center sm:pb-14">
        <p className="text-[clamp(2.7rem,7vw,6rem)] font-bold leading-none tracking-[-.045em] tabular-nums"><time dateTime="2026-12-12">12 Dec 2026</time></p>
        <h3 className="mx-auto mt-3 max-w-3xl text-[clamp(1.35rem,3.6vw,2.75rem)] font-semibold leading-[1.12] tracking-[-.025em]">AI Geeks Chennai · Second Anniversary</h3>
        <p className="mt-3 text-base font-medium text-sky-100 sm:text-lg">YuniQ · TICEL Bio Park, Phase II · Taramani, Chennai</p>
        <p className="mt-1 text-sm text-slate-200">Starts at 9:00 AM IST · 4th floor. Follow AI Geeks Chennai for RSVP updates.</p>
        <p className="mx-auto mt-3 max-w-2xl text-sm font-semibold text-sky-100 sm:text-base">Codex workshop · Agent demos · Hands-on buildathon</p>
        <div className="mt-5 flex flex-wrap justify-center gap-3">
          <a className={button} href={maps}>Get directions to YuniQ</a>
          <a className={button} href="https://www.linkedin.com/company/ai-geeks-chennai/">Follow event updates</a>
        </div>
        <a className="mx-auto mt-3 flex w-fit min-h-11 items-center text-sm font-semibold text-sky-100 underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-sky-300" href="/ai-geeks-anniversary-2026.ics" download>Save to calendar</a>
        <a className="mt-5 inline-block text-xs text-slate-200 underline underline-offset-4" href="https://properties.cityinfoservices.com/ticel-bio-park-block-ii-tharamani-chennai/l47tjtv/pjd">Venue photo: TICEL Bio Park Phase II</a>
      </div>
    </div>
  </section>;
}

function CreditBadge({ credit }: { credit: Credit }) {
  return <li className="flex gap-3 rounded-xl border border-slate-400/20 bg-[#0e253f] px-3 py-2">
    {credit.logo_file && <span className={"relative my-auto inline-flex h-10 w-[88px] shrink-0 items-center justify-center rounded px-1.5 " + (credit.logo_file.endsWith("/talentship.svg") ? "bg-[#061323]" : "bg-white")}>
      <Image src={`/community-assets/${credit.logo_file}`} alt="" width={72} height={35} unoptimized className="max-h-8 w-auto object-contain" />
    </span>}
    <span className="block min-w-0"><a className="text-sm font-semibold text-white underline-offset-4 hover:underline" href={credit.evidence_url}>{credit.organization}</a><span className="block text-xs text-slate-300">{credit.credit}</span></span>
  </li>;
}

export function ArchiveDirectory() {
  const current=planningState(eventCalendarDay());
  return <div className="aig-community-type bg-[#071323] pt-24 text-white">
    <header className={styles.planner} data-event-planner aria-labelledby="events-title">
      <div className={styles.mast}><span>AI GEEKS CHENNAI</span><a href="#archive">Browse {eventsData.length} past events ↓</a></div>
      <div className={styles.head}>
        <div>
          <p className={styles.kicker}>THE CHENNAI COMMUNITY CALENDAR</p>
          <h1 id="events-title">Community{" "}<br/>events<span>.</span></h1>
          <p className={styles.lede}>Plan the next meetup. Revisit the talks and builds you missed.</p>
        </div>
        {current.featured==="anniversary" ? <div className={styles.event} data-calendar-feature="anniversary">
          <time dateTime="2026-12-12"><strong>12</strong><span>DEC<br/>2026</span></time>
          <div><p className={styles.kicker}>{current.anniversary==="today"?"ANNIVERSARY MEETUP · TODAY":"ANNIVERSARY MEETUP"}</p><h2>AI Geeks Chennai turns two</h2><p>9:00 AM IST · YuniQ, 4th floor</p>
            <div className={styles.ctas}><a href="#save-the-date">Event details</a><a href="#chennai-stop-title">Plan your trip ↓</a></div>
          </div>
        </div> : current.featured==="partner" ? <div className={styles.event} data-calendar-feature="partner">
          <time dateTime="2027-01-08"><strong>08</strong><span>JAN<br/>2027</span></time>
          <div><p className={styles.kicker}>{current.partner==="today"?"COMMUNITY PARTNER · EVENT DAY":"COMMUNITY PARTNER EVENT"}</p><h2>{devCarnival.name}</h2><p>{devCarnival.dates} · Infosys, Mahindra World City</p>
            <div className={styles.ctas}><a href="#upcoming">Posters &amp; venue</a><Link href="/tickets#devcarnival">Tickets ↗</Link></div>
          </div>
        </div> : <div className={styles.event} data-calendar-feature="none" style={{gridTemplateColumns:"1fr"}}>
          <div><p className={styles.kicker}>COMMUNITY CALENDAR</p><h2>No upcoming date announced</h2><p>Check the community channel for new meetups.</p><div className={styles.ctas}><Link href="/join">Follow the community ↗</Link></div></div>
        </div>}
      </div>
      <nav className={styles.links} aria-label="Event planning links">
        {current.partner!=="past"&&<a href="#upcoming">Community partner event</a>}<a href="#archive">Past events</a><Link href="/gallery">Photo library</Link><Link href="/sponsors">Sponsors &amp; credits</Link>
      </nav>
    </header>
    {current.anniversary!=="past"&&<><AnniversaryFeature headingLevel={3} /><ChennaiStop venueMap={maps} /></>}
    {current.partner!=="past"&&<section id="upcoming" className="mx-auto scroll-mt-20 max-w-6xl px-4 pb-14 pt-10 sm:px-8" aria-labelledby="upcoming-title">
      <DevCarnivalGuide posters={devCarnivalPosters} />
    </section>}
    <section id="archive" className="mx-auto max-w-7xl scroll-mt-16 px-4 pb-20 pt-4 sm:px-8" aria-labelledby="archive-title">
      <header className="pb-5">
        <p className="text-xs font-bold uppercase tracking-[.21em] text-sky-200">AI Geeks Chennai</p>
        <h2 id="archive-title" className="mt-2 text-3xl font-bold tracking-tight sm:text-5xl">Past events</h2>
      </header>
      <ArchiveYearFilter counts={{
        all:eventsData.length,
        "2026":eventsData.filter(event=>event.date?.startsWith("2026")).length,
        "2025":eventsData.filter(event=>event.date?.startsWith("2025")).length,
        "2024":eventsData.filter(event=>event.date?.startsWith("2024")).length,
        undated:eventsData.filter(event=>!event.date).length,
      }}>
      <ul className="grid gap-4 sm:grid-cols-2 lg:gap-6">{[...eventsData].reverse().filter(event => coverForEvent(event.id)).map(event => {
        const cover = coverForEvent(event.id);
        const galleryTotal = gallery.filter(p => p.eventId === event.id).length;
        const poster = cover?.kind === "poster";
        return <li key={event.id} data-archive-event={event.id} data-archive-year={event.date?.slice(0,4) ?? "undated"}>
          <Link href={`/events/${event.slug}`} className="group relative isolate flex min-h-[22rem] items-end overflow-hidden rounded-[1.55rem] border border-sky-200/20 bg-[#0d2239] p-5 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-sky-100 sm:min-h-[26rem] sm:p-7">
            {cover && (poster ? <>
              <Image src={cover.src} alt="" fill sizes="(min-width:640px) 50vw, 100vw" className="-z-30 scale-110 object-cover opacity-35 blur-xl" />
              <div className="absolute inset-x-0 bottom-20 top-3 -z-20">
                <Image src={cover.src} alt="" fill sizes="(min-width:640px) 50vw, 100vw" className="object-contain" />
              </div>
            </> : <Image src={cover.src} alt="" fill sizes="(min-width:640px) 50vw, 100vw" className="-z-20 object-cover motion-safe:transition-transform motion-safe:duration-700 motion-safe:group-hover:scale-[1.045]" />)}
            <div aria-hidden="true" className="absolute inset-0 -z-10 bg-gradient-to-t from-[#030912] via-[#051224]/25 to-transparent" />
            <div className="flex w-full items-end justify-between gap-4">
              <div>
                {event.date && <time dateTime={event.date} className="block text-xs font-semibold tracking-wide text-sky-200">{new Intl.DateTimeFormat("en-IN", {day:"numeric", month:"short", year:"numeric", timeZone:"UTC"}).format(new Date(event.date))}</time>}
                <h3 className="mt-1 text-2xl font-bold leading-tight text-white sm:text-3xl">{eventName(event)}</h3>
                <p className="mt-1 text-sm text-slate-100">{galleryTotal ? `Open album · ${galleryTotal} ${galleryTotal === 1 ? "image" : "images"}` : "View event details"}</p>
              </div>
              <ArrowUpRight size={22} aria-hidden="true" className="shrink-0 text-sky-200" />
            </div>
          </Link>
        </li>;
      })}</ul>
      {eventsData.filter(event => !coverForEvent(event.id)).map(event => <Link key={event.id} data-archive-event={event.id} data-archive-year={event.date?.slice(0,4) ?? "undated"} href={`/events/${event.slug}`} className="mt-4 flex min-h-12 items-center justify-between gap-3 rounded-xl border border-sky-200/20 px-4 py-3 text-white hover:border-sky-200/60 focus-visible:outline-2 focus-visible:outline-sky-200"><span className="font-semibold">{eventName(event)}</span><span className="text-sm text-slate-200">Event details <span aria-hidden="true">↗</span></span></Link>)}
      </ArchiveYearFilter>
    </section>
  </div>;
}

export function HistoricalSponsorStrip() {
  return <section id="event-sponsors" className="bg-[#0a192b] px-4 py-14 text-white sm:px-8" aria-labelledby="credits-title">
    <div className="mx-auto max-w-6xl"><p className="text-sm uppercase tracking-[.22em] text-sky-300">Event credits</p>
      <h2 id="credits-title" className="mt-2 text-4xl font-bold">Thanks to our past event supporters</h2>
      <ul className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">{[1,7,8,10].flatMap(sponsorCredits).map(c => <CreditBadge key={c.organization} credit={c} />)}</ul>
      <a href="/sponsors#past-credits" className={`${button} mt-6`}>See credits by event</a>
    </div>
  </section>;
}
