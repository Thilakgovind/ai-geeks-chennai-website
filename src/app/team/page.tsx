import Link from "next/link";
import Image from "next/image";
import { SectionSignal } from "@/components/SectionSignal";
import coreTeam from "@/data/community-archive/core-team.json";

export const metadata = { title: "Core team | AI Geeks Chennai", description: "Meet the people behind AI Geeks Chennai." };

type Member = {name:string; role:string; bio?:string; photo?:string; linkedin?:string};
const members: Member[] = coreTeam;

export default function CoreTeamPage() {
  return <div className="min-h-screen bg-[#071323] px-4 pb-20 pt-24 text-white sm:px-8">
    <div className="mx-auto max-w-6xl">
      <SectionSignal eyebrow="AI Geeks Chennai / People" id="core-team-title" title="Core team" level={1}>
        <p>The people who organize our meetups, welcome new builders, and keep the community going.</p>
        <nav aria-label="Meet the community" className="mt-4 flex flex-wrap gap-3"><Link className="aig-route-link" href="/community-speakers">Past speakers</Link><Link className="aig-route-link" href="/gallery">Community photos</Link></nav>
      </SectionSignal>
      {members.length ? <div className="mt-7 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {members.map(member => <article key={member.name} className="overflow-hidden rounded-2xl border border-sky-300/20 bg-[#0d2239]">
          {member.photo && <div className="relative aspect-square bg-[#071323]"><Image src={member.photo} alt={member.name} fill sizes="(min-width: 1024px) 380px, 90vw" className="object-contain" /></div>}
          <div className="p-5"><h2 className="text-xl font-bold">{member.name}</h2><p className="mt-1 text-sm font-semibold text-sky-200">{member.role}</p>{member.bio && <p className="mt-2 text-slate-200">{member.bio}</p>}{member.linkedin && <a className="mt-3 inline-block text-sm text-sky-200 underline" href={member.linkedin}>LinkedIn</a>}</div>
        </article>)}
      </div> : <p className="mt-7 rounded-2xl border border-sky-300/20 bg-[#0d2239] p-5 text-slate-200">Core team profiles will appear here once the roster is confirmed.</p>}
    </div>
  </div>;
}
