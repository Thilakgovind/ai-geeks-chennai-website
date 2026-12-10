import "server-only";
import { readLocalStore, writeLocalStore } from "@/lib/local-store";

export async function listFavorites(userId: string): Promise<string[]> {
  const store = readLocalStore();
  return [...(store.favorites[userId] ?? [])];
}

export async function addFavorite(userId: string, sessionKey: string): Promise<void> {
  const store = readLocalStore();
  const current = new Set(store.favorites[userId] ?? []);
  current.add(sessionKey);
  store.favorites[userId] = [...current];
  writeLocalStore();
}

export async function removeFavorite(userId: string, sessionKey: string): Promise<void> {
  const store = readLocalStore();
  const current = new Set(store.favorites[userId] ?? []);
  current.delete(sessionKey);
  store.favorites[userId] = [...current];
  writeLocalStore();
}

export async function countFavorites(userId: string): Promise<number> {
  const store = readLocalStore();
  return (store.favorites[userId] ?? []).length;
}

export async function listUserIdsForSession(sessionKey: string): Promise<string[]> {
  const store = readLocalStore();
  return Object.entries(store.favorites)
    .filter(([, keys]) => keys.includes(sessionKey))
    .map(([uid]) => uid);
}
