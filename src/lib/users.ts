import "server-only";
import { readLocalStore, writeLocalStore } from "@/lib/local-store";
import { newUserId } from "@/lib/id";

export type UserRecord = {
  id: string;
  google_sub: string;
  email: string | null;
  name: string | null;
  image: string | null;
  display_name: string | null;
  created_at: number;
  is_admin: number;
};

export async function upsertUserByGoogle(profile: {
  sub: string;
  email?: string | null;
  name?: string | null;
  image?: string | null;
}): Promise<UserRecord> {
  const store = readLocalStore();
  const existing = store.users.find((u) => u.google_sub === profile.sub);
  if (existing) {
    existing.email = profile.email ?? existing.email;
    existing.name = profile.name ?? existing.name;
    existing.image = profile.image ?? existing.image;
    writeLocalStore();
    return existing;
  }
  const row: UserRecord = {
    id: newUserId(),
    google_sub: profile.sub,
    email: profile.email ?? null,
    name: profile.name ?? null,
    image: profile.image ?? "/images/speakers/speaker-01.webp",
    display_name: null,
    created_at: Date.now(),
    is_admin: 0,
  };
  store.users.push(row);
  writeLocalStore();
  return row;
}

export async function getUserById(id: string): Promise<UserRecord | null> {
  const store = readLocalStore();
  return store.users.find((u) => u.id === id) ?? null;
}

export async function listUsersWithTicketNames(): Promise<Array<UserRecord & { ticket_name: string | null }>> {
  const store = readLocalStore();
  const ticketByEmail = new Map(store.tickets.map((t) => [t.email.toLowerCase(), t.ticket_name]));
  const claimedByUser = new Map(store.ticketClaims.map((c) => [c.user_id, c.ticket_email.toLowerCase()]));

  return [...store.users]
    .sort((a, b) => b.created_at - a.created_at)
    .map((user) => {
      const claimed = claimedByUser.get(user.id);
      const ticketName =
        (claimed ? ticketByEmail.get(claimed) : undefined) ??
        (user.email ? ticketByEmail.get(user.email.toLowerCase()) : undefined) ??
        null;
      return { ...user, ticket_name: ticketName };
    });
}
