import "server-only";
import { auth } from "@/auth";
import { siteConfig } from "@/site.config";
import { isLocalAdminEmail } from "@/lib/local-store";
import { getUserById, type UserRecord } from "@/lib/users";
import { listRolesForUser, type TrackRole } from "@/lib/track-roles";

export type Access = {
  user: UserRecord;
  isSuper: boolean;
  roles: ReadonlyMap<string, TrackRole>;
};

export async function isAdminEmail(email: string | null | undefined): Promise<boolean> {
  return isLocalAdminEmail(email);
}

export async function getAccess(uid: string | undefined): Promise<Access | null> {
  if (!uid) return null;
  const user = await getUserById(uid);
  if (!user) return null;
  const isSuper = await isAdminEmail(user.email);
  const grants = isSuper ? [] : await listRolesForUser(user.id);
  if (!isSuper && grants.length === 0) return null;
  return { user, isSuper, roles: new Map(grants.map((g) => [g.track, g.role])) };
}

const ALL_TRACKS: readonly string[] = siteConfig.tracks.map((t) => t.slug);

export function manageableTracks(a: Access): readonly string[] {
  return a.isSuper ? ALL_TRACKS : [...a.roles.keys()];
}

export function canManageSession(a: Access, track: string | null): boolean {
  if (a.isSuper) return true;
  return track !== null && a.roles.has(track);
}

export function grantableTracks(a: Access): readonly string[] {
  if (a.isSuper) return ALL_TRACKS;
  return [...a.roles].filter(([, role]) => role === "admin").map(([track]) => track);
}

export function canViewPeople(a: Access): boolean {
  return grantableTracks(a).length > 0;
}

export async function requireAccessApi(): Promise<Access | Response> {
  const session = await auth();
  if (!session?.user?.uid) return Response.json({ error: "unauthorized" }, { status: 401 });
  const access = await getAccess(session.user.uid);
  if (!access) return Response.json({ error: "forbidden" }, { status: 403 });
  return access;
}
