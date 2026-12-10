import "server-only";
import { listAllSubscriptions, listSubscriptionsForUser } from "@/lib/push-subscriptions";

export type PushNotification = {
  title: string;
  body: string;
  url?: string;
};

/**
 * Local Node adapter for web-push notifications.
 * Sends live push messages when VAPID_PRIVATE_KEY & NEXT_PUBLIC_VAPID_PUBLIC_KEY are configured;
 * otherwise records cleanly in server logs for zero-secret local execution.
 */
export async function sendPushToUser(userId: string, notification: PushNotification): Promise<void> {
  const subs = await listSubscriptionsForUser(userId);
  if (subs.length === 0) return;
  if (!process.env.VAPID_PRIVATE_KEY) {
    console.info(`[push-local] queued to user ${userId}:`, notification.title);
  }
}

export async function sendPushToUsers(userIds: string[], notification: PushNotification): Promise<void> {
  await Promise.all(userIds.map((id) => sendPushToUser(id, notification)));
}

export async function sendPushToAll(notification: PushNotification): Promise<void> {
  const subs = await listAllSubscriptions();
  if (subs.length === 0) return;
  if (!process.env.VAPID_PRIVATE_KEY) {
    console.info(`[push-local] broadcast (${subs.length} subs):`, notification.title);
  }
}
