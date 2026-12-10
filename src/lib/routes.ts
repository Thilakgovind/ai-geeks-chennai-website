export type SiteRoute = {
  href: string;
  label: string;
  description: string;
  inNav: boolean;
  noIndex?: boolean;
};

export const AGENDA_READY = process.env.AGENDA_READY !== "false";

export const siteRoutes: SiteRoute[] = [
  { href: "/", label: "Home", description: "The AI Geeks Chennai community, with upcoming meetups and the event archive.", inNav: true },
  { href: "/live", label: "Live", description: "Check whether a community broadcast is live and find past programs.", inNav: true },
  ...(AGENDA_READY
    ? [
        { href: "/agenda", label: "Agenda", description: "Explore verified sessions by event.", inNav: true },
        { href: "/community-speakers", label: "Speakers", description: "Past AI Geeks Chennai speakers and session photos.", inNav: true },
        {
          href: "/my-agenda",
          label: "My agenda",
          description: "Sessions you've saved for AI Geeks Chennai.",
          inNav: false,
          noIndex: true,
        },
      ]
    : []),
  { href: "/events", label: "Events", description: "Upcoming community events, directions, and the past-event archive.", inNav: true },
  { href: "/hackathon-showcase", label: "Hackathons", description: "Problem statements, teams, live selection analytics, and certificates.", inNav: true },
  { href: "/forum", label: "Forum", description: "AI Builder technical discussions and architecture threads.", inNav: false },
  { href: "/tickets", label: "Tickets", description: "Official event tickets and AI Geeks promo codes.", inNav: true },
  { href: "/memories", label: "Memories", description: "Community visual archive and hallway retrospective.", inNav: true },
  { href: "/games", label: "Games", description: "Daily technology puzzles, practice streaks, and verified monthly standings when ranked play opens.", inNav: true },
  { href: "/projects", label: "Projects", description: "Browse approved builds and submit your project for review.", inNav: false },
  { href: "/team-portal", label: "Team Portal", description: "Problem statement selection and sprint submission console.", inNav: false },
  { href: "/team", label: "Team", description: "Core team leads, organizers, and RBAC directory.", inNav: false },
  { href: "/contact", label: "Contact", description: "Reach the AI Geeks Chennai chapter directly.", inNav: false },
  { href: "/profile", label: "Profile", description: "Your account, pass details, and saved sessions.", inNav: false, noIndex: true },
];

export const navRoutes: SiteRoute[] = siteRoutes.filter((r) => r.inNav);

export const unlistedPublicRoutes: readonly Pick<SiteRoute, "href" | "label" | "description">[] = [
  { href: "/partner", label: "Partner", description: "Community partnership with AI Geeks Chennai." },
  { href: "/creators", label: "Creators", description: "Creator program for technical educators and storytellers." },
  { href: "/sponsor", label: "Sponsor", description: "Venue & track sponsorship packages." },
  { href: "/about", label: "About", description: "About AI Geeks Chennai & engineering culture." },
  { href: "/join", label: "Join", description: "Join Discord, WhatsApp, and developer channels." },
  { href: "/gallery", label: "Gallery", description: "Community gallery slider & moments." },
  { href: "/platforms", label: "Platforms", description: "Developer ecosystems & chapter platforms." },
];

export const retiredRoutes: Record<string, { reason: string; goto: string }> = {};
