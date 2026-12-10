import type { Metadata } from "next";
import Link from "next/link";
import { ArrowUpRight, CalendarDays, Mail, Mic2, UsersRound } from "lucide-react";
import { siteConfig } from "@/site.config";
import { pageMetadata } from "@/lib/seo";
import styles from "./ContactCommunity.module.css";

export const metadata: Metadata = pageMetadata({
  title: "Contact",
  description: "Reach AI Geeks Chennai about events, speaking, and partnerships.",
  path: "/contact",
});
export const dynamic = "force-static";

const routes = [
  { name: "Speak at a meetup", detail: "Shape a talk, workshop, or demo.", href: "/talk-proposal", icon: Mic2 },
  { name: "Come to an event", detail: "Find dates, venues, and registration.", href: "/events#upcoming", icon: CalendarDays },
  { name: "Find us online", detail: "Find our official community channels.", href: "/join", icon: UsersRound },
];

export default function ContactPage() {
  return (
    <div className={styles.page + " aig-community-type"}>
      <div className={styles.frame}>
        <header className={styles.intro} data-contact-mast>
          <div>
            <p className={styles.kicker}>AI GEEKS CHENNAI / CONTACT</p>
            <h1>Get in touch.</h1>
            <p>Want to partner with us, host a meetup, or ask the team a question? Send us a note.</p>
          </div>
          <a href={"mailto:" + siteConfig.contact.email} className={styles.mail}>
            <Mail aria-hidden="true" size={22} />
            <span><strong>Email the team</strong><small>{siteConfig.contact.email}</small></span>
            <ArrowUpRight aria-hidden="true" size={18} />
          </a>
        </header>
        <section className={styles.links} aria-labelledby="contact-shortcuts">
          <h2 id="contact-shortcuts">Looking for something specific?</h2>
          <ul>
            {routes.map(({ name, detail, href, icon: Icon }) => (
              <li key={href}><Link href={href} className={styles.card}>
                <span className={styles.glyph}><Icon aria-hidden="true" size={22} /></span>
                <span><strong>{name}</strong><small>{detail}</small></span>
              </Link></li>
            ))}
          </ul>
        </section>
      </div>
    </div>
  );
}
