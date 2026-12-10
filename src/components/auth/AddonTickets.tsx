"use client";

import { useState } from "react";
import { GlowButton } from "@/components/GlowButton";
import type { TicketAddon } from "@/lib/tickets";

export function AddonTickets({ addons }: { addons: TicketAddon[] }) {
  const [selectedId, setSelectedId] = useState("");

  if (addons.length === 0) return null;

  const selected = addons.find((a) => a.booking_id === selectedId) ?? null;
  const label = (a: TicketAddon) => a.ticket_name ?? `Add-on ${a.booking_id.slice(0, 8)}`;

  return (
    <div className="mt-4">
      <p className="text-xs uppercase tracking-wide text-paper/50">Add-on passes</p>
      <div className="mt-2 flex flex-wrap items-center gap-3">
        <select
          aria-label="View add-on tickets"
          value={selectedId}
          onChange={(e) => setSelectedId(e.target.value)}
          className="rounded-md border border-paper/10 bg-paper/5 px-2.5 py-2 text-sm text-paper/80 transition-colors hover:bg-paper/10 focus:outline-none focus:ring-1 focus:ring-paper/30 [&>option]:bg-neutral-900 [&>option]:text-paper"
        >
          <option value="">View add-on passes…</option>
          {addons.map((a) => (
            <option key={a.booking_id} value={a.booking_id}>
              {label(a)}
            </option>
          ))}
        </select>

        {selected &&
          (selected.attachment_link ? (
            <GlowButton
              href={selected.attachment_link}
              target="_blank"
              rel="noreferrer"
              shape="pill"
              size="md"
            >
              View add-on pass →
            </GlowButton>
          ) : (
            <p className="text-sm text-paper/50">Sample pass recorded for check-in.</p>
          ))}
      </div>
    </div>
  );
}
