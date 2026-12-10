"use client";

import { useState, type ReactNode } from "react";

const views = {
  all: "",
  "2026": "[&_[data-archive-year]:not([data-archive-year='2026'])]:hidden",
  "2025": "[&_[data-archive-year]:not([data-archive-year='2025'])]:hidden",
  "2024": "[&_[data-archive-year]:not([data-archive-year='2024'])]:hidden",
  undated: "[&_[data-archive-year]:not([data-archive-year='undated'])]:hidden",
} as const;

export function ArchiveYearFilter({ counts, children }: { counts: Partial<Record<keyof typeof views, number>>; children: ReactNode }) {
  const [active, setActive] = useState<keyof typeof views>("all");
  return <>
    <div className="mb-4 flex flex-wrap gap-2" aria-label="Filter event archive by year">
      {(Object.keys(views) as (keyof typeof views)[]).filter(year=>counts[year]).map(year=>
        <button type="button" key={year} aria-pressed={active===year} onClick={()=>setActive(year)}
          className="rounded-full border border-[#91AAD5]/50 px-4 py-2 text-sm font-semibold aria-pressed:bg-[#F7EFE1] aria-pressed:text-[#090D26]">
          {year==="all"?"All years":year==="undated"?"Date unconfirmed":year}
        </button>)}
    </div>
    <p aria-live="polite" className="mb-4 text-sm text-[#C3D0EB]">{counts[active] || 0} archived events</p>
    <div className={views[active]}>{children}</div>
  </>;
}
