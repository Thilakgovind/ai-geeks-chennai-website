import { EVENT_TIME_ZONE } from "@/lib/format";

export type Track = {
  slug: string;
  name: string;
  description: string;
};

export type Floor = {
  slug: string;
  name: string;
  tracks: string[];
};

export type TicketProfile = { key: string; label: string };

export type Ticket = {
  id: string;
  name: string;
  category: "professional" | "student";
  audience: "all" | "women-diverse";
  price: number;
  currency: string;
  opens: string;
  closes: string;
  soldOut?: boolean;
  href: string;
};

export type SubEvent = {
  slug: string;
  title: string;
  date: string;
  description: string;
  ctaLabel: string;
  href?: string;
  image?: string;
  color?:
    | "bg-yellow-pastel"
    | "bg-blue-pastel"
    | "bg-red-pastel"
    | "bg-green-pastel"
    | "bg-neutral-200"
    | "bg-purple-pastel";
};

export const siteConfig = {
  name: "AI Geeks Chennai 2026",
  shortName: "AI\u00A0Geeks Chennai",
  chapter: "AI Geeks Chennai",
  tagline: "Chennai's flagship AI, web & systems builder collective",
  url: process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000",

  analytics: {
    measurementId: "",
    posthogKey: "",
    posthogHost: "",
    posthogProjectId: "",
  },

  date: "2026-12-19" as string | null,
  endDate: "2026-12-19" as string | null,
  capacityClaim: "1,200+ Builders",

  venue: {
    name: "IIT Madras Research Park",
    line1: "Kanagam Road, Taramani",
    line2: "Chennai, Tamil Nadu 600113",
    confirmed: true,
    capacity: "1,200+ Builders",
    mapUrl: "https://maps.google.com/?q=IIT+Madras+Research+Park+Chennai",
    photo: "/images/venue/campus-sample.webp",
  },

  ticketing: {
    url: "/tickets",
    href: "/tickets",
    availableLabel: "Get Passes →",
    closed: false,
  },

  ticketSelector: {
    taxNote: "Sample Community Preview — zero external payment charges",
    addOnsNote: "Workshops & Lab Kits included with demo builder registration",
    profiles: [
      { key: "professional", label: "Working professional" },
      { key: "student", label: "Student builder" },
    ] satisfies TicketProfile[],
    identities: ["Female", "Male", "Non binary", "Prefer not to say"],
    perks: {
      professional: ["All keynotes & technical deep-dives", "Hackathon arena & mentor desk", "Sample lounge access"],
      student: ["All keynotes & technical deep-dives", "Student buildathon track", "Community mentor clinic"],
    } as Record<"professional" | "student", string[]>,
    tickets: [
      {
        id: "pro-pass",
        name: "Builder Professional Pass",
        category: "professional",
        audience: "all",
        price: 900,
        currency: "₹",
        opens: "2026-01-01T00:00:00+05:30",
        closes: "2027-12-31T23:59:00+05:30",
        href: "/tickets?selected=pro-pass#demo-pass",
      },
      {
        id: "pro-diverse-pass",
        name: "Women & Diverse Technologists Pass",
        category: "professional",
        audience: "women-diverse",
        price: 700,
        currency: "₹",
        opens: "2026-01-01T00:00:00+05:30",
        closes: "2027-12-31T23:59:00+05:30",
        href: "/tickets?selected=pro-diverse-pass#demo-pass",
      },
      {
        id: "student-pass",
        name: "Student Innovator Pass",
        category: "student",
        audience: "all",
        price: 450,
        currency: "₹",
        opens: "2026-01-01T00:00:00+05:30",
        closes: "2027-12-31T23:59:00+05:30",
        href: "/tickets?selected=student-pass#demo-pass",
      },
      {
        id: "student-diverse-pass",
        name: "Student Diverse Builders Pass",
        category: "student",
        audience: "women-diverse",
        price: 350,
        currency: "₹",
        opens: "2026-01-01T00:00:00+05:30",
        closes: "2027-12-31T23:59:00+05:30",
        href: "/tickets?selected=student-diverse-pass#demo-pass",
      },
    ] satisfies Ticket[],
  },

  agendaUrl: "/agenda",

  tracks: [
    { slug: "d7-auditorium", name: "AI Keynotes", description: "Flagship talks, AI keynote, and closing awards." },
    { slug: "d7-amphitheater", name: "Systems & Scale", description: "Deep tech architecture and distributed systems." },
    { slug: "agent-wars", name: "Agent Wars", description: "Live autonomous agent arena and benchmark tournament." },
    { slug: "lightning", name: "Lightning Talks", description: "15-minute high-signal engineering demos." },
    { slug: "vibe-coding", name: "Vibe Lounge", description: "Interactive AI pair-building studio." },
    { slug: "raman-hall", name: "Workshops", description: "Hands-on labs, WebGL graphics, and Pitchathon." },
    { slug: "pitchathon", name: "Pitchathon", description: "Startup & capstone live product pitches." },
    { slug: "creators-lounge", name: "Creators Lounge", description: "Developer advocacy and technical media sessions." },
    { slug: "meetup-lounge", name: "Meetup Lounge", description: "BOF roundtables and community networking." },
  ] satisfies Track[],

  floors: [
    { slug: "d7", name: "Main Auditorium Wing", tracks: ["d7-auditorium", "d7-amphitheater", "creators-lounge", "meetup-lounge", "pitchathon"] },
    { slug: "d6", name: "Builder Arena Floor", tracks: ["agent-wars", "vibe-coding", "lightning"] },
    { slug: "e-ground", name: "Labs & Pitch Halls", tracks: ["raman-hall"] },
  ] satisfies Floor[],

  pastEventHighlightsUrl: "/memories",
  subEvents: [
    {
      slug: "ai-geeks-hackathon",
      title: "AI Geeks Buildathon & Problem Statement Selection",
      date: "2026-12-05",
      description: "Live problem-statement selection, real-time slot locks, and mentor evaluation in our Team Portal.",
      ctaLabel: "Open Hackathon Showcase →",
      href: "/hackathon-showcase",
      image: "/images/banners/blue.webp",
      color: "bg-blue-pastel",
    },
    {
      slug: "react-webgl-workshop",
      title: "Chennai React & Three.js Graphics Lab",
      date: "2026-12-12",
      description: "Deep dive into shader pipelines, GSAP ScrollTrigger choreography, and interactive browser 3D.",
      ctaLabel: "View Event Calendar →",
      href: "/events",
      image: "/images/banners/green.webp",
      color: "bg-green-pastel",
    },
    {
      slug: "agents-arena",
      title: "Autonomous Agents & Infra Night",
      date: "2026-12-15",
      description: "Production tool-use agents, latency profiling, and community lightning talks in Chennai.",
      ctaLabel: "Explore Agenda →",
      href: "/agenda",
      image: "/images/banners/red.webp",
      color: "bg-red-pastel",
    },
    {
      slug: "campus-roadshow",
      title: "Chennai Campus Builder Roadshow",
      date: "2026-12-18",
      description: "University build nights leading up to the flagship summit with open-source maintainers.",
      ctaLabel: "Join Community →",
      href: "/join",
      image: "/images/banners/on-campus.webp",
      color: "bg-purple-pastel",
    },
  ] satisfies SubEvent[],

  whatYoullGet: [
    {
      title: "Roadshows",
      description: "Technical meetups and partner events across Chennai.",
      image: "/community-assets/event-01.jpg",
    },
    {
      title: "Build sessions",
      description: "Try tools hands-on and compare what worked with other builders.",
      image: "/community-assets/event-08.jpg",
    },
    {
      title: "Hackathons",
      description: "Work through a problem with a team and show what you built.",
      image: "/community-assets/event-07.jpg",
    },
    {
      title: "Talks",
      description: "Deep-dive talks on React internals, WebGL graphics, LLM inference, and infra.",
      image: "/community-assets/gallery/13/03-responsible-ai-talk.jpeg",
    },
    {
      title: "Networking",
      description: "Meet active maintainers, founders, designers, and engineers across the city.",
      image: "/community-assets/gallery/13/10-community-help-desk.jpeg",
    },
    {
      title: "Community",
      description: "Learn with other Chennai developers, students, and community groups.",
      image: "/community-assets/gallery/13/05-halftime-group.jpeg",
    },
  ],

  cfp: {
    formUrl: "/talk-proposal",
    open: false,
    closes: null,
  },

  volunteer: {
    formUrl: "/projects",
  },

  sponsorship: {
    brochureUrl: "/sponsor",
  },

  codeOfConduct: {
    url: "/code-of-conduct",
  },

  privacyPolicyUrl: "/forum",

  social: {

    linkedin: "https://www.linkedin.com/company/ai-geeks-chennai/",
    instagram: "https://www.instagram.com/ai_geeks_chennai/",
    youtube: "https://www.youtube.com/@ChennaiAIGeeks",
    github: "https://github.com/ai-geeks-chennai",
    discord: "https://discord.gg/wKj9yvRuR", // 30-day invite; renew before January 6, 2027.
  },

  contact: {
    email: "hello@aigeeks.community",
  },

  brandDisclaimer:
    "AI Geeks Chennai is an independent community-led engineering collective based in Chennai. Sample visuals and demo records are provided for interactive preview.",
} as const;

