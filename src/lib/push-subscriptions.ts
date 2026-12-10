import "server-only";
import { readLocalStore, writeLocalStore } from "@/lib/local-store";
import { newPushSubscriptionId } from "@/lib/id";

export type PushSubscriptionRecord = {
  endpoint: string;
  p256dh: string;
  auth: string;
};

export async function saveSubscription(userId: string, sub: PushSubscriptionRecord): Promise<void> {
  const store = readLocalStore();
  store.pushSubscriptions = store.pushSubscriptions.filter((s) => s.endpoint !== sub.endpoint);
  store.pushSubscriptions.push({
    id: newPushSubscriptionId(),
    user_id: userId,
    endpoint: sub.endpoint,
    p256dh: sub.p256dh,
    auth: sub.auth,
    created_at: Date.now(),
  });
  writeLocalStore();
}

export async function removeSubscription(endpoint: string): Promise<void> {
  const store = readLocalStore();
  store.pushSubscriptions = store.pushSubscriptions.filter((s) => s.endpoint !== endpoint);
  writeLocalStore();
}

export async function listSubscriptionsForUser(userId: string): Promise<PushSubscriptionRecord[]> {
  const store = readLocalStore();
  return store.pushSubscriptions
    .filter((s) => s.user_id === userId)
    .map(({ endpoint, p256dh, auth }) => ({ endpoint, p256dh, auth }));
}

export async function listAllSubscriptions(): Promise<PushSubscriptionRecord[]> {
  const store = readLocalStore();
  return store.pushSubscriptions.map(({ endpoint, p256dh, auth }) => ({ endpoint, p256dh, auth }));
}

export async function hasSubscription(userId: string): Promise<boolean> {
  const store = readLocalStore();
  return store.pushSubscriptions.some((s) => s.user_id === userId);
}
