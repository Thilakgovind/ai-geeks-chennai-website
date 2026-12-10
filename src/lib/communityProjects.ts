import "server-only";
import { randomUUID } from "node:crypto";
import { mkdirSync } from "node:fs";
import path from "node:path";
import { DatabaseSync } from "node:sqlite";
import { z } from "zod";

const url = z.string().trim().max(400).refine((value) => {
  try {
    const parsed = new URL(value);
    return parsed.protocol === "https:" && Boolean(parsed.hostname) && !parsed.username && !parsed.password;
  } catch { return false; }
}, "Use an HTTPS project link.");
export const projectSubmission = z.object({
  title: z.string().trim().min(3).max(100),
  author: z.string().trim().min(2).max(80),
  summary: z.string().trim().min(20).max(700),
  link: url,
});

export function projectDataDirectory(): string | null {
  const configured = process.env.AIG_PROJECT_DATA_DIR?.trim();
  if (configured && path.isAbsolute(configured)) return configured;
  return process.env.NODE_ENV === "production" ? null : path.join(process.cwd(), ".data", "projects");
}

export type Project = z.infer<typeof projectSubmission> & { id: string };

function withDb<T>(run: (db: DatabaseSync) => T): T {
  const directory = projectDataDirectory();
  if (!directory) throw new Error("Project storage is not configured.");
  mkdirSync(directory, { recursive: true });
  const db = new DatabaseSync(path.join(directory, "submissions.sqlite"));
  try {
    db.exec(`PRAGMA busy_timeout=5000;
      CREATE TABLE IF NOT EXISTS projects (
        id TEXT PRIMARY KEY,
        title TEXT NOT NULL, author TEXT NOT NULL, summary TEXT NOT NULL, link TEXT NOT NULL UNIQUE,
        submitted INTEGER NOT NULL, decided INTEGER,
        state TEXT NOT NULL CHECK (state IN ('pending', 'approved', 'declined'))
      );`);
    return run(db);
  } finally { db.close(); }
}

export function listApprovedProjects(): Project[] {
  if (!projectDataDirectory()) return [];
  return withDb((db) => db.prepare("SELECT id,title,author,summary,link FROM projects WHERE state = 'approved' ORDER BY decided DESC LIMIT 200").all() as Project[]);
}
export function listPendingProjects(): Project[] {
  return withDb((db) => db.prepare("SELECT id,title,author,summary,link FROM projects WHERE state = 'pending' ORDER BY submitted LIMIT 300").all() as Project[]);
}
export function addProject(p: z.infer<typeof projectSubmission>): "accepted" | "unavailable" {
  return withDb((db) => {
    const result = db.prepare(`INSERT OR IGNORE INTO projects (id,title,author,summary,link,submitted,state)
      SELECT ?,?,?,?,?,?,'pending' WHERE (SELECT COUNT(*) FROM projects WHERE state='pending') < 300`)
      .run(randomUUID(),p.title,p.author,p.summary,p.link,Date.now());
    return Number(result.changes) === 1 ? "accepted" : "unavailable";
  });
}

export function decideProject(id: string, state: "approved" | "declined"): boolean {
  return withDb((db) => Number(db.prepare("UPDATE projects SET state=?, decided=? WHERE id=? AND state='pending'")
    .run(state,Date.now(),id).changes) === 1);
}
