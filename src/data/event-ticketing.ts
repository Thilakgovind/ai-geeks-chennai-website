// Event dates and campus: devcarnival.com. Travel information: Mahindra World City.
export const devCarnival = {
  slug: "devcarnival",
  name: "DevCarnival 2027",
  dates: "8–9 January 2027",
  venue: "Infosys, Mahindra World City, Chengalpattu",
  source: "https://devcarnival.com/",
  partnerPage: "https://devcarnival.com/communities/ai-geeks-chennai/",
  directions: "https://maps.app.goo.gl/v62oEYjTPccU9wpP9",
  cityGuide: "https://www.mahindralifespaces.com/industrial/mahindra-world-city/chennai/",
  railTimetable: "https://sr.indianrailways.gov.in/offerings/schemes-and-services/preview/757",
  checkout: "https://konfhub.com/widget/id/c4d4ff60-ab04-42af-aaf8-fba02b893bd6",
  promo: "AIGEEKSCHENNAI",
} as const;

export type DevCarnivalPoster = {
  src: string;
  title: string;
  caption: string;
  photoCredit?: { name: string; source: string; license: string };
  width: number;
  height: number;
};

type TicketedEvent = {
  slug: string;
  name: string;
  dates: string;
  venue: string;
  description: string;
  checkout: string;
  source: string;
  promo?: string;
  endsAt: string;
};

export function ticketListingState(event: Pick<TicketedEvent, "endsAt">, now = Date.now()): "listed" | "closed" {
  const endsAt=Date.parse(event.endsAt);
  return Number.isFinite(endsAt) && now<endsAt ? "listed" : "closed";
}

export const ticketedEvents: readonly TicketedEvent[] = [
  {
    slug: devCarnival.slug,
    name: devCarnival.name,
    dates: devCarnival.dates,
    venue: devCarnival.venue,
    description: "Two days of engineering talks, workshops and hands-on projects at the Tech Pavilion.",
    checkout: devCarnival.checkout,
    source: devCarnival.source,
    promo: devCarnival.promo,
    endsAt: "2027-01-09T23:59:59+05:30",
  },
] as const;

// Add an event here only when its organizer confirms the event. Leave its
// checkout out of ticketedEvents until the real organizer link is available.
export const comingSoon = {
  title: "Future AI Geeks events",
  description: "New tickets and RSVPs will appear here after the organizers announce them.",
  updates: "https://www.linkedin.com/company/ai-geeks-chennai/",
};
