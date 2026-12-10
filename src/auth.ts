import { cookies } from "next/headers";
import { readLocalStore, writeLocalStore } from "@/lib/local-store";

export const AUTH_COOKIE = "ag_session_uid";

export type AppSession = {
  user: {
    uid: string;
    name?: string | null;
    email?: string | null;
    image?: string | null;
  };
} | null;

/**
 * Zero-config session resolver for AI Geeks Chennai (runs identically in dev & production Node builds).
 * Reads `ag_session_uid` HTTP cookie and joins against local user store.
 */
export async function auth(): Promise<AppSession> {
  try {
    const store = await cookies();
    const uid = store.get(AUTH_COOKIE)?.value;
    if (!uid) return null;
    const data = readLocalStore();
    const user = data.users.find((u) => u.id === uid);
    if (!user) return null;
    return {
      user: {
        uid: user.id,
        name: user.display_name || user.name,
        email: user.email,
        image: user.image,
      },
    };
  } catch {
    return null;
  }
}

export async function signInLocal(profile?: {
  email?: string;
  name?: string;
  role?: "builder" | "organiser";
}) {
  const data = readLocalStore();
  if (profile?.role === "organiser") {
    return data.users.find((u) => u.id === "usr_demo_organiser") ?? data.users[0];
  }
  if (!profile?.email) {
    return data.users.find((u) => u.id === "usr_demo_builder") ?? data.users[0];
  }
  const email = profile.email.trim().toLowerCase();
  let user = data.users.find((u) => u.email?.toLowerCase() === email);
  if (!user) {
    user = {
      id: `usr_${Date.now().toString(36)}`,
      google_sub: `local-${email}`,
      email,
      name: profile.name?.trim() || email.split("@")[0],
      image: "/images/speakers/speaker-03.webp",
      display_name: profile.name?.trim() || null,
      created_at: Date.now(),
      is_admin: 0,
    };
    data.users.push(user);
    writeLocalStore();
  }
  return user;
}

export const handlers = {
  GET: async () => {
    const session = await auth();
    return Response.json(session ?? {});
  },
  POST: async () => {
    const session = await auth();
    return Response.json(session ?? {});
  },
};
