import Link from "next/link";
import Image from "next/image";
import styles from "./MemoriesArchive.module.css";
import { MemoryFocus } from "@/components/MemoryFocus";
import { Frame } from "@/components/Frame";
import { SectionBoundary } from "@/components/SectionBoundary";
import { MemoriesHallway } from "@/components/motion/MemoriesHallway";
import type { ArchivePhoto } from "@/lib/schemas";
import { archiveEvents, archivePhotoCaption, coverForEvent, eventMedia, eventName } from "@/lib/communityArchive";

export const metadata = {
  title: "Memories | AI Geeks Chennai",
  description: "Photos from AI Geeks Chennai meetups, workshops and buildathons, by year and event.",
};

const excluded = new Set([
  "/community-assets/gallery/13/01-mic-opening.jpeg",
  "/community-assets/gallery/13/12-friends.jpeg",
  "/community-assets/gallery/13/13-gift-photo.jpeg",
  "/community-assets/gallery/13/14-solo-smile.jpeg",
]);

const albums = [...archiveEvents].reverse().map(event => {
  const assets = eventMedia(event.id);
  const photos = assets.filter(item => item.kind === "photo" && !excluded.has(item.src));
  const cover = coverForEvent(event.id)?.src;
  const first = photos.findIndex(photo => photo.src === cover);
  if (first > 0) photos.unshift(...photos.splice(first, 1));
  return { id: event.id, slug: event.slug, name: eventName(event), year: event.date?.slice(0, 4) ?? "",
    photos, poster: assets.find(asset => asset.kind === "poster") };
});

const available = albums.filter(album => album.photos.length);
const years = [...new Set(available.map(album => album.year))].sort().reverse();
const galleryCount = available.reduce((total, album) => total + album.photos.length, 0);
const focusPhotos = available.flatMap(album => album.photos.map(photo => ({
  src: photo.src, caption: archivePhotoCaption(photo.src) || album.name,
  event: album.name, href: "/events/" + album.slug, album: album.id,
})));
const focusIndex = new Map(focusPhotos.map((photo, index) => [photo.src, index]));
// Exactly one frame from each photographed event. Dates are spread across the fly-through and final stack.
const spaced = [...available.slice(1), ...available.slice(0, 1)];
const hallway = spaced.flatMap((album, index): ArchivePhoto[] => {
  const photo = album.photos[0];
  if (!photo) return [];
  const year = album.year ? Number(album.year) as ArchivePhoto["year"] : 2025;
  return [{ src: photo.src, title: album.name, description: archivePhotoCaption(photo.src) || "Photo from " + album.name,
    year, width: photo.width, height: photo.height,
    role: index >= spaced.length - 3 ? "stack" : "hallway" }];
});

const sourceOverrides: Record<number, string> = { 11: "https://luma.com/9d3ixa2u", 12: "https://luma.com/vjhdar37" };

export default function MemoriesPage() {
  return (
    <div className="aig-community-type relative z-10 mx-auto max-w-7xl px-4 pb-16 pt-24 sm:px-8 sm:pt-28">
      <header className={styles.intro} data-memory-intro>
        <div className={styles.mast}><span>AI GEEKS CHENNAI / PHOTO ARCHIVE</span><span>{galleryCount} PHOTOS / {available.length} EVENTS</span></div>
        <div className={styles.head}>
          <h1>Memories<span>.</span></h1>
          <div><p>Meetup rooms, workbenches and the people who filled them.</p><a href="#memory-archive">Jump to the contact sheet ↓</a></div>
        </div>
        <ul className={styles.strip} aria-label="From four different events">
          {[4,6,8,10].flatMap(id=>{
            const album=available.find(item=>item.id===id);
            const photo=album?.photos[0];
            return album&&photo?[<li key={id} data-memory-intro-event={id}>
              <div><Image src={photo.src} alt="" fill sizes="(max-width:640px) 44vw, 24vw"/></div>
              <Link href={`/events/${album.slug}`}>{album.name}</Link>
            </li>]:[];
          })}
        </ul>
      </header>
      {hallway.some(photo => photo.role === "stack") && <div aria-hidden="true" data-memories-hallway>
        <SectionBoundary label="memories-hallway"><MemoriesHallway photos={hallway} /></SectionBoundary>
      </div>}
      <div id="memory-archive" className={styles.archive}>
        <p className={styles.kicker}>THE ORIGINAL PHOTO COLLECTION</p>
        <h2 className={styles.archiveTitle}>Contact sheet</h2>
        <MemoryFocus photos={focusPhotos} albums={available.map(album=>({id:album.id,slug:album.slug,title:album.name,count:album.photos.length}))}>
        {years.map(year => {
          const entries = available.filter(album => album.year === year);
          // Round-robin within each year: the first rows feature every event, not only the biggest album.
          const photos = Array.from({ length: Math.max(...entries.map(album => album.photos.length)) }, (_, i) =>
            entries.flatMap(album => album.photos[i] ? [{ photo: album.photos[i], album, i }] : [])
          ).flat();
          return <section key={year} data-memory-year-events={entries.map(e=>e.id).join(" ")} className="mt-10" aria-label={year ? "Photos from " + year : "Undated events"}>
            <h2 className="mb-4 text-sm font-bold uppercase tracking-[.2em] text-paper/70">{year || "Undated events"}</h2>
            <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
              {photos.map(({ photo, album, i }) => <button key={photo.src} type="button" data-memory-index={focusIndex.get(photo.src)}
                data-memory-event={album.id}
                className="block w-full rounded-lg text-left focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-sky-300"
                aria-label={album.name + " album, " + (archivePhotoCaption(photo.src) || "photo " + (i + 1))}>
                <Frame src={photo.src} alt={archivePhotoCaption(photo.src) || ""} title={album.name}
                  sizes="(min-width: 1280px) 300px, (min-width: 1024px) 25vw, (min-width: 640px) 33vw, 50vw" />
                <p className="mt-1.5 text-xs text-paper/70">{archivePhotoCaption(photo.src) || album.name}</p>
              </button>)}
            </div>
          </section>;
        })}
        </MemoryFocus>
        {albums.some(album => !album.photos.length) && <section className="mt-12" aria-labelledby="memory-photo-gaps">
          <h2 id="memory-photo-gaps" className="mb-2 text-sm font-bold uppercase tracking-[.2em] text-paper/70">Events awaiting photos</h2>
          <p className="mb-4 text-sm text-paper/65">These events are part of the archive. Posters below are labeled separately from event photos.</p>
          <div className="grid gap-4 sm:grid-cols-3">
            {albums.filter(album => !album.photos.length).map(album => <article key={album.id} className="rounded-lg border border-paper/20 p-3">
              {album.poster && <>
                <Frame src={album.poster.src} alt={"Official poster for " + album.name} title="Official event poster" sizes="(min-width: 640px) 33vw, 100vw" />
                <p className="mt-1.5 text-xs font-medium text-paper/60">Event poster</p>
              </>}
              <h3 className="mt-2 font-semibold text-paper"><Link href={"/events/" + album.slug}>{album.name}</Link></h3>
              {sourceOverrides[album.id] && <a href={sourceOverrides[album.id]} className="mt-1 inline-block text-sm text-sky-200 underline">Official listing ↗</a>}
            </article>)}
          </div>
        </section>}
        <Link href="/gallery" className="mt-9 inline-block text-sm font-semibold text-sky-200 underline underline-offset-4">Browse all event albums →</Link>
      </div>
    </div>
  );
}
