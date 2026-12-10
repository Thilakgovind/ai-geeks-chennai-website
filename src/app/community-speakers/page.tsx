import type { Metadata } from "next";
import Link from "next/link";
import type { SpeakerScene } from "@/components/CommunitySpeakerDeck";
import { SpeakerDirectory } from "@/components/SpeakerDirectory";
import { communitySpeakerEvents } from "@/data/community-archive/speakers";
import { speakerProfiles } from "@/data/community-archive/speakerProfiles";
import { archiveEvents, coverForEvent, eventName } from "@/lib/communityArchive";
import { SpeakerFrontRow } from "@/components/SpeakerFrontRow";
import { speakerPortraits } from "@/data/community-archive/speakerPortraits";
import { SpeakerTimeline } from "@/components/SpeakerTimeline";

export const metadata: Metadata = {
  title: "Community Speakers | AI Geeks Chennai",
  description: "Meet the people who spoke at AI Geeks Chennai and explore ideas from their talks.",
};

// Editorial paraphrases of documented coverage, not direct quotes.
const highlights: Record<string, { idea: string; source: string; event?: string; role?: string }> = {
  "Shreya Suresh": { idea: "Train a first model, then check how well it works.", source: "https://in.linkedin.com/in/shreyasuresh2005" },
  "Muthukumaran Navaneethakrishnan": { idea: "Running agents in parallel is not enough; they also need to exchange context.", source: "https://in.linkedin.com/company/digitaldreamersden" },
  "Shaama M": { idea: "Running agents in parallel is not enough; they also need to exchange context.", source: "https://in.linkedin.com/company/digitaldreamersden" },
  "Kanagasabapathy Rajkumar": { idea: "The live demo showed how to use Cursor as part of an iOS development workflow.", source: "https://www.linkedin.com/posts/srirams-india_had-a-productive-weekend-at-the-ibm-chennai-ugcPost-7383071850291056640-H_Vp" },
  "Madhavan Kidambi Varadan": { idea: "Use LangGraph when an AI workflow needs to be broken into connected steps, rather than handled as a single prompt.", source: "https://www.linkedin.com/posts/srirams-india_had-a-productive-weekend-at-the-ibm-chennai-ugcPost-7383071850291056640-H_Vp" },
  "Vallab Chandrasekaran": { idea: "Transfer learning lets you start a computer-vision task from a trained model instead of starting from scratch.", source: "https://www.linkedin.com/posts/srirams-india_had-a-productive-weekend-at-the-ibm-chennai-ugcPost-7383071850291056640-H_Vp" },
  "Pragadeesh Thamizh Amudhan": { idea: "When giving an AI agent access to tools or data, plan how to prevent it from leaking that data.", source: "https://www.linkedin.com/posts/srirams-india_had-a-productive-weekend-at-the-ibm-chennai-ugcPost-7383071850291056640-H_Vp" },
  "Keerthivasan S": { idea: "The event-planner demo showed how several agents can divide up work, with memory and human review in the workflow.", source: "https://in.linkedin.com/in/endhuja-bk-915744271" },
  "Taradepan R": { idea: "Agentic RAG lets an agent retrieve relevant outside knowledge before it answers.", source: "https://in.linkedin.com/in/-prarthana-ramesh-" },
  "D. Meenakshi Sundaram": { idea: "A Copilot Studio demo showed how memory, logic and actions can turn a chatbot into a practical agent.", source: "https://www.linkedin.com/posts/geekcoders_what-an-inspiring-morning-at-synergech-chennai-activity-7322848982873837568-14wO", event: "Geek Coders × AI Geeks April Meetup" },
  "Pryadarshne Dharmaraj": { idea: "Biological systems can offer useful design ideas for AI.", source: "https://www.linkedin.com/posts/crystal-darling-0672171a4_hosted-an-ai-event-as-part-of-ai-geeks-chennai-activity-7274301665405517824-NAFN" },
  "Crystal Darling": { role:"AI Geeks Chennai lead", idea:"Responsible AI means thinking about fairness and transparency if you want people to trust the system.", source:"https://in.linkedin.com/company/digitaldreamersden" },
  "Tazim Sheriff R.": { role:"Community lead at Sapiens Campus", idea:"Open robotics is hands-on: you can learn the pieces of a robot by building one yourself.", source:"https://in.linkedin.com/company/digitaldreamersden" },
  "Navin Balaji": { role:"Software engineer", idea:"AI agents can help investigate performance problems in React applications.", source:"https://in.linkedin.com/company/digitaldreamersden" },
  "Vennila G.": { role:"AI engineer at EduClo", idea:"Caching can speed up AI by reusing work that has already been done.", source:"https://in.linkedin.com/company/digitaldreamersden" },
  "Hari Nikesh R": { idea:"Generating code is only a starting point. Open-source work is about building something people can actually use.", source:"https://in.linkedin.com/in/hari-nikesh-r-930bb723a" },
  "Vasanth Kumar Thulasidass": { idea:"Use an AI agent to investigate a Kubernetes incident by gathering evidence and tracing likely causes.", source:"https://gdg.community.dev/events/details/google-gdg-chennai-presents-devfest-roadshow-7-agentic-ai-at-enterprise-level/" },
  "Sowbarnigaa Shanmugavadivel": { idea:"An agent that can take action needs guardrails; add checkpoints where a human can approve consequential steps.", source:"https://gdg.community.dev/events/details/google-gdg-chennai-presents-devfest-roadshow-7-agentic-ai-at-enterprise-level/" },
  "Rajesh Kumar Sampath": { event: "June AI Meetup at YuniQ", idea:"MCP gives an AI assistant a standard way to use external tools and live data sources.", source:"https://www.linkedin.com/posts/yuniq-yq_aigeekschennai-promptengineering-vlm-activity-7342465352234094594-i5Xw" },
  "Hariharan Padmanaban": { idea:"Prompt structure and model settings both change the output; test them rather than tweaking wording alone.", source:"https://in.linkedin.com/in/hariharan-padmanaban-558984257" },
  "Samvardhan V G": { idea:"Vision-language models can work with visual context, not just text; the meetup demo used Miro boards.", source:"https://www.linkedin.com/posts/yuniq-yq_aigeekschennai-promptengineering-vlm-activity-7342465352234094594-i5Xw" },
  "Vishvam S": { idea:"Contextual memory helps an agent carry useful information from earlier interactions into a later turn.", source:"https://in.linkedin.com/in/raziya-sulthana-52ba36339" },
};

