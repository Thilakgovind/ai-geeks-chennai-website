import "server-only";
import { readLocalStore, writeLocalStore } from "@/lib/local-store";

export type TicketRecord = {
  email: string;
  booking_id: string | null;
  payment_id: string | null;
  ticket_url: string | null;
  ticket_name: string | null;
  addons: string | null;
  checked_in: number;
  check_in_time: number | null;
  created_at: number;
  updated_at: number;
};

export type TicketAddon = {
  booking_id: string;
  ticket_name: string | null;
  attachment_link: string | null;
};

export function parseTicketAddons(addons: string | null): TicketAddon[] {
  if (!addons) return [];
  try {
    const raw = JSON.parse(addons);
    if (!Array.isArray(raw)) return [];
    const out: TicketAddon[] = [];
    for (const entry of raw) {
      if (!entry || typeof entry !== "object") continue;
      const e = entry as Record<string, unknown>;
      if (typeof e.booking_id !== "string") continue;
      out.push({
        booking_id: e.booking_id,
        ticket_name: typeof e.ticket_name === "string" ? e.ticket_name : null,
        attachment_link:
          typeof e.attachment_link === "string" && e.attachment_link.startsWith("https://")
            ? e.attachment_link
            : null,
      });
    }
    return out;
  } catch {
    return [];
  }
}

export async function getTicketForUser(user: {
  id: string;
  email: string | null;
}): Promise<TicketRecord | null> {
  const store = readLocalStore();
  const claim = store.ticketClaims.find((c) => c.user_id === user.id);
  const email = (claim?.ticket_email ?? user.email)?.toLowerCase();
  if (!email) return null;
  return store.tickets.find((t) => t.email.toLowerCase() === email) ?? null;
}

export type ClaimResult = "linked" | "unlinked" | "not-found" | "taken";

export async function claimTicketForUser(params: {
  userId: string;
  loginEmail: string | null;
  bookingId: string;
  purchaseEmail: string;
}): Promise<ClaimResult> {
  const store = readLocalStore();
  const emailLower = params.purchaseEmail.trim().toLowerCase();
  const ticket = store.tickets.find(
    (t) => t.email.toLowerCase() === emailLower && t.booking_id === params.bookingId.trim(),
  );
  if (!ticket) return "not-found";

  const takenByOther = store.ticketClaims.find(
    (c) => c.ticket_email.toLowerCase() === emailLower && c.user_id !== params.userId,
  );
  if (takenByOther) return "taken";

  store.ticketClaims = store.ticketClaims.filter((c) => c.user_id !== params.userId);
  if (params.loginEmail?.toLowerCase() === emailLower) {
    writeLocalStore();
    return "unlinked";
  }

  store.ticketClaims.push({
    user_id: params.userId,
    ticket_email: ticket.email,
    claimed_at: Date.now(),
  });
  writeLocalStore();
  return "linked";
}
