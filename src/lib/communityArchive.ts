import events from "@/data/community-archive/events.json";
import gallery from "@/data/community-archive/gallery.json";
import credits from "@/data/community-archive/event-credits.json";
import media from "@/data/community-archive/media.json";

export const archiveEvents = events;
export const archiveCredits = credits.filter(c => c.organization && c.evidence_url && !["Unverified", "Timeline only"].includes(c.evidence_status));
export const eventMedia = (id: number) => gallery.filter(p => p.eventId === id);
export const eventName = (event: (typeof events)[number]) => event.title;
export const coverForEvent = (id: number) => {
  const items = eventMedia(id);
  if (id === 13) return items.find(p => p.src.includes("05-halftime-group")) ?? items[0];
  return items.find(p => p.kind === "photo" && p.width / p.height >= 1.35) ?? items[0];
};
export const partnerEventSponsors = [
  { name: "Infosys", role: "Venue sponsor", logo: media["dev-infosys"] },
  { name: "Azul", role: "T-shirt sponsor", logo: media["dev-azul"] },
  { name: "MongoDB", role: "Goodies sponsor", logo: media["dev-mongodb"] },
];

const sangamamCaptions: Record<string, string> = {
  "01-mic-opening.jpeg": "Opening and introductions",
  "02-context-talk.jpeg": "Muthukumaran Navaneethakrishnan and Shaama M: AI agent context",
  "03-responsible-ai-talk.jpeg": "Crystal Darling: Responsible AI in Action",
  "04-robotics-talk.jpeg": "Tazim Sheriff R: Open Robotics",
  "05-halftime-group.jpeg": "Halftime group photo",
  "06-react-demo.jpeg": "Navin Balaji: React performance and AI agents",
  "07-java-quiz.jpeg": "Quiz organized by the Java community",
  "08-caching-talk.jpeg": "Vennila G: How Caching Makes AI Faster",
  "09-d3-quiz.jpeg": "Quiz organized by Digital Dreamers Den",
  "10-community-help-desk.jpeg": "DevCarnival community help desk",
  "11-community-selfie.jpeg": "Community members together",
  "12-friends.jpeg": "Friends at Chennai AI Sangamam",
  "13-gift-photo.jpeg": "A thank-you from the event",
  "14-solo-smile.jpeg": "A quiet moment after the sessions",
  "15-chennai-one-venue.jpeg": "Arrival at the venue"
};

export function archivePhotoCaption(src: string) {
  return src.includes("/gallery/13/") ? sangamamCaptions[src.split("/").pop() ?? ""] : undefined;
}
