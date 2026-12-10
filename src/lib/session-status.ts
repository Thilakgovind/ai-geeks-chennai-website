import "server-only";
import { readLocalStore, writeLocalStore } from "@/lib/local-store";

export type SessionStatus = "upcoming" | "started" | "ended";

export async function getSessionStatuses(): Promise<Record<string, SessionStatus>> {
  const store = readLocalStore();
  return { ...store.sessionStatuses };
}

export async function setSessionStatus(sessionKey: string, status: SessionStatus): Promise<void> {
  const store = readLocalStore();
  store.sessionStatuses[sessionKey] = status;
  writeLocalStore();
}
