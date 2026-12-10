import "server-only";
import fs from "node:fs";
import path from "node:path";
import type { GameResult } from "@/lib/game-rules";

export type LocalUser = {
  id: string;
  google_sub: string;
  email: string | null;
  name: string | null;
  image: string | null;
  display_name: string | null;
  created_at: number;
  is_admin: number;
};

export type LocalTicket = {
  email: string;
  booking_id: string | null;
  payment_id: string | null;
  ticket_url: string | null;
  ticket_name: string | null;
  addons: string | null;
  checked_in: number;
  check_in_time: number | null;
  created_at: number;
  updated_at: number;
};

export type LocalTicketClaim = {
  user_id: string;
  ticket_email: string;
  claimed_at: number;
};

export type LocalScore = {
  id: string;
  user_id: string;
  game_id: string;
  score: number;
  time_ms: number;
  moves: number;
  level_data: string | null;
  created_at: number;
  attempt_number: number;
  variant: string;
};

export type LocalGameSession = {
  id: string;
  gameId: "jigsaw" | "crossword" | "memory" | "typing";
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

export type LocalPushSub = {
  id: string;
  user_id: string;
  endpoint: string;
  p256dh: string;
  auth: string;
  created_at: number;
};

export type LocalTrackRole = {
  user_id: string;
  track: string;
  role: "admin" | "track_lead";
  granted_by: string | null;
  created_at: number;
};

export type LocalHallState = {
  revision: number;
  clock: number | null;
  occupancy: { zone: string; occupied: number; revision: number; updated_at: number }[];
  promotions: { session: string; recommended: boolean; position: number | null }[];
  sessions: { session: string; status: "started" | "ended"; updated_at: number }[];
};

export type LocalStoreData = {
  users: LocalUser[];
  favorites: Record<string, string[]>;
  tickets: LocalTicket[];
  ticketClaims: LocalTicketClaim[];
  scores: LocalScore[];
  gameSessions: Record<string, LocalGameSession>;
  sessionStatuses: Record<string, "upcoming" | "started" | "ended">;
  trackRoles: LocalTrackRole[];
  pushSubscriptions: LocalPushSub[];
  hallState: LocalHallState;
};

const STORE_DIR = path.join(process.cwd(), ".data");
const STORE_FILE = path.join(STORE_DIR, "aigeeks-runtime.json");

function seedDefaultData(): LocalStoreData {
  const now = Date.now();
  return {
    users: [
      {
        id: "usr_demo_builder",
        google_sub: "demo-builder-chennai",
        email: "builder@aigeeks.community",
        name: "Aarav Menon (Demo Builder)",
        image: "/images/speakers/speaker-01.webp",
        display_name: "Aarav M.",
        created_at: now - 86_400_000 * 4,
        is_admin: 0,
      },
      {
        id: "usr_demo_organiser",
        google_sub: "demo-organiser-chennai",
        email: "organiser@aigeeks.community",
        name: "Kavya Sundaram (Organiser)",
        image: "/images/speakers/speaker-02.webp",
        display_name: "Kavya S.",
        created_at: now - 86_400_000 * 10,
        is_admin: 1,
      },
    ],
    favorites: {
      usr_demo_builder: [],
    },
    tickets: [
      {
        email: "builder@aigeeks.community",
        booking_id: "AG-2026-001",
        payment_id: "pay_demo_chennai_01",
        ticket_url: "#sample-pass",
        ticket_name: "Builder Full Pass · Early Cohort",
        addons: JSON.stringify([
          { booking_id: "AG-2026-ADD-01", ticket_name: "AI Agents Hands-on Lab", attachment_link: null },
        ]),
        checked_in: 0,
        check_in_time: null,
        created_at: now - 86_400_000 * 3,
        updated_at: now - 86_400_000 * 3,
      },
    ],
    ticketClaims: [],
    scores: [
      {
        id: "scr_seed_01",
        user_id: "usr_demo_builder",
        game_id: "memory",
        score: 940,
        time_ms: 21_400,
        moves: 14,
        level_data: "8 pairs",
        created_at: now - 36_000_000,
        attempt_number: 1,
        variant: "8",
      },
      {
        id: "scr_seed_02",
        user_id: "usr_demo_organiser",
        game_id: "typing",
        score: 880,
        time_ms: 30_000,
        moves: 68,
        level_data: "68 WPM · 98%",
        created_at: now - 24_000_000,
        attempt_number: 1,
        variant: "time-30",
      },
      {
        id: "scr_seed_03",
        user_id: "usr_demo_builder",
        game_id: "jigsaw",
        score: 910,
        time_ms: 34_500,
        moves: 22,
        level_data: "3x3 swap",
        created_at: now - 12_000_000,
        attempt_number: 1,
        variant: "3",
      },
    ],
    gameSessions: {},
    sessionStatuses: {},
    trackRoles: [
      {
        user_id: "usr_demo_organiser",
        track: "d7-auditorium",
        role: "admin",
        granted_by: "system",
        created_at: now - 86_400_000 * 10,
      },
    ],
    pushSubscriptions: [],
    hallState: {
      revision: 1,
      clock: null,
      occupancy: [
        { zone: "d7-auditorium", occupied: 64, revision: 1, updated_at: now },
        { zone: "d7-amphitheater", occupied: 42, revision: 1, updated_at: now },
        { zone: "agent-wars", occupied: 78, revision: 1, updated_at: now },
        { zone: "lightning", occupied: 35, revision: 1, updated_at: now },
        { zone: "vibe-coding", occupied: 52, revision: 1, updated_at: now },
        { zone: "raman-hall", occupied: 48, revision: 1, updated_at: now },
        { zone: "pitchathon", occupied: 30, revision: 1, updated_at: now },
        { zone: "creators-lounge", occupied: 22, revision: 1, updated_at: now },
        { zone: "meetup-lounge", occupied: 18, revision: 1, updated_at: now },
      ],
      promotions: [],
      sessions: [],
    },
  };
}

const g = globalThis as unknown as { __agLocalStore?: LocalStoreData };

export function readLocalStore(): LocalStoreData {
  if (!g.__agLocalStore) {
    try {
      if (fs.existsSync(STORE_FILE)) {
        g.__agLocalStore = JSON.parse(fs.readFileSync(STORE_FILE, "utf8")) as LocalStoreData;
      } else {
        g.__agLocalStore = seedDefaultData();
      }
    } catch {
      g.__agLocalStore = seedDefaultData();
    }
  }
  return g.__agLocalStore;
}

export function writeLocalStore(): void {
  if (!g.__agLocalStore) return;
  try {
    fs.mkdirSync(STORE_DIR, { recursive: true });
    fs.writeFileSync(STORE_FILE, JSON.stringify(g.__agLocalStore, null, 2));
  } catch {
    // Non-fatal in read-only environments
  }
}

export function isLocalAdminEmail(email: string | null | undefined): boolean {
  if (!email) return false;
  const e = email.trim().toLowerCase();
  if (e === "organiser@aigeeks.community" || e === "admin@aigeeks.community") return true;
  const envList = (process.env.ADMIN_EMAILS ?? "")
    .split(",")
    .map((x) => x.trim().toLowerCase())
    .filter(Boolean);
  return envList.includes(e);
}
