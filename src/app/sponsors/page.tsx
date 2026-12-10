import Image from "next/image";
import Link from "next/link";
import { EventCreditFilter } from "@/components/EventCreditFilter";
import { SectionSignal } from "@/components/SectionSignal";
import { archiveCredits, archiveEvents, eventName, partnerEventSponsors } from "@/lib/communityArchive";

export const metadata = { title: "Event sponsors and credits | AI Geeks Chennai", description: "Source-backed sponsor, venue, and community acknowledgments by event." };

const isSponsor = (role: string) => /sponsor/i.test(role) && !role.startsWith("Event supporter");
const isSupporter = (role: string) => role.startsWith("Event supporter");
const eventGroups = [...archiveEvents].reverse().map(event => ({event, credits: archiveCredits.filter(c => c.event_id === event.id)}));
const withSponsorLogo = archiveCredits.filter(c => (isSponsor(c.credit) || isSupporter(c.credit)) && c.logo_file);
const featured = [...new Map(withSponsorLogo.map(c => [c.organization,c])).values()];

function LogoTile({logo,name}: {logo:string;name:string}) {
  return <div className={"relative flex h-20 w-full items-center justify-center overflow-hidden rounded-xl px-4 py-3 sm:px-6 " + (logo.endsWith("/talentship.svg") ? "bg-[#061323]" : "bg-white")}>
    <Image src={logo} alt={`${name} logo`} width={180} height={56} unoptimized className="h-full w-full object-contain" />
  </div>;
}

export default function EventSponsorsPage() {
  return <div className="bg-[#071323] px-4 pb-20 pt-24 text-white sm:px-8">
    <div className="mx-auto max-w-6xl space-y-10">
      <SectionSignal eyebrow="02 / Event acknowledgments" id="sponsor-title" title="Sponsors & event credits" level={1}>
        <p>Support is credited to the specific event and role named by the organizer or recap. A host or collaborator isn&apos;t automatically a sponsor.</p>
        <div className="mt-4 flex flex-wrap gap-4"><a href="#past-credits" className="font-semibold text-sky-200 underline">Browse all event credits</a><Link href="/gallery" className="font-semibold text-sky-200 underline">Photo library</Link></div>
      </SectionSignal>
      <section aria-labelledby="logo-title"><SectionSignal eyebrow="Sponsor gallery" id="logo-title" title="Past sponsors and supporters" />
        <ul className="mt-4 grid grid-cols-2 gap-3 lg:grid-cols-4">{featured.map(c => <li key={c.organization} className="rounded-2xl border border-sky-300/20 bg-[#0d2239] p-3 sm:p-4"><LogoTile logo={`/community-assets/${c.logo_file}`} name={c.organization} /><p className="mt-3 font-bold">{c.organization}</p><a href={c.evidence_url} className="mt-1 inline-block text-xs text-sky-200 underline">Credit source</a></li>)}</ul>
      </section>
      <section aria-labelledby="festival-title"><SectionSignal eyebrow="Upcoming partner event" id="festival-title" title="DevCarnival 2027" >
        <p>AI Geeks Chennai is a community partner. The sponsors below are for DevCarnival, not the AI Geeks anniversary.</p>
      </SectionSignal>
      <ul className="mt-4 grid gap-3 sm:grid-cols-3">{partnerEventSponsors.map(s => <li key={s.name} className="rounded-2xl border border-sky-300/20 bg-[#0d2239] p-4"><LogoTile logo={s.logo} name={s.name} /><p className="mt-3 font-bold">{s.name}</p><p className="text-sm text-slate-300">{s.role}</p></li>)}</ul>
      <a href="https://devcarnival.com/" className="mt-3 inline-block text-sm text-sky-200 underline">DevCarnival organizer site</a>
      </section>
      <section id="past-credits" className="scroll-mt-24" aria-labelledby="credit-title"><SectionSignal eyebrow="Past events" id="credit-title" title="Credits by event" />
        <EventCreditFilter groups={eventGroups.map(({event,credits})=>({
          slug: event.slug, title: eventName(event),
          card: <article className="rounded-2xl border border-sky-300/20 bg-[#0d2239] p-5">
            <h3 className="text-lg font-bold"><Link href={`/events/${event.slug}`} className="hover:underline">{eventName(event)}</Link></h3>
            {!credits.some(c => isSponsor(c.credit)) && <p className="mt-2 text-sm text-slate-300">No sponsor credit verified.</p>}
            {credits.length > 0 && <ul className="mt-3 divide-y divide-sky-300/15">{credits.map(c => <li key={c.organization + c.credit} className="flex items-start justify-between gap-3 py-2 text-sm"><div><span className="font-semibold">{c.organization}</span><span className="block text-slate-300">{c.credit}</span></div><a href={c.evidence_url} className="shrink-0 text-xs text-sky-200 underline" aria-label={`Source for ${c.organization}: ${c.credit}`}>Source</a></li>)}</ul>}
          </article>
        }))} />
      </section>
    </div>
  </div>;
}
