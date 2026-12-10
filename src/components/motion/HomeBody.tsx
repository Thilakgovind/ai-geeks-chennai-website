"use client";

import dynamic from "next/dynamic";
import { useMotion } from "@/components/motion/MotionProvider";
import { SectionBoundary } from "@/components/SectionBoundary";
import { HeroSection } from "@/components/motion/HeroSection";
import { CommunityFilm } from "./CommunityFilm";
import { LivingNeuralWeb } from "./LivingNeuralWeb";
import { StaticHero } from "@/components/motion/StaticHero";
import { AnniversaryFeature, HistoricalSponsorStrip } from "@/components/home/CommunityCalendar";
import { BuildTrackGallery } from "@/components/home/BuildTrackGallery";
import { CommunityInvite } from "@/components/CommunityInvite";
import { CommunityHackathonBridge } from "@/components/CommunityHackathonBridge";
import type { ArchivePhoto } from "@/lib/schemas";

const VenueReveal = dynamic(() => import("./VenueReveal").then(m => m.VenueReveal));
const ReadySection = dynamic(() =>
  import("./ReadySection").then((m) => ({ default: m.ReadySection })),
);
const ExpectShowcase = dynamic(() =>
  import("./ExpectShowcase").then((m) => ({ default: m.ExpectShowcase })),
);
const MoodSection = dynamic(() =>
  import("./MoodSection").then((m) => ({ default: m.MoodSection })),
);
const ShowMoodSection = dynamic(() =>
  import("./ShowMoodSection").then((m) => ({ default: m.ShowMoodSection })),
);
const SeeYouThereSection = dynamic(() =>
  import("./SeeYouThereSection").then((m) => ({ default: m.SeeYouThereSection })),
);

export function HomeBody({
  brandShapes,
  archivePhotos,
}: {
  brandShapes: string[];
  archivePhotos: ArchivePhoto[];
}) {
  const { staticBaseline } = useMotion();
  return (
    <>
      <LivingNeuralWeb />

      <div className="relative z-10">
        <div data-scroll-cue-section className="aig-home-signal">
          <SectionBoundary label="hero" fallback={<StaticHero />}>
            <HeroSection photos={archivePhotos} />
          </SectionBoundary>
        </div>

        <CommunityFilm photos={archivePhotos} />

        <div data-scroll-cue-section className="aig-home-signal">
          <ReadySection />
        </div>

        <div data-scroll-cue-section className="aig-home-signal">
          <ExpectShowcase />
        </div>

        <div data-scroll-cue-section className="aig-home-signal">
          {staticBaseline ? <div id="venue"><AnniversaryFeature /></div> : <VenueReveal brandShapes={brandShapes} />}
        </div>

        <div data-scroll-cue-section className="aig-home-signal">
          <MoodSection />
          <ShowMoodSection />
        </div>

        <div data-scroll-cue-section className="aig-home-signal">
          <CommunityHackathonBridge />
        </div>

        <div data-scroll-cue-section className="aig-home-signal">
          <BuildTrackGallery />
        </div>

        <HistoricalSponsorStrip />

        <CommunityInvite />

        <div data-scroll-cue-section className="aig-home-signal">
          <SeeYouThereSection />
        </div>
      </div>
    </>
  );
}
