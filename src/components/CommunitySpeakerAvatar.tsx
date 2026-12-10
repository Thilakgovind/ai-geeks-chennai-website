import Image from "next/image";
import { speakerPortraits } from "@/data/community-archive/speakerPortraits";

export function CommunitySpeakerAvatar({ name }: { name: string }) {
  const portrait = speakerPortraits[name];
  const initials = name.split(/\s+/).filter(Boolean).slice(0, 2).map(word => word[0]).join("");
  const crop = portrait?.crop;
  return <span className="relative isolate grid size-14 shrink-0 place-items-center overflow-hidden rounded-2xl border border-sky-200/30 bg-gradient-to-br from-sky-100/20 to-sky-900/40 text-sm font-bold tracking-wide text-sky-100 shadow-lg shadow-sky-950/50" aria-hidden="true">
    {portrait ? crop ? <Image src={portrait.src} alt="" width={crop.width} height={crop.height}
      sizes="(max-width: 640px) 400px, 640px"
      className="absolute max-w-none"
      style={{ width: `${(crop.width / crop.size) * 100}%`, height: "auto", left: `${(-crop.x / crop.size) * 100}%`, top: `${(-crop.y / crop.size) * 100}%` }}
    /> : <Image src={portrait.src} alt="" fill sizes="56px" className="object-cover" /> : initials}
  </span>;
}
