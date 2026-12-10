import { ArrowUpRight } from "lucide-react";
import { SocialIcon } from "@/components/SocialIcon";
import { SOCIAL_LINKS } from "@/data/communityData";

const actions = [
  ["Discord", "Join Discord", "Meet local builders, ask questions, and share what you're building."],
  ["YouTube", "Subscribe on YouTube", "Follow the new channel for demos, talks, and workshop walkthroughs."],
  ["Instagram", "Follow on Instagram", "Catch photos and moments from our Chennai meetups."],
  ["LinkedIn", "Follow on LinkedIn", "Get meetup announcements and community updates."],
] as const;

export function CommunityInvite() {
  return (
    <section id="community-invite" aria-labelledby="community-invite-title"
      className="relative z-10 mx-auto my-12 w-full max-w-5xl px-4 sm:px-6">
      <div className="rounded-3xl border border-sky-300/25 bg-[#071426] p-5 text-white shadow-xl sm:p-8">
        <p className="mb-2 text-xs font-semibold tracking-widest text-sky-300 uppercase">AI Geeks Chennai</p>
        <h2 id="community-invite-title" className="text-2xl font-bold text-white sm:text-3xl">Keep building with us</h2>
        <p className="mt-3 max-w-xl text-sm leading-relaxed text-slate-200 sm:text-base">
          The meetup might end, but the build doesn&apos;t have to. Whether you&apos;re trying your first AI project or sharing your latest demo, come meet the Chennai community.
        </p>
        <div className="mt-6 grid gap-3 sm:grid-cols-2">
          {actions.map(([platform, label, detail]) => {
            const channel = SOCIAL_LINKS.find((link) => link.label === platform);
            if (!channel) return null;
            return (
              <a key={platform} href={channel.href} target="_blank" rel="noopener noreferrer"
                className={`group flex min-w-0 items-start gap-3 rounded-xl border p-4 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-200 motion-safe:transition-colors ${platform === "Discord" ? "border-sky-300/60 bg-sky-400/15 hover:bg-sky-400/25" : "border-slate-500/60 bg-[#101f35] hover:border-sky-300/70"}`}>
                <SocialIcon name={platform} className="mt-0.5 h-5 w-5 shrink-0 fill-sky-300" />
                <span className="min-w-0 flex-1">
                  <span className="block text-sm font-bold text-white">{label}</span>
                  <span className="mt-1 block text-xs leading-relaxed text-slate-200">{detail}</span>
                </span>
                <ArrowUpRight className="mt-0.5 h-4 w-4 shrink-0 text-sky-300" aria-hidden="true" />
              </a>
            );
          })}
        </div>
      </div>
    </section>
  );
}
