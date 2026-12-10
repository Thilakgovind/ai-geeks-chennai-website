import "server-only";
import { createHmac, randomBytes, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";

const COOKIE = "aig_project_review";
const MAX_AGE = 60 * 60;
export function leaderKey() {
  const key = process.env.AIG_PROJECT_LEADER_KEY?.trim();
  return key && key.length >= 32 ? key : null;
}
export function projectSafeEqual(a: string, b: string): boolean {
  const digest = (s: string) => createHmac("sha256", "aigeeks-project-review-compare").update(s).digest();
  return timingSafeEqual(digest(a), digest(b));
}
const signature = (token: string, key: string) => createHmac("sha256", key).update("aigeeks-project-review:" + token).digest("hex");

export async function hasLeaderAccess() {
  const key = leaderKey();
  const cookie = (await cookies()).get(COOKIE)?.value;
  if (!key || !cookie || !/^\d{10}\.[\da-f]{32}\.[\da-f]{64}$/.test(cookie)) return false;
  const [expiry, nonce, sig] = cookie.split(".");
  return Number(expiry) > Date.now() / 1000 && projectSafeEqual(signature(expiry + "." + nonce, key), sig);
}
export async function unlockLeader(secret: string) {
  const key = leaderKey();
  if (!key || secret.length > 300 || !projectSafeEqual(secret.trim(), key)) return false;
  const token = (Math.floor(Date.now()/1000) + MAX_AGE) + "." + randomBytes(16).toString("hex");
  (await cookies()).set(COOKIE, token + "." + signature(token, key), {
    httpOnly: true, sameSite: "strict", secure: process.env.NODE_ENV === "production",
    maxAge: MAX_AGE, path: "/",
  });
  return true;
}
export async function lockLeader() {
  (await cookies()).delete(COOKIE);
}
