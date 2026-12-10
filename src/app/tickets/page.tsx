import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import { ArrowUpRight, CalendarDays, MapPin, Ticket } from "lucide-react";
import styles from "./TicketOffer.module.css";
import { pageMetadata } from "@/lib/seo";
import { ticketedEvents, comingSoon, ticketListingState } from "@/data/event-ticketing";
import { CopyPromo } from "./CopyPromo";
import { devCarnivalPosters } from "@/data/devcarnival-posters";

export const metadata: Metadata = pageMetadata({title:"Tickets",description:"Official ticket links and community promo codes for AI Geeks Chennai partner events.",path:"/tickets"});
export const revalidate = 300;

export default function TicketsPage() {
  const now=Date.now();
  const events=ticketedEvents.filter(event=>ticketListingState(event,now)==="listed");
  const closed=ticketedEvents.filter(event=>ticketListingState(event,now)==="closed");
  return <div className="aig-community-type min-h-screen bg-[#081626] px-4 pb-20 pt-24 text-white sm:px-8">
    <div className="mx-auto max-w-5xl space-y-7">
      <header className={styles.mast} data-tickets-mast>
        <p>AI GEEKS CHENNAI / EVENT PASSES</p>
        <h1 id="tickets-title">Tickets<span>.</span></h1>
        <span>Official passes, with checkout on the organizer’s site.</span>
      </header>
      {events.map(event=><article key={event.slug} id={event.slug} data-ticket-state="listed" className={styles.ticket} aria-labelledby={event.slug+"-title"}>
        <div className={styles.details}>
          <p className={styles.marker}><Ticket size={17} aria-hidden="true"/> Community partner event</p>
          <h2 id={event.slug+"-title"}>{event.name}</h2>
          <p className={styles.summary}>{event.description}</p>
          <div className={styles.info}>
            <span><CalendarDays size={17} aria-hidden="true"/>{event.dates}</span>
            <span><MapPin size={17} aria-hidden="true"/>{event.venue}</span>
          </div>
          {event.slug === "devcarnival" && <Link href="/events?devcarnival=posters#upcoming" className={styles.original} data-ticket-original-poster>
            <Image src={devCarnivalPosters[0].src} width={devCarnivalPosters[0].width} height={devCarnivalPosters[0].height}
              sizes="96px" alt="" />
            <span><strong>Community partner poster</strong><small>See the {devCarnivalPosters[0].title}</small></span>
            <ArrowUpRight size={17} aria-hidden="true" />
          </Link>}
        </div>
        <div className={styles.stub}>
          <p className={styles.marker}>ORGANIZER CHECKOUT</p>
          {event.promo && <CopyPromo code={event.promo} id={event.slug+"-promo"}/>}
          <a href={event.checkout} className={styles.buy}>Get tickets on KonfHub <ArrowUpRight size={17} aria-hidden="true"/></a>
          <a href={event.source} className={styles.source}>Official event information</a>
          {event.slug === "devcarnival" && <Link href="/events?devcarnival=venue#upcoming" className={styles.source}>Posters &amp; Mahindra World City guide</Link>}
        </div>
      </article>)}
      <section id="coming-soon" data-ticket-state="coming-soon" className="scroll-mt-24 rounded-2xl border border-sky-200/20 bg-white/5 p-6 sm:p-8" aria-labelledby="coming-soon-title">
        <p className="text-xs font-bold uppercase tracking-widest text-sky-200">Coming soon</p>
        <h2 id="coming-soon-title" className="mt-2 text-2xl font-bold">{comingSoon.title}</h2>
        <p className="mt-2 text-slate-200">{comingSoon.description}</p>
        <div className="mt-4 flex flex-wrap gap-3"><Link href="/events" className="aig-route-link">See upcoming events</Link><a href={comingSoon.updates} className="aig-route-link">Follow announcements</a></div>
      </section>
      {closed.length>0 && <section aria-labelledby="past-tickets-title" className="rounded-2xl border border-[#91AAD5]/25 p-5 sm:p-8">
        <h2 id="past-tickets-title" className="text-xl font-bold">Past listings</h2>
        {closed.map(event=><article id={event.slug} key={event.slug} data-ticket-state="closed" className="mt-3 rounded-lg border border-[#91AAD5]/20 p-3">
          <h3 className="font-semibold">{event.name}</h3><p className="mt-1 text-sm text-slate-300">Registration closed · {event.dates}</p>
          <a href={event.source} className="mt-2 inline-block text-sm text-[#91AAD5] underline">Official event information</a>
        </article>)}
      </section>}
    </div>
  </div>;
}