export default function CommunitySpeakersPage() {
  const people = new Map<string, SpeakerScene>();
  const events = [...communitySpeakerEvents].reverse().flatMap(lineup => {
    const event = archiveEvents.find(item => item.id === lineup.eventId);
    if (!event) return [];
    for (const session of lineup.sessions) for (const appearance of session.speakers) {
      const shortName = appearance.replace(/ \(moderator\)$/, "");
      const name = shortName === "Rajesh Kumar" ? "Rajesh Kumar Sampath" : shortName;
      const person = people.get(name) ?? { name, eventIds: [], linkedin: speakerProfiles[name] };
      if (!person.eventIds.includes(event.id)) person.eventIds.push(event.id);
      if (!person.session || (!person.session.topic && session.topic)) {
        person.session = { topic: session.topic, event: eventName(event), source: lineup.source,
          shared: session.speakers.length > 1, moderator: appearance.endsWith(" (moderator)") };
      }
      people.set(name, person);
    }
    return [{ id: event.id, slug: event.slug, title: eventName(event) }];
  });
  const chapters = events.flatMap(link => {
    const event = archiveEvents.find(item => item.id === link.id);
    if (!event) return [];
    const cover = coverForEvent(event.id);
    return [{ ...link, title: eventName(event), date: event.date, venue: event.venue,
      photo: cover ? { src: cover.src, kind: cover.kind } : undefined,
      count: [...people.values()].filter(person => person.eventIds.includes(event.id)).length }];
  }).sort((a,b) => (a.date ?? "9999").localeCompare(b.date ?? "9999") || a.id - b.id);
  const all = [...people.values()].map(person => ({...person, highlight: highlights[person.name]}));
  const featured = ["Keerthivasan S", "Hari Nikesh R", "Taradepan R"].flatMap(name => {
    const person=all.find(item=>item.name===name);
    const portrait=speakerPortraits[name];
    return person && portrait && !portrait.crop ? [{...person, photo:portrait.src}] : [];
  });
  return (
    <section aria-labelledby="speaker-page-title" className="aig-community-type min-h-screen bg-[radial-gradient(ellipse_at_92%_0%,#49235c,transparent_40rem),linear-gradient(145deg,#22143a,#101635_62%,#15142c)] pb-20 pt-24 text-[#F7EFE1]">
      <SpeakerFrontRow featured={featured} total={all.length} />
      <SpeakerDirectory people={all} events={events} />
      <SpeakerTimeline chapters={chapters} />
      <nav aria-label="Archive pages" className="mt-7 flex flex-wrap justify-center gap-5 px-4 text-sm font-semibold text-sky-200">
        <Link href="/agenda" className="underline">Past event agendas</Link>
        <Link href="/events#archive" className="underline">All events</Link>
        <Link href="/gallery" className="underline">Event photos</Link>
      </nav>
    </section>
  );
}
