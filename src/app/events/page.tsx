import { ArchiveDirectory } from "@/components/home/CommunityCalendar";
import type { Metadata } from "next";
export const revalidate = 300;
export const metadata: Metadata = { title: "Community events | AI Geeks Chennai", description: "Upcoming events and the AI Geeks Chennai meetup archive." };
export default function EventsPage() { return <ArchiveDirectory />; }
