import "server-only";
import { auth } from "@/auth";
import { getAccess, manageableTracks, grantableTracks } from "@/lib/admin";
import { readLocalStore, writeLocalStore } from "@/lib/local-store";
import { hallTestIdentities } from "@/lib/hall-test-identities";
import type { HallActor, HallMutation, HallSnapshot } from "@/lib/hall-model";

export async function hallEnvironment() {
  return {
    HALL_LOCAL_TEST: process.env.HALL_LOCAL_TEST ?? "1",
    ADMIN_EMAILS: process.env.ADMIN_EMAILS ?? "organiser@aigeeks.community",
  };
}

export function localHallRequest(request: Request, _env?: unknown) {
  const host = new URL(
    `http://${request.headers.get("host") ?? new URL(request.url).host}`,
  ).hostname;
  return ["localhost", "127.0.0.1", "[::1]"].includes(host);
}

export async function hallActor(request: Request): Promise<HallActor | null> {
  const roleCookie = request.headers
    .get("cookie")
    ?.match(/(?:^|;\s*)hall-dev=([^;]+)/)?.[1];
  if (localHallRequest(request) && roleCookie) {
    const identity = hallTestIdentities.find((i) => i.value === roleCookie);
    if (identity && roleCookie !== "public") {
      return {
        id: `dev:${roleCookie}`,
        organizer: roleCookie === "organizer",
        ...(identity.zones === null
          ? {}
          : { zones: identity.zones, adminZones: identity.adminZones }),
      };
    }
    if (roleCookie === "unassigned") {
      return { id: "dev:unassigned", organizer: false, zones: [], adminZones: [] };
    }
  }

  const session = await auth();
  if (!session?.user?.uid) return null;
  const access = await getAccess(session.user.uid);
  if (!access) {
    return {
      id: session.user.uid,
      organizer: false,
      zones: [],
      adminZones: [],
    };
  }
  return {
    id: session.user.uid,
    organizer: access.isSuper,
    zones: [...manageableTracks(access)],
    adminZones: [...grantableTracks(access)],
  };
}

export async function hallService(path: string, data?: unknown): Promise<Response> {
  const store = readLocalStore();
  const h = store.hallState;

  if (path === "/snapshot") {
    const snapshot: HallSnapshot = {
      revision: h.revision,
      serverNow: Date.now(),
      clock: h.clock,
      occupancy: h.occupancy,
      promotions: h.promotions,
      sessions: h.sessions,
    };
    return Response.json(snapshot);
  }

  if (path === "/access") {
    const actor = data as HallActor | undefined;
    return Response.json({
      actor: actor ?? null,
      canEditAny: Boolean(actor?.organizer || (actor?.zones?.length ?? 0) > 0),
    });
  }

  if (path === "/write") {
    const payload = data as { actor?: HallActor; mutation?: HallMutation } | undefined;
    const m = payload?.mutation;
    const actor = payload?.actor;
    if (!m || !actor) {
      return Response.json({ error: "Invalid hall write payload" }, { status: 400 });
    }
    const now = Date.now();
    if (m.kind === "occupancy") {
      const target = h.occupancy.find((o) => o.zone === m.zone);
      if (target) {
        target.occupied = Math.max(0, Math.min(100, Math.round(m.occupied)));
        target.revision += 1;
        target.updated_at = now;
      } else {
        h.occupancy.push({
          zone: m.zone,
          occupied: Math.max(0, Math.min(100, Math.round(m.occupied))),
          revision: 1,
          updated_at: now,
        });
      }
      h.revision += 1;
    } else if (m.kind === "promotions") {
      h.promotions = m.promotions;
      h.revision += 1;
    } else if (m.kind === "session") {
      h.sessions = h.sessions.filter((s) => s.session !== m.session);
      h.sessions.push({ session: m.session, status: m.status, updated_at: now });
      h.revision += 1;
    } else if (m.kind === "clock") {
      h.clock = m.now;
      h.revision += 1;
    } else if (m.kind === "reset") {
      h.occupancy.forEach((o) => {
        o.occupied = 40;
        o.revision += 1;
        o.updated_at = now;
      });
      h.promotions = [];
      h.sessions = [];
      h.clock = null;
      h.revision += 1;
    }
    writeLocalStore();
    return Response.json({
      revision: h.revision,
      serverNow: now,
      clock: h.clock,
      occupancy: h.occupancy,
      promotions: h.promotions,
      sessions: h.sessions,
    });
  }

  return Response.json({ error: "Unknown hall endpoint" }, { status: 404 });
}

export async function sameOrigin(request: Request) {
  const origin = request.headers.get("origin");
  if (!origin) return true;
  const host = request.headers.get("host") ?? new URL(request.url).host;
  return origin === `https://${host}` || origin === `http://${host}`;
}
