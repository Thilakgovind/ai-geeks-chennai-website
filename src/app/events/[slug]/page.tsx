import Link from "next/link";
import Image from "next/image";
import { notFound } from "next/navigation";
import { communitySpeakersForEvent } from "@/data/community-archive/speakers";
import { EventPhotoLibrary } from "@/components/EventPhotoLibrary";
import { SectionSignal } from "@/components/SectionSignal";
import styles from "./EventAlbum.module.css";
import { pageMetadata } from "@/lib/seo";
import { archiveEvents, archivePhotoCaption, coverForEvent, eventMedia, eventName } from "@/lib/communityArchive";

export function generateStaticParams() {
  return archiveEvents.map(event => ({ slug: event.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const event = archiveEvents.find(item => item.slug === slug);
  if (!event) return {};
  const title = eventName(event);
  const meta = pageMetadata({ title, description: event.summary, path: "/events/" + slug });
  const cover = coverForEvent(event.id);
  if (!cover) return meta;
  const image = {
    url: cover.src,
    width: cover.width,
    height: cover.height,
    alt: title + (cover.kind === "poster" ? " event poster" : " event photo"),
  };
  return {
    ...meta,
    openGraph: { ...meta.openGraph, images: [image] },
    twitter: { card: "summary_large_image" as const, title, description: event.summary, images: [image] },
  };
}
export default async function EventGallery({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const event = archiveEvents.find(e => e.slug === slug);
  if (!event) notFound();
  const photos = eventMedia(event.id).map(photo => ({ ...photo, caption: archivePhotoCaption(photo.src) }));
  const cover = coverForEvent(event.id);
  const lineup = communitySpeakersForEvent(event.id);
  const title = eventName(event);
  const hasEventPhotos = photos.some(item => item.kind === "photo");
  const date = event.date ? new Intl.DateTimeFormat("en-IN", { dateStyle: "long", timeZone: "Asia/Kolkata" }).format(new Date(event.date + "T00:00:00+05:30")) : null;
  return <div className={styles.page + " aig-community-type"}>
    <div className="mx-auto max-w-6xl">
      <nav aria-label="Archive pages" className="mb-4 flex flex-wrap gap-4 text-sm font-semibold text-sky-200"><Link href="/gallery" className="underline">Photo library</Link><Link href="/events#archive" className="underline">All events</Link><Link href={{ pathname: "/sponsors", query: { event: slug }, hash: "past-credits" }} className="underline">Event credits</Link></nav>
      <header className={styles.mast} data-event-album-mast data-media-kind={cover?.kind ?? "none"}>
        <div className={styles.copy}>
          <p className={styles.kicker}>AI GEEKS CHENNAI / EVENT ARCHIVE</p>
          <h1 id="event-photo-title">{title}</h1>
          {(date || event.venue) && <dl className={styles.facts}>
            {date && <div><dt>DATE</dt><dd><time dateTime={event.date ?? undefined}>{date}</time></dd></div>}
            {event.venue && <div><dt>VENUE</dt><dd>{event.venue}</dd></div>}
          </dl>}
          <p className={styles.summary}>{event.summary}</p>
          <div className={styles.actions}>
            {photos.length > 0 && <a href="#album-media-title">{hasEventPhotos ? "See event photos" : "See the original poster"}</a>}
            {event.source && <a href={event.source}>Event source</a>}
          </div>
        </div>
        {cover && <figure className={styles.figure}>
          <a href="#album-media-title" className={styles.cover} aria-label={hasEventPhotos ? "View event photos" : "View original event poster"}>
            <Image src={cover.src} alt={archivePhotoCaption(cover.src) ?? title + (cover.kind === "poster" ? " event poster" : " cover photo")} fill
              sizes="(min-width: 850px) 43vw, 90vw" />
          </a>
          <figcaption>{cover.kind === "poster" ? "Original event poster" : (archivePhotoCaption(cover.src) ?? "Photo from the event archive")}</figcaption>
        </figure>}
      </header>
      {lineup && <section className="mt-7" aria-labelledby="event-speakers-title">
        <SectionSignal eyebrow="From the stage" id="event-speakers-title" title="Speakers at this event">
          <div className="flex flex-wrap gap-x-5 gap-y-2">
            <Link href={{ pathname: "/agenda", query: { event: event.slug } }} className="font-semibold text-sky-200 underline">Browse this event’s agenda</Link>
            <Link href={`/community-speakers#${event.slug}`} className="font-semibold text-sky-200 underline">See speaker archive and sources</Link>
          </div>
        </SectionSignal>
        <ul className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">{lineup.sessions.map((session, i) => <li key={i} className="overflow-hidden rounded-2xl border border-sky-300/20 bg-[#0d2239]">
          {session.photo && <div className="relative aspect-video bg-[#061526]"><Image src={session.photo} alt={session.photoAlt ?? ""} fill sizes="(min-width: 1024px) 370px, 95vw" className="object-contain" /></div>}
          <div className="p-4"><p className="font-semibold">{session.speakers.join(" · ")}</p>{session.topic && <p className="mt-1 text-sm text-slate-200">{session.topic}</p>}</div>
        </li>)}</ul>
      </section>}
      <section className="mt-7 scroll-mt-24" aria-labelledby="album-media-title">
        <SectionSignal eyebrow="Event media" id="album-media-title" title={hasEventPhotos ? `Browse this album (${photos.length})` : photos.length ? "Original event poster" : "Event album"}>
          {hasEventPhotos && <Link href={{ pathname: "/memories", query: { album: slug }, hash: "memory-archive" }} className="text-sm font-semibold text-sky-200 underline underline-offset-4">See this event in Memories</Link>}
        </SectionSignal>
        {photos.length ? <EventPhotoLibrary photos={photos} event={title} /> : <p className="mt-4 text-slate-300">No verified images for this event yet.</p>}
      </section>
    </div>
  </div>;
}
