import "server-only";
import { readLocalStore, writeLocalStore } from "@/lib/local-store";
import type { GameId, GameResult } from "@/lib/game-rules";

export type GameSession = {
  id: string;
  gameId: GameId;
  config: Record<string, unknown>;
  state: Record<string, unknown>;
  createdAt: number;
  begunAt: number | null;
  hints: number;
  checks: number;
  attempts: number;
  finishedAt: number | null;
  result: GameResult | null;
  userId: string | null;
  publishedAt: number | null;
};

const RETENTION_MS = 7 * 24 * 60 * 60 * 1000;

export async function createSession(
  s: Pick<GameSession, "id" | "gameId" | "config" | "state" | "begunAt">,
  now = Date.now(),
): Promise<void> {
  const store = readLocalStore();
  for (const [id, v] of Object.entries(store.gameSessions)) {
    if (now - v.createdAt > RETENTION_MS) delete store.gameSessions[id];
  }
  store.gameSessions[s.id] = {
    ...s,
    createdAt: now,
    hints: 0,
    checks: 0,
    attempts: 0,
    finishedAt: null,
    result: null,
    userId: null,
    publishedAt: null,
  };
  writeLocalStore();
}

export async function getSession(id: string): Promise<GameSession | null> {
  const store = readLocalStore();
  return (store.gameSessions[id] as GameSession | undefined) ?? null;
}

export async function markBegun(id: string, now = Date.now()): Promise<boolean> {
  const store = readLocalStore();
  const s = store.gameSessions[id];
  if (!s || s.begunAt !== null || s.finishedAt !== null) return false;
  s.begunAt = now;
  writeLocalStore();
  return true;
}

export async function spend(
  id: string,
  counter: "hints" | "checks" | "attempts",
  cap: number,
): Promise<number | null> {
  const store = readLocalStore();
  const s = store.gameSessions[id];
  if (!s || s.finishedAt !== null || s[counter] >= cap) return null;
  s[counter] += 1;
  writeLocalStore();
  return s[counter];
}

export async function finishSession(id: string, result: GameResult, now = Date.now()): Promise<boolean> {
  const store = readLocalStore();
  const s = store.gameSessions[id];
  if (!s || s.finishedAt !== null) return false;
  s.finishedAt = now;
  s.result = result;
  writeLocalStore();
  return true;
}

export async function claimForUser(
  id: string,
  userId: string,
  now = Date.now(),
): Promise<{ ok: true; result: GameResult } | { ok: false; reason: "unknown_session" | "not_finished" | "already_published" }> {
  const store = readLocalStore();
  const s = store.gameSessions[id];
  if (!s) return { ok: false, reason: "unknown_session" };
  if (!s.result || s.finishedAt === null) return { ok: false, reason: "not_finished" };
  if (s.publishedAt !== null) return { ok: false, reason: "already_published" };
  s.userId = userId;
  s.publishedAt = now;
  writeLocalStore();
  return { ok: true, result: s.result };
}

export async function releaseClaim(id: string): Promise<void> {
  const store = readLocalStore();
  const s = store.gameSessions[id];
  if (!s) return;
  s.userId = null;
  s.publishedAt = null;
  writeLocalStore();
}
