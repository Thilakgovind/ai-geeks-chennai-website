import Link from "next/link";
import Image from "next/image";
import { SectionSignal } from "@/components/SectionSignal";
import { archiveEvents, coverForEvent, eventName } from "@/lib/communityArchive";

const highlights = [7, 8, 13].flatMap(id => {
  const event = archiveEvents.find(item => item.id === id);
  const cover = coverForEvent(id);
  return event && cover ? [{ event, cover }] : [];
});

export function CommunityHackathonBridge() {
  return <section id="community-platform" className="relative z-10 mx-auto max-w-6xl px-4 py-12 text-white sm:px-8" aria-labelledby="community-platform-heading">
    <SectionSignal eyebrow="AI Geeks Chennai / Event highlights" id="community-platform-heading" title="See what Chennai built together">
      <p>Browse the SQ1 Buildathon, the Talentship meetup, and Chennai AI Sangamam. Every card opens the actual event album.</p>
    </SectionSignal>
    <div className="mt-5 grid gap-4 sm:grid-cols-3">
      {highlights.map(({event, cover}) => <Link href={`/events/${event.slug}`} key={event.id}
        className="group overflow-hidden rounded-2xl border border-sky-200/20 bg-[#0d2239] focus-visible:outline-2 focus-visible:outline-sky-300">
        <div className="relative aspect-[16/10] bg-[#061526]"><Image src={cover.src} alt="" fill sizes="(min-width: 1024px) 360px, (min-width: 640px) 33vw, 100vw" className="object-cover motion-safe:transition-transform motion-safe:group-hover:scale-[1.025]" /></div>
        <div className="p-4"><p className="text-xs font-semibold text-sky-300">{event.date}</p><h3 className="mt-1 text-lg font-bold">{eventName(event)}</h3><p className="mt-2 text-xs text-slate-200">Open event album →</p></div>
      </Link>)}
    </div>
    <Link className="aig-route-link mt-5" href="/events#archive">Explore the event archive</Link>
  </section>;
}
