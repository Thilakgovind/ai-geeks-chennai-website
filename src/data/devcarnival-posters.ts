import type { DevCarnivalPoster } from "./event-ticketing";

export const devCarnivalPosters: readonly DevCarnivalPoster[] = [
  {
    src: "/community-assets/devcarnival/chengalpattu.webp",
    title: "Chengalpattu edition",
    caption: "Chennai landmark artwork, the Chengalpattu station sign, and an inset photo of the Infosys campus.",
    photoCredit: {
      name: "Simply CVR",
      source: "https://commons.wikimedia.org/wiki/File:Infosys_Mcity,_Building_number_5.jpg",
      license: "https://creativecommons.org/licenses/by/2.0/",
    },
    width: 1080,
    height: 1350,
  },
  {
    src: "/community-assets/devcarnival/community-announcement.webp",
    title: "Original community partner announcement",
    caption: "The original AI Geeks Chennai community partner announcement. For registration, use the live ticket link in Partner & code.",
    width: 1122,
    height: 1402,
  },
  {
    src: "/community-assets/devcarnival/community-partner.webp",
    title: "Community partner poster",
    caption: "The AI Geeks Chennai invite: event dates, what’s on, and the community promo code.",
    width: 1080,
    height: 1350,
  },
];
