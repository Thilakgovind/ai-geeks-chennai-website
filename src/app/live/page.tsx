import Link from "next/link";
import { HallLive } from "@/components/halls/HallLive";
import { BroadcastPlayer } from "@/components/BroadcastPlayer";
import { Radio, ArrowUpRight, CalendarDays } from "lucide-react";
import styles from "./LiveDesk.module.css";
import { agendaSchema, speakerSchema } from "@/lib/schemas";
import agenda from "@/content/agenda.json";
import speakers from "@/content/speakers.json";
import { getBroadcastState } from "@/lib/broadcast-state";
import { pageMetadata } from "@/lib/seo";

export const revalidate = 60;
export const metadata = pageMetadata({
  title: "Live at AI Geeks",
  description: "Official AI Geeks Chennai broadcasts, replays and event updates.",
  path: "/live",
});

export default function LivePage() {
  const { id, state } = getBroadcastState(process.env.AIG_BROADCAST_STATE, process.env.AIG_BROADCAST_VIDEO_ID);
  const title=state==="live"?"Live now":state==="replay"?"Watch the replay":state==="scheduled"?"Broadcast announced":"No public stream announced";
  return <>
    <main className="aig-community-type mx-auto min-h-[60vh] max-w-6xl px-4 pb-16 pt-24 sm:px-8 sm:pt-28">
      <header className={styles.mast}><p>AI GEEKS CHENNAI / BROADCAST</p><h1>Live desk<span>.</span></h1></header>
      <div className={styles.desk} data-live-desk>
        <section aria-labelledby="broadcast-status" data-broadcast-state={state} className={styles.stage}>
          <p className={styles.state}><span data-on-air={state==="live"} />{state==="live"?"On air":state==="replay"?"Replay available":state==="scheduled"?"Announced":"Offline"}</p>
          {state!=="live"&&state!=="replay"&&<Radio className={styles.radio} size={44} strokeWidth={1.2} aria-hidden="true" />}
          <h2 id="broadcast-status">{title}</h2>
          {state==="live"||state==="replay"?<BroadcastPlayer id={id} state={state}/>:
            <p className={styles.desc}>{state==="scheduled"?"A stream has been announced. The player will appear here when the organizers start it.":"The organizers haven’t announced a public stream. There’s no player to load yet."}</p>}
        </section>
        <aside className={styles.guide} aria-label="Other ways to follow">
          <h2>While you’re here</h2>
          <Link href="/events"><CalendarDays size={19} aria-hidden="true"/><span><strong>See upcoming events</strong><small>Dates, venue details and directions.</small></span><ArrowUpRight size={16} aria-hidden="true"/></Link>
          <a href="https://www.youtube.com/@ChennaiAIGeeks"><Radio size={19} aria-hidden="true"/><span><strong>AI Geeks on YouTube</strong><small>Follow the official community channel.</small></span><ArrowUpRight size={16} aria-hidden="true"/></a>
        </aside>
      </div>
    </main>
    {process.env.AIG_ENABLE_HALL_LIVE === "true" && <HallLive agenda={agendaSchema.parse(agenda)} speakers={speakers.map(s=>speakerSchema.parse(s))} />}
  </>;
}
