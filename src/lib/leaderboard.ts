import "server-only";
import { readLocalStore, writeLocalStore } from "@/lib/local-store";
import { newScoreId } from "@/lib/id";

export type GameScoreRecord = {
  id: string;
  user_id: string;
  game_id: string;
  score: number;
  time_ms: number;
  moves: number;
  level_data: string | null;
  created_at: number;
  attempt_number?: number;
  variant: string;
};

export type LeaderboardEntry = {
  id: string;
  userId: string;
  userName: string;
  userImage: string | null;
  gameId: string;
  score: number;
  timeMs: number;
  moves: number;
  levelData?: string | null;
  createdAt: number;
  attemptNumber?: number;
  variant?: string;
  rank?: number;
};

export type OverallLeaderboardEntry = {
  userId: string;
  userName: string;
  userImage: string | null;
  totalScore: number;
  gamesPlayed: number;
  fastestTimeMs: number;
  lastPlayedAt: number;
  rank?: number;
};

export async function saveGameScore(params: {
  id?: string;
  userId: string;
  gameId: string;
  score: number;
  timeMs: number;
  moves?: number;
  levelData?: string | null;
  variant?: string;
}): Promise<GameScoreRecord> {
  const store = readLocalStore();
  const prior = store.scores.filter(
    (s) => s.user_id === params.userId && s.game_id === params.gameId,
  );
  const record: GameScoreRecord = {
    id: params.id ?? newScoreId(),
    user_id: params.userId,
    game_id: params.gameId,
    score: Math.max(0, Math.floor(params.score)),
    time_ms: Math.max(0, Math.floor(params.timeMs)),
    moves: Math.max(0, Math.floor(params.moves ?? 0)),
    level_data: params.levelData ?? null,
    created_at: Date.now(),
    attempt_number: prior.length + 1,
    variant: params.variant ?? "",
  };
  store.scores.push({
    ...record,
    attempt_number: prior.length + 1,
  });
  writeLocalStore();
  return record;
}

export async function getGameLeaderboard(
  gameId: string,
  variant: string,
  limit = 50,
): Promise<LeaderboardEntry[]> {
  const store = readLocalStore();
  const userMap = new Map(store.users.map((u) => [u.id, u]));
  const filtered = store.scores
    .filter((s) => s.game_id === gameId && s.variant === variant)
    .sort((a, b) => b.score - a.score || a.time_ms - b.time_ms || a.created_at - b.created_at);

  const seen = new Set<string>();
  const out: LeaderboardEntry[] = [];
  for (const row of filtered) {
    if (seen.has(row.user_id)) continue;
    seen.add(row.user_id);
    const u = userMap.get(row.user_id);
    out.push({
      id: row.id,
      userId: row.user_id,
      userName: u?.display_name || u?.name || "AI Geeks Player",
      userImage: u?.image ?? null,
      gameId: row.game_id,
      score: row.score,
      timeMs: row.time_ms,
      moves: row.moves,
      levelData: row.level_data,
      createdAt: row.created_at,
      attemptNumber: row.attempt_number || 1,
      variant: row.variant,
      rank: out.length + 1,
    });
    if (out.length >= limit) break;
  }
  return out;
}

export async function getOverallLeaderboard(limit = 50): Promise<OverallLeaderboardEntry[]> {
  const store = readLocalStore();
  const userMap = new Map(store.users.map((u) => [u.id, u]));
  const bestPerUser = new Map<
    string,
    Map<string, { score: number; timeMs: number; created: number }>
  >();

  for (const s of store.scores) {
    let perGame = bestPerUser.get(s.user_id);
    if (!perGame) {
      perGame = new Map();
      bestPerUser.set(s.user_id, perGame);
    }
    const existing = perGame.get(s.game_id);
    if (
      !existing ||
      s.score > existing.score ||
      (s.score === existing.score && s.time_ms < existing.timeMs)
    ) {
      perGame.set(s.game_id, {
        score: s.score,
        timeMs: s.time_ms,
        created: s.created_at,
      });
    }
  }

  const aggregated: OverallLeaderboardEntry[] = [];
  for (const [userId, perGame] of bestPerUser.entries()) {
    let totalScore = 0;
    let fastestTimeMs = Infinity;
    let lastPlayedAt = 0;
    for (const g of perGame.values()) {
      totalScore += g.score;
      if (g.timeMs < fastestTimeMs) fastestTimeMs = g.timeMs;
      if (g.created > lastPlayedAt) lastPlayedAt = g.created;
    }
    const u = userMap.get(userId);
    aggregated.push({
      userId,
      userName: u?.display_name || u?.name || "AI Geeks Player",
      userImage: u?.image ?? null,
      totalScore,
      gamesPlayed: perGame.size,
      fastestTimeMs: fastestTimeMs === Infinity ? 0 : fastestTimeMs,
      lastPlayedAt,
    });
  }

  return aggregated
    .sort((a, b) => b.totalScore - a.totalScore || b.gamesPlayed - a.gamesPlayed)
    .slice(0, limit)
    .map((entry, idx) => ({ ...entry, rank: idx + 1 }));
}

export async function getUserGameScores(userId: string): Promise<GameScoreRecord[]> {
  const store = readLocalStore();
  return store.scores
    .filter((s) => s.user_id === userId)
    .sort((a, b) => b.created_at - a.created_at);
}
