import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight, ArrowDown } from "lucide-react";
import { SocialIcon } from "@/components/SocialIcon";
import { SOCIAL_LINKS } from "@/data/communityData";
import { coverForEvent } from "@/lib/communityArchive";
import s from "./JoinCommunity.module.css";

export const metadata={title:"Join AI Geeks Chennai",description:"Find the official AI Geeks Chennai community channels and upcoming events."};

const channels = [
  { label: "Discord", note: "Talk with builders and share what you’re working on." },
  { label: "LinkedIn", note: "Follow meetup announcements and community updates." },
  { label: "Instagram", note: "See community meetups in photos." },
  { label: "YouTube", note: "Watch talks, demos, and workshop walkthroughs." },
  { label: "GitHub", note: "Find community projects and code." },
] as const;

export default function JoinCommunityPage() {
  const photo=coverForEvent(13);
  return <div className={s.page+" aig-community-type pb-16 pt-24"}>
    <div className={s.frame}>
      <header className={s.hero} data-join-mast>
        <div>
          <p className={s.kicker}>AI GEEKS CHENNAI / COMMUNITY</p>
          <h1>Join the community.</h1>
          <p className={s.intro}>Find us online, then come build with us in Chennai.</p>
          <a className={s.primary} href="#speaker-cfp">Find us online <ArrowDown size={17} aria-hidden="true"/></a>
        </div>
        {photo && <figure className={s.framePhoto}>
          <div className={s.photo}><Image src={photo.src} alt="Group photo from Chennai AI Sangamam" fill sizes="(min-width:720px) 50vw, 95vw" /></div>
          <figcaption>From the archive: Chennai AI Sangamam</figcaption>
        </figure>}
      </header>
      <section id="speaker-cfp" aria-labelledby="community-channels" className={s.channelGroup}>
        <h2 id="community-channels">Find the right channel.</h2>
        <ul className={s.list}>
          {channels.map(item=>{
            const channel=SOCIAL_LINKS.find(link=>link.label===item.label);
            if(!channel)return null;
            return <li key={item.label}><a href={channel.href} target="_blank" rel="noopener noreferrer" className={s.tile} data-community-channel={item.label}>
              <span className={s.icon}><SocialIcon name={item.label} aria-hidden="true"/></span>
              <span><b>{item.label}</b><small>{item.note}</small></span>
              <ArrowUpRight size={18} className={s.arrow} aria-hidden="true"/>
            </a></li>;
          })}
        </ul>
        <nav aria-label="Explore the community" className={s.bottom}>
          <Link href="/events">Events</Link><Link href="/projects">Projects</Link><Link href="/code-of-conduct">Code of conduct</Link>
        </nav>
      </section>
    </div>
  </div>;
}
