"use client";

import { useRef, useState, useSyncExternalStore, type ReactNode } from "react";
import Image from "next/image";
import Link from "next/link";

type Memory = { src: string; caption: string; event: string; href: string; album: number };

const selectionEvent = "aig-memory-album";
function subscribeAlbum(onChange: () => void) {
  window.addEventListener("popstate", onChange);
  window.addEventListener(selectionEvent, onChange);
  return () => {
    window.removeEventListener("popstate", onChange);
    window.removeEventListener(selectionEvent, onChange);
  };
}
function readAlbum() {
  return new URLSearchParams(window.location.search).get("album") ?? "";
}

export function MemoryFocus({ photos, children, albums }: { photos: Memory[]; children: ReactNode; albums?: { id:number; slug:string; title:string; count:number }[] }) {
  const filter = useSyncExternalStore(subscribeAlbum, readAlbum, () => "");
  const selected = albums?.find(item => item.slug === filter);
  function selectAlbum(slug: string) {
    const url = new URL(window.location.href);
    if (slug) {
      url.searchParams.set("album", slug);
      if (!url.hash) url.hash = "memory-archive";
    } else {
      url.searchParams.delete("album");
    }
    window.history.pushState(null, "", url);
    window.dispatchEvent(new Event(selectionEvent));
  }
  const [active, setActive] = useState<number | null>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  const origin = useRef<HTMLButtonElement | null>(null);
  const touch = useRef<number | null>(null);
  const current = active === null ? undefined : photos[active];
  const album = current ? photos.filter(photo => photo.album === current.album) : [];
  const albumIndex = current ? album.indexOf(current) : -1;
  function step(delta: number) {
    if (!current || album.length < 2) return;
    const next = album[(albumIndex + delta + album.length) % album.length];
    setActive(photos.indexOf(next));
  }
  return <>
    {albums && <div className="mb-6 flex flex-wrap items-end gap-4">
      <label className="grid min-w-[12rem] gap-1 text-sm font-bold text-[#D0ECDE]">Choose an event
        <select value={selected?.slug ?? ""} onChange={event => selectAlbum(event.target.value)}
          className="min-h-11 rounded-md border border-[#8AB2A6] bg-[#112A32] px-3 text-[#F5F0E3] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#ACDFC9]">
          <option value="">All photographed events</option>
          {albums.map(item=><option key={item.id} value={item.slug}>{item.title}</option>)}
        </select>
      </label>
      <p aria-live="polite" className="pb-2 text-sm text-[#D0ECDE]">{selected ? selected.count+" photos · "+selected.title : photos.length+" photos across "+albums.length+" events"}</p>
    </div>}
    {selected && <style>{`[data-memory-contact-sheet] [data-memory-event]:not([data-memory-event="${selected.id}"]),[data-memory-contact-sheet] [data-memory-year-events]:not([data-memory-year-events~="${selected.id}"]){display:none}`}</style>}
    <div data-memory-contact-sheet onClick={event => {
      const button = (event.target as HTMLElement).closest<HTMLButtonElement>("button[data-memory-index]");
      if (!button || !dialog.current) return;
      const i = Number(button.dataset.memoryIndex);
      if (!photos[i]) return;
      origin.current = button;
      setActive(i);
      dialog.current.showModal();
    }}>{children}</div>
    <dialog ref={dialog} aria-label="Event photo viewer"
      className="fixed inset-0 m-auto w-[min(64rem,calc(100%-1.5rem))] max-h-[92svh] overflow-auto rounded-2xl border border-[#91AAD5]/45 bg-[#090D26] p-4 text-[#F7EFE1] backdrop:bg-black/80 sm:p-6"
      onClose={() => { setActive(null); origin.current?.focus({ preventScroll: true }); }}
      onKeyDown={event => {
        if (event.key === "ArrowLeft" || event.key === "ArrowRight") {
          event.preventDefault();
          step(event.key === "ArrowLeft" ? -1 : 1);
        }
      }}>
      <div className="flex items-center justify-between gap-3 pb-3">
        <p className="text-sm font-semibold">{current?.event}</p>
        <button type="button" autoFocus onClick={() => dialog.current?.close()}
          className="rounded-md border border-[#91AAD5]/55 px-3 py-2 text-sm">Close photo</button>
      </div>
      {current && <>
        <div className="relative h-[min(57svh,38rem)] touch-pan-y"
          onPointerDown={event => { touch.current=event.clientX; event.currentTarget.setPointerCapture(event.pointerId); }}
          onPointerCancel={() => { touch.current=null; }}
          onPointerUp={event => {
            if (touch.current !== null) {
              const distance=event.clientX-touch.current;
              if (Math.abs(distance)>46) step(distance<0?1:-1);
            }
            touch.current=null;
          }}>
          <Image src={current.src} alt={current.caption} fill sizes="(min-width: 1040px) 980px, 94vw" className="object-contain" draggable={false} />
        </div>
        <p aria-live="polite" className="mt-3 text-sm">{current.caption} · {albumIndex+1} of {album.length}</p>
        <div className="mt-3 flex flex-wrap items-center gap-3 text-sm">
          <button type="button" disabled={album.length<2} onClick={() => step(-1)} className="rounded border border-[#91AAD5]/50 px-3 py-2 disabled:opacity-40">Previous photo</button>
          <button type="button" disabled={album.length<2} onClick={() => step(1)} className="rounded border border-[#91AAD5]/50 px-3 py-2 disabled:opacity-40">Next photo</button>
          <Link href={current.href} className="ml-auto text-[#91AAD5] underline">View event</Link>
        </div>
      </>}
    </dialog>
  </>;
}
