import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight, Camera } from "lucide-react";
import s from "./PhotoLibrary.module.css";
import { archiveEvents, coverForEvent, eventMedia, eventName } from "@/lib/communityArchive";

export const metadata = { title: "Photo library | AI Geeks Chennai", description: "Browse AI Geeks Chennai event albums, photos, and posters." };

export default async function GalleryPage({
  searchParams,
}: {
  searchParams: Promise<{ year?: string | string[] }>;
}) {
  const albums = [...archiveEvents].reverse().map(event => ({ event, cover: coverForEvent(event.id), media: eventMedia(event.id) }));
  const years = [...new Set(albums.map(({ event }) => event.date?.slice(0, 4)).filter((year): year is string => Boolean(year)))].sort().reverse();
  const requestedYear = (await searchParams).year;
  const selectedYear = typeof requestedYear === "string" && years.includes(requestedYear) ? requestedYear : "";
  const visibleAlbums = selectedYear ? albums.filter(({ event }) => event.date?.startsWith(selectedYear)) : albums;
  const photoCount = albums.reduce((n, a) => n + a.media.filter(p => p.kind === "photo").length, 0);
  const posterCount = albums.reduce((n, album) => n + album.media.filter(item => item.kind === "poster").length, 0);
  return <div className={s.page+" px-4 pb-20 pt-24 text-white sm:px-8"}>
    <div className="mx-auto max-w-6xl">
      <header className={s.cover} data-library-mast>
        <p className={s.edition}>AI GEEKS CHENNAI / PHOTO ARCHIVE</p>
        <div className={s.layout}>
          <div><h1 id="library-title">Photo library<span>.</span></h1><p className={s.blurb}>Meetups, talks and buildathons, one album at a time. Official posters are labeled separately.</p></div>
          <dl className={s.total}>
            <div><dt>Albums</dt><dd>{albums.length}</dd></div>
            <div><dt>Photos</dt><dd>{photoCount}</dd></div>
            <div><dt>Posters</dt><dd>{posterCount}</dd></div>
          </dl>
        </div>
        <nav aria-label="More from the archive"><Link href="/memories">Open Memories</Link><Link href="/events#archive">Event archive</Link><Link href="/sponsors#past-credits">Event credits</Link></nav>
      </header>
      <div className={s.yearBar}>
        <nav aria-label="Filter albums by year">
          {[{value:"", label:"All years"}, ...years.map(year => ({value:year,label:year}))].map(({value,label}) =>
            <Link key={label} href={value ? { pathname:"/gallery", query:{year:value} } : "/gallery"}
              aria-current={value === selectedYear ? "page" : undefined} className={s.yearChip}>{label}</Link>
          )}
        </nav>
        <h2 className={s.count}>{visibleAlbums.length} {visibleAlbums.length === 1 ? "album" : "albums"}{selectedYear ? " in " + selectedYear : ""}</h2>
      </div>
      <div className="mt-4 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {visibleAlbums.map(({event, cover, media: items}) => {
          const photos = items.filter(p => p.kind === "photo").length;
          const posters = items.length - photos;
          return <Link key={event.id} href={`/events/${event.slug}`} data-library-event={event.id} className={s.album+" group flex h-full flex-col overflow-hidden rounded-2xl border focus-visible:outline-2 focus-visible:outline-offset-4"}>
            <div data-library-cover className="relative aspect-[16/10] bg-[#061526]">
              {cover ? <Image src={cover.src} alt="" fill sizes="(min-width: 1200px) 370px, (min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw" className={cover.kind === "poster" ? "object-contain p-3" : "object-cover object-center motion-safe:transition-transform motion-safe:group-hover:scale-[1.025]"} /> :
                <div className="flex h-full items-center justify-center gap-2 text-sm text-slate-300"><Camera aria-hidden className="h-4 w-4" /> No verified media</div>}
              <span className="absolute bottom-3 left-3 rounded-full bg-[#05101f]/95 px-3 py-1 text-xs font-semibold text-sky-100">{[photos ? `${photos} ${photos === 1 ? "photo" : "photos"}` : "", posters ? `${posters} ${posters === 1 ? "poster" : "posters"}` : ""].filter(Boolean).join(" · ") || "Event details"}</span>
            </div>
            <div className="flex items-start justify-between gap-3 p-4 sm:p-5"><div><h3 className="text-lg font-bold">{eventName(event)}</h3>{event.date && <time dateTime={event.date} className="mt-1 block text-xs text-sky-200">{event.date}</time>}</div><ArrowUpRight aria-hidden className="mt-1 h-4 w-4 shrink-0 text-sky-300" /></div>
          </Link>;
        })}
      </div>
    </div>
  </div>;
}
