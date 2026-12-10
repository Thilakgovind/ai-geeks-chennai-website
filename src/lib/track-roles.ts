import "server-only";
import { readLocalStore, writeLocalStore } from "@/lib/local-store";

export type TrackRole = "admin" | "track_lead";
export type TrackRoleGrant = { track: string; role: TrackRole };

export async function listRolesForUser(userId: string): Promise<TrackRoleGrant[]> {
  const store = readLocalStore();
  return store.trackRoles
    .filter((r) => r.user_id === userId)
    .map((r) => ({ track: r.track, role: r.role }));
}

export async function listAllRoles(): Promise<Map<string, TrackRoleGrant[]>> {
  const store = readLocalStore();
  const byUser = new Map<string, TrackRoleGrant[]>();
  for (const r of store.trackRoles) {
    byUser.set(r.user_id, [...(byUser.get(r.user_id) ?? []), { track: r.track, role: r.role }]);
  }
  return byUser;
}

export async function setTrackRole(
  userId: string,
  track: string,
  role: TrackRole | null,
  grantedBy: string | null,
): Promise<void> {
  const store = readLocalStore();
  store.trackRoles = store.trackRoles.filter((r) => !(r.user_id === userId && r.track === track));
  if (role !== null) {
    store.trackRoles.push({
      user_id: userId,
      track,
      role,
      granted_by: grantedBy,
      created_at: Date.now(),
    });
  }
  writeLocalStore();
}
