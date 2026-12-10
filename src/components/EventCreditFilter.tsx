"use client";

import { useSyncExternalStore, type ReactNode } from "react";

type CreditGroup = { slug: string; title: string; card: ReactNode };
const filterEvent = "aig-event-credit-filter";

function currentFilter() {
  return new URLSearchParams(window.location.search).get("event") ?? "";
}

function subscribe(listener: () => void) {
  window.addEventListener("popstate", listener);
  window.addEventListener(filterEvent, listener);
  return () => {
    window.removeEventListener("popstate", listener);
    window.removeEventListener(filterEvent, listener);
  };
}

export function EventCreditFilter({ groups }: { groups: CreditGroup[] }) {
  const slug = useSyncExternalStore(subscribe, currentFilter, () => "");
  const group = groups.find(item => item.slug === slug);
  function select(next: string) {
    const url = new URL(window.location.href);
    if (next) url.searchParams.set("event", next);
    else url.searchParams.delete("event");
    if (!url.hash) url.hash = "past-credits";
    window.history.pushState(null, "", url);
    window.dispatchEvent(new Event(filterEvent));
  }

  return <>
    <div className="mt-4 flex flex-wrap items-end gap-3 rounded-2xl border border-[#E4B577]/40 bg-gradient-to-br from-[#3A2827] to-[#242438] p-4 sm:p-5">
      <label className="grid w-full gap-1.5 text-sm font-semibold text-[#FBE7CA] sm:max-w-sm">
        Find credits for an event
        <select className="min-h-11 w-full rounded-xl border border-[#E4B577]/55 bg-[#222031] px-3 text-[#FFF3E1] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FFE0AF]"
          value={group?.slug ?? ""} onChange={event => select(event.target.value)}>
          <option value="">All past events</option>
          {groups.map(option => <option key={option.slug} value={option.slug}>{option.title}</option>)}
        </select>
      </label>
      <p aria-live="polite" className="text-sm text-[#F4D9AE]">{group ? "Showing credits for " + group.title : groups.length + " past events"}</p>
    </div>
    <div className="mt-4 grid items-start gap-4 md:grid-cols-2" data-event-credit-list>
      {(group ? [group] : groups).map(item => <div key={item.slug} data-credit-event={item.slug}>{item.card}</div>)}
    </div>
  </>;
}
