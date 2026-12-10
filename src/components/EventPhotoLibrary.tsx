"use client";

import Image from "next/image";
import { useRef, useState } from "react";

type Photo = { src: string; width: number; height: number; kind: string; creditUrl: string | null; caption?: string };

export function EventPhotoLibrary({ photos, event }: {photos: Photo[]; event: string}) {
  const [selected, setSelected] = useState(0);
  const [open, setOpen] = useState(false);
  const gesture = useRef<{ id: number; x: number; y: number } | null>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const current = photos[selected];
  const move = (n: number) => {
    if (photos.length > 1) setSelected(i => (i + n + photos.length) % photos.length);
  };
  return <>
    <div className="mt-5 grid grid-cols-1 items-start gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {photos.map((p, i) => {
        const type = p.kind === "poster" ? "Event poster" : `Photo ${i + 1}`;
        const featured = i === 0 && photos.length > 1 && p.width >= p.height;
        return <figure key={p.src} className={`overflow-hidden rounded-2xl border border-sky-200/20 bg-[#0d2239] ${featured ? "sm:col-span-2" : ""}`}>
          <button type="button" data-event-media={i} aria-label={`Open ${type.toLowerCase()} from ${event}`}
            className="group relative block w-full overflow-hidden bg-[#061526] focus-visible:outline-2 focus-visible:outline-offset-[-3px] focus-visible:outline-sky-300"
            style={{ aspectRatio: p.kind === "poster" ? "1 / 1" : p.width < p.height ? "4 / 5" : "16 / 10" }}
            onClick={e => { trigger.current = e.currentTarget; setSelected(i); dialog.current?.showModal(); setOpen(true); }}>
            <Image src={p.src} alt={`${event}: ${type}`} fill sizes={featured ? "(min-width: 1200px) 760px, (min-width: 1024px) 66vw, 96vw" : "(min-width: 1200px) 375px, (min-width: 1024px) 32vw, (min-width: 640px) 48vw, 96vw"} className="object-contain motion-safe:transition-transform motion-safe:group-hover:scale-[1.025]" />
          </button>
          <figcaption className="flex justify-between gap-3 px-4 py-3 text-xs text-slate-200"><span>{p.caption ?? type}</span>{p.creditUrl && <a href={p.creditUrl} className="text-sky-200 underline">Photo source</a>}</figcaption>
        </figure>;
      })}
    </div>
    <dialog ref={dialog} aria-label={`${event} photo viewer`} className="fixed inset-0 m-auto max-h-[92dvh] w-[min(94vw,64rem)] overflow-auto rounded-2xl border border-sky-300/40 bg-[#071323] p-4 text-white backdrop:bg-black/85 sm:p-6"
      onClose={() => { setOpen(false); gesture.current = null; trigger.current?.focus(); }}
      onKeyDown={e => { if(e.key === "ArrowLeft" || e.key === "ArrowRight"){ e.preventDefault(); move(e.key === "ArrowRight" ? 1 : -1); } }}>
      {current && <><div className="flex items-center justify-between gap-3"><p aria-live="polite" className="text-sm text-sky-200">{selected + 1} / {photos.length}{current.caption ? " · " + current.caption : ""}</p>
        <button autoFocus type="button" onClick={() => dialog.current?.close()} className="rounded-lg border border-sky-300/40 px-4 py-2 text-sm">Close</button></div>
        <div className="relative mx-auto mt-3 h-[min(63dvh,42rem)]" style={{ touchAction: "pan-y pinch-zoom" }} data-event-album-viewer
          onPointerDown={e => {
            if (!e.isPrimary || e.pointerType !== "touch" || photos.length < 2) return;
            gesture.current = { id: e.pointerId, x: e.clientX, y: e.clientY };
            e.currentTarget.setPointerCapture(e.pointerId);
          }}
          onPointerCancel={() => { gesture.current = null; }}
          onPointerUp={e => {
            const start = gesture.current;
            if (!start || start.id !== e.pointerId) return;
            gesture.current = null;
            const dx = e.clientX - start.x, dy = e.clientY - start.y;
            if (Math.abs(dx) >= 48 && Math.abs(dx) > Math.abs(dy) * 1.35) move(dx < 0 ? 1 : -1);
          }}>
          {open && <Image src={current.src} alt={current.caption ?? `${event}: ${current.kind === "poster" ? "event poster" : "photo " + (selected + 1)}`}
            fill sizes="(min-width: 1024px) 1024px, 90vw" draggable={false} className="object-contain" />}
        </div>
        <div className="mt-3 flex flex-wrap items-center justify-between gap-3">{photos.length > 1 && <><button type="button" onClick={() => move(-1)} className="rounded-lg border border-sky-300/40 px-4 py-2 text-sm">Previous</button><button type="button" onClick={() => move(1)} className="rounded-lg border border-sky-300/40 px-4 py-2 text-sm">Next</button></>}<a href={current.src} target="_blank" rel="noopener noreferrer" className="text-sm text-sky-200 underline">Open full-size image</a></div></>}
    </dialog>
  </>;
}