export const uiCopy = {
  common: {
    chapterPresents: `${siteConfig.chapter} presents`,
    unconfirmedSuffix: " · tentative",
    venueAlt: `${siteConfig.venue.name}, the AI Geeks Chennai sample venue`,
    portraitAltPrefix: "Sample visual avatar for ",
    getTicketsLabel: "Get passes →",
    skipToContent: "Skip to content",
  },
  socialLabels: {
    x: "X",
    instagram: "Instagram",
    linkedin: "LinkedIn",
    youtube: "YouTube",
    github: "GitHub",
    discord: "Discord",
  },
  header: { navAriaLabel: "Primary" },
  hamburgerMenu: {
    homeAriaLabel: "Go to homepage",
    openAriaLabel: "Open menu",
    closeAriaLabel: "Close menu",
    panelAriaLabel: "Site menu",
    cfpLabel: "Submit Talk Proposal",
  },
  footer: {
    codeOfConductLabel: "Code of Conduct",
    privacyPolicyLabel: "Community Forum",
  },
  footerLogo: { alt: "AI Geeks Chennai" },
  errorPage: {
    eyebrow: "Something went wrong",
    heading: "This page hit an error.",
    body: "The rest of the platform is fine — retry this page, or head somewhere else.",
    retryLabel: "Try again",
    homeLabel: "Back home",
  },
  globalErrorPage: {
    eyebrow: "Something went wrong",
    heading: "AI Geeks Chennai hit an unexpected error.",
    body: "Please try again in a moment.",
    retryLabel: "Try again",
  },
  agendaPage: { heading: "Agenda" },
  contactPage: {
    heading: "Contact",
    bodyPrefix: "Questions about AI Geeks Chennai 2026 — hackathons, sponsorship, speaking, or partnerships? Reach the ",
    bodySuffix: " organising team directly.",
  },
  memoriesPage: {
    heading: "Memories",
    body: "Visual highlights from AI Geeks Chennai meetups and buildathons (sample photography).",
  },
  speakersPage: {
    heading: "Speakers",
    cfpOpenBody: "Explore our sample builder lineup or submit your talk proposal for the next AI Geeks summit.",
    moreToComeBody: "Additional community speakers announced rolling each week.",
  },
  notFoundPage: {
    statusLabel: "404",
    heading: "Page not found.",
    whatMostPeopleWantHeading: "What most people are looking for",
    everywhereElseHeading: "Everywhere else on the platform",
    whileYoureHere: "While you're here",
    archiveBlurb: "Walk through the 3D spatial archive hallway or jump into the Hackathon Showcase.",
    closing: "See you at AI Geeks Chennai.",
    highlights: {
      agendaEyebrow: "The schedule",
      agendaTitle: "Agenda",
      agendaDescription: "Browse sessions across AI Keynotes, Agent Wars, Systems, and Workshops.",
      ticketsEyebrow: "Attend",
      ticketsDescription: "Configure your AI Geeks Chennai 2026 pass and satellite tracks.",
      speakingEyebrow: "Build & Ship",
      speakingTitle: "Hackathon Portal",
      speakingDescription: "Explore problem statements, team locks, and live slot analytics.",
    },
    recovery: {
      fallbackPreviousPageLabel: "the previous page",
      triedLabel: "tried",
      suggestionFoundBody: "That address doesn't exist, but one very close to it does.",
      nothingFoundBody: "That link is either out of date or was never a page here — jump straight to a live section below.",
      goToPrefix: "Go to ",
      backHomeLabel: "Back home",
      backToPrefix: "← Back to ",
    },
  },
  speakerWall: { talksHeading: "Sessions" },
  agendaBoard: {
    previousSessionSr: "Previous session",
    nextSessionSr: "Next session",
    previousTrackSr: "Previous track",
    nextTrackSr: "Next track",
    previousEyebrow: "Previous",
    upNextEyebrow: "Up next",
    liveNowLabel: "Live now",
  },
  agenda: { onNowLabel: "On now" },
  agendaTimeline: { viewFullAgendaLabel: "View full agenda →" },
  agendaView: {
    allTracksLabel: "All",
    tracksAriaLabel: "Agenda tracks",
    simpleModeLabel: "Simple view",
  },
  ticketSelector: {
    heading: "Configure your pass",
    imAPrompt: "I'm a",
    identifyPrompt: "and I identify as",
    buyTicketLabel: "Reserve pass",
    comingSoonLabel: "Coming soon",
    placeholderPrompt: "Pick your details above to find the right pass",
    onSaleFromPrefix: "On sale from",
    notOnSalePrompt: "Pass registration opens soon.",
    closeCheckoutLabel: "Close preview",
  },
  ticketStub: {
    dateFieldLabel: "Date",
    venueFieldLabel: "Venue",
    tbaDate: "TBA",
    admitOneLabel: "Builder Pass",
  },
  ticketsList: {
    heading: "Pick your event",
    flagshipDescriptionPrefix: "The flagship day — ",
    flagshipDescriptionMiddle: "'s main event at ",
    flagshipDescriptionSuffix: ".",
    previousEventSr: "Previous event",
    nextEventSr: "Next event",
    mainEventLabel: "Flagship summit",
    seeHighlights: "See highlights →",
  },
  heroCopy: {
    agendaLabel: "See Agenda →",
    volunteerLabel: "Community Projects",
    cfpLabel: "Join Community →",
  },
  liteToggle: { label: "Lite version", onLabel: "on", offLabel: "off" },
  loader: {
    introAriaSuffix: " intro",
    readyStatus: "Ready.",
    loadingStatusPrefix: "Loading ",
    loadingStatusSuffix: "…",
    enterCtaLabel: "Enter AI Geeks Experience →",
    switchToLiteLabel: "Switch to fast lite view →",
    litePromptBody: "Taking a while? Switch to the low-bandwidth view.",
    litePromptAcceptLabel: "Switch to lite →",
    litePromptDismissLabel: "Keep waiting",
  },
  memoriesHallway: { scrollHint: "Scroll" },
  scrollCue: {
    nextCardLabel: "Next card",
    previousCardLabel: "Previous card",
    scrollToNextSectionLabel: "Scroll to next section",
    previousSectionLabel: "Previous section",
  },
  expectShowcase: {
    heading: "Inside AI Geeks",
    previousCardSr: "Previous card",
    nextCardSr: "Next card",
  },
  readySection: {
    lines: ["Where Chennai builds", "AI systems, React interfaces", "and open software."],
  },
  moodSection: { heading: "What do you want to do?" },
  sponsorsSection: {
    heading: "Sample Sponsors",
    tiers: [
      {
        label: "Platinum (Sample)",
        size: "lg",
        sponsors: [
          { name: "Coromandel AI", logo: "/images/sponsors/coromandel-compute.svg", href: "/sponsor" },
        ],
      },
      {
        label: "Gold (Sample)",
        size: "md",
        sponsors: [
          { name: "Madras Cloud", logo: "/images/sponsors/madras-cloud.svg", href: "/sponsor" },
          { name: "TIDEL Systems", logo: "/images/sponsors/tidel-systems.svg", href: "/sponsor" },
        ],
      },
    ] as readonly { label: string; size: "lg" | "md" | "sm"; sponsors: readonly { name: string; logo: string; href?: string }[] }[],
  },
  partnersMarquee: {
    heading: "Community Partners",
    items: [
      { name: "AI Geeks Chennai", logo: "/images/partners/ai-geeks.svg" },
      { name: "Chennai React", logo: "/images/partners/chennai-react.svg" },
      { name: "AI for Science", logo: "/images/partners/ai-for-science.svg" },
      { name: "FOSS Chennai", logo: "/images/partners/foss-chennai.svg" },
      { name: "ChennaiPy", logo: "/images/partners/chennai-py.svg" },
      { name: "ML Chennai", logo: "/images/partners/ml-chennai.svg" },
      { name: "Cloud Builders", logo: "/images/partners/cloud-builders.svg" },
      { name: "Systems Guild", logo: "/images/partners/systems-guild.svg" },
    ] as readonly { name: string; logo: string; href?: string }[],
  },
  seeYouThereSection: {
    heading: "Build with us!",
    links: [
      { label: "Explore Community Projects", href: "/projects" },
      { label: "Become a Partner →", href: "/partner" },
    ] as readonly { label: string; href?: string }[],
  },
  showMoodSection: {
    presentTitle: "Share what you built",
    presentBody:
      "Bring an AI demo, a project in progress, or one thing you learned while building.",
    attendTitle: "Attend & meet builders",
    attendBody:
      "Join a Chennai meetup, see what others are building, and find people to learn with.",
    cfpLinkLabel: "Find us on Discord",
    ticketLinkLabel: "See the next event",
  },
  staticHero: { switchToFullExperienceLabel: "Switch to the full 3D experience →" },
  venueReveal: {
    roadshowsText: "Weekly Meetups, Hackathons & Campus Sprints Year-Round",
    disclaimerText: "Sample venue illustration & interactive edge-reveal preview for AI Geeks Chennai.",
    locationHeading: "Next Event",
    saveTheDateHeading: "Save the Date",
    getDirectionsLabel: "Get directions →",
  },
} as const;

export function isTicketOnSale(ticket: Ticket, now: Date | number = Date.now()): boolean {
  const t = typeof now === "number" ? now : now.getTime();
  return t >= Date.parse(ticket.opens) && t <= Date.parse(ticket.closes);
}

export function isTicketUpcoming(ticket: Ticket, now: Date | number = Date.now()): boolean {
  const t = typeof now === "number" ? now : now.getTime();
  return t < Date.parse(ticket.opens);
}

export function formatEventDate(date: string | null): string {
  if (!date) return "Date to be announced";
  return new Date(date).toLocaleDateString("en-IN", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: EVENT_TIME_ZONE,
  });
}

export function shortEventDate(date: string | null): string {
  if (!date) return "Date to be announced";
  return new Date(date).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
    timeZone: EVENT_TIME_ZONE,
  });
}
