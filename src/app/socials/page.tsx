import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight, Calendar } from "lucide-react";
import { CommunityInvite } from "@/components/CommunityInvite";
import { SITE_CONFIG } from "@/data/communityData";

export const metadata = {
  title: `Official community links — ${SITE_CONFIG.name}`,
  description: `Verified social profiles, event calendar, and GitHub organization for ${SITE_CONFIG.name}.`,
};

export default function SocialsPage() {
  return (
    <main className="min-h-screen pt-28 pb-20 text-white">
      <div className="max-w-3xl mx-auto px-4 sm:px-6">
        {/* Brand Profile Header */}
        <div className="text-center mb-10">
          <Image src="/community-assets/ai-geeks-community.png" alt="AI Geeks Chennai" width={96} height={96} className="mx-auto mb-4 rounded-2xl ring-1 ring-sky-300/40" />

          <h1 className="text-3xl font-extrabold tracking-tight mb-2">
            {SITE_CONFIG.name}
          </h1>
          <p className="text-sm text-slate-300 max-w-md mx-auto mb-4">
            {SITE_CONFIG.tagline}
          </p>

        </div>

        <CommunityInvite />

        {/* Featured Action: RSVP / Next Event */}
        <div className="glass-panel p-5 rounded-2xl mb-8 transition-all">
          <div className="flex items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-[var(--ag-cobalt)]/30 flex items-center justify-center text-[var(--ag-cyan)]">
                <Calendar className="w-5 h-5" />
              </div>
              <div>
                <span className="text-[10px] font-mono tracking-wider uppercase text-[var(--ag-cyan)] block">
                  OFFICIAL EVENT CALENDAR
                </span>
                <h3 className="text-sm sm:text-base font-bold text-white">
                  AI Geeks Chennai meetups
                </h3>
              </div>
            </div>
            <a
              href={SITE_CONFIG.eventsUrl}
              target="_blank"
              rel="noreferrer"
              className="ag-btn-primary px-4 py-2 rounded-lg text-xs font-semibold whitespace-nowrap flex items-center gap-1.5"
            >
              Browse events
              <ArrowUpRight className="w-3.5 h-3.5" />
            </a>
          </div>
        </div>

        {/* Secondary Links & Navigation */}
        <div className="glass-panel p-6 rounded-2xl text-center">
          <h3 className="text-sm font-bold text-white mb-2">Explore the AI GEEKS Platform</h3>
          <p className="text-xs text-slate-400 mb-4">
            Browse community events, learn about AI Geeks Chennai, or find partnership information.
          </p>
          <div className="flex flex-wrap justify-center gap-3 text-xs">
            <Link href="/" className="px-3 py-1.5 rounded-lg text-slate-300">
              Home
            </Link>
            <Link href="/about" className="px-3 py-1.5 rounded-lg text-slate-300">
              About
            </Link>
            <Link href="/events" className="px-3 py-1.5 rounded-lg text-slate-300">
              Events
            </Link>
            <Link href="/community-speakers" className="px-3 py-1.5 rounded-lg text-slate-300">
              Speakers
            </Link>
            <Link href="/team" className="px-3 py-1.5 rounded-lg text-slate-300">
              Team
            </Link>
            <Link href="/sponsor" className="px-3 py-1.5 rounded-lg text-slate-300">
              Sponsor
            </Link>
            <Link href="/code-of-conduct" className="px-3 py-1.5 rounded-lg text-slate-300">
              Code of Conduct
            </Link>
          </div>
        </div>
      </div>
    </main>
  );
}
