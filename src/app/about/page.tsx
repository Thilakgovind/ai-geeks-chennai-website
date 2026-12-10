import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import type { Metadata } from "next";
import { archiveEvents, coverForEvent } from "@/lib/communityArchive";
import styles from "./AboutCommunity.module.css";

export const metadata: Metadata = {
  title: "About | AI Geeks Chennai",
  description: "An AI community for students, professionals and builders in Chennai.",
};

const activities = [
  { label: "Meetups", description: "Hear what local developers and researchers are doing with AI.", href: "/events#archive" },
  { label: "Workshops", description: "Try the tools yourself, with people to help when you get stuck.", href: "/agenda" },
  { label: "Buildathons", description: "Bring an idea, build with others, and show what worked.", href: "/hackathon-showcase" },
];

export default function AboutPage() {
  const opening = coverForEvent(1);

  return (
    <div className={styles.page + " aig-community-type"}>
      <div className={styles.frame}>
        <header className={styles.hero} data-about-mast>
          <div>
            <p className={styles.kicker}>AI GEEKS CHENNAI / OUR STORY</p>
            <h1>We started with a room at YuniQ.</h1>
            <p>Crystal Darling founded AI Geeks Chennai on 14 December 2024. Our first in-person meetup was at YuniQ. Today we bring students, developers, and AI enthusiasts together to learn by building.</p>
            <Link href="/events" className={styles.cta}>Explore the events <ArrowUpRight size={17} aria-hidden="true" /></Link>
          </div>
          {opening && <figure className={styles.figure}>
            <div><Image src={opening.src} alt="Archival photograph from the first AI Geeks Chennai meetup at YuniQ" fill sizes="(min-width:800px) 42vw, 90vw" /></div>
            <figcaption>From the archive: YuniQ, December 2024</figcaption>
          </figure>}
        </header>
        <section className={styles.section} aria-labelledby="about-activities">
          <header><div><p className={styles.kicker}>HOW WE LEARN</p><h2 id="about-activities">What we do together.</h2></div><p>{archiveEvents.length} events in the archive.</p></header>
          <ul>
            {activities.map(({ label, description, href }) => <li key={href}>
              <Link href={href} className={styles.card}>
                <strong>{label}</strong><ArrowUpRight size={18} aria-hidden="true" />
                <span>{description}</span>
              </Link>
            </li>)}
          </ul>
        </section>
        <nav className={styles.next} aria-label="More about AI Geeks Chennai">
          <Link href="/join">Join the community</Link>
          <Link href="/community-speakers">Meet the speakers</Link>
          <Link href="/contact">Contact the team</Link>
        </nav>
      </div>
    </div>
  );
}
