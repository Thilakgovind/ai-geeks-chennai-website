import Link from "next/link";
import styles from "./AgendaProgram.module.css";
import { CommunitySpeakerAgenda, type PastProgram } from "@/components/CommunitySpeakerAgenda";
import { communitySpeakersForEvent } from "@/data/community-archive/speakers";
import { speakerSchedules, speakerScheduleSources } from "@/data/community-archive/speakerSchedules";
import { archiveEvents, eventName } from "@/lib/communityArchive";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({
  title: "Past event agendas",
  description: "Browse documented sessions and schedules from past AI Geeks Chennai community events.",
  path: "/agenda",
});

export default function AgendaPage() {
  const programs: PastProgram[] = [...archiveEvents].reverse().flatMap(event => {
    const lineup = communitySpeakersForEvent(event.id);
    if (!lineup) return [];
    const schedule = speakerSchedules[event.id];
    const sessions = schedule?.map((row) => ({
      ...(row.sessionIndex === undefined ? { speakers: [] } : lineup.sessions[row.sessionIndex]),
      label: row.label,
      time: row.time,
    })) ?? lineup.sessions;
    return [{
      id: event.id,
      slug: event.slug,
      name: eventName(event),
      date: event.date,
      venue: event.venue,
      source: speakerScheduleSources[event.id] ?? lineup.source,
      sourceLabel: event.id === 9 || event.id === 3 ? "Official schedule" : "Event source",
      orderLabel: event.id === 13 ? "Order from the community event recap; individual times are not listed." :
        schedule ? "Individual start times are shown only where documented." : "Session listing from the event source; precise times and running order are not verified.",
      sessions,
    }];
  });
  return (
    <main className="aig-community-type min-h-screen bg-[#071323] px-4 pb-20 pt-24 text-white sm:px-8">
      <div className="mx-auto max-w-6xl">
        <header className={styles.program} data-agenda-program>
          <div className={styles.eyebrow}>AI GEEKS CHENNAI / PAST PROGRAMS</div>
          <div className={styles.columns}>
            <div><h1>Agenda<span>.</span></h1><p>Revisit past talks, panels and workshop sessions.</p></div>
            <div className={styles.meta}><strong>{programs.length}</strong><span>event programs</span><Link href="/events">Find upcoming events ↗</Link></div>
          </div>
        </header>
        <CommunitySpeakerAgenda programs={programs} />
      </div>
    </main>
  );
}
