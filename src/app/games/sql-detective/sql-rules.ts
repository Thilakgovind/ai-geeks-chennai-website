export const SQL_DETECTIVE_KEY = "aigeeks-sql-detective-v1";
type Row = { id: number; track: "AI" | "Web" | "Data"; score: number; reviewed: boolean };
export type Query = { sql: string; matches: (row: Row) => boolean };
const query = (sql: string, matches: Query["matches"]): Query => ({ sql, matches });
export function detectiveFor(day: string) {
  const n = Math.abs(Date.parse(day + "T00:00:00Z") / 86_400_000);
  const offset = n % 8;
  const limit = 70 + offset;
  const rows: Row[] = [
    { id: 101, track: "AI", score: limit, reviewed: true },
    { id: 102, track: "Web", score: limit + 10, reviewed: false },
    { id: 103, track: "Data", score: limit - 11, reviewed: true },
    { id: 104, track: "AI", score: limit + 12, reviewed: false },
    { id: 105, track: "Data", score: limit + 9, reviewed: false },
    { id: 106, track: "Web", score: limit - 7, reviewed: true },
  ];
  const cases = [
    {
      goal: "Find AI projects whose score is at least " + limit + ", including projects exactly on the cutoff.",
      note: "AND requires both conditions. The >= operator includes the cutoff itself.",
      queries: [
        query("track = 'AI' AND score >= " + limit, p => p.track === "AI" && p.score >= limit),
        query("track = 'AI' AND score > " + limit, p => p.track === "AI" && p.score > limit),
        query("track = 'AI' OR score >= " + limit, p => p.track === "AI" || p.score >= limit),
        query("track <> 'AI' AND score >= " + limit, p => p.track !== "AI" && p.score >= limit),
      ],
    },
    {
      goal: "Find projects in either the AI or Data track, but only if they have not been reviewed.",
      note: "Parentheses group the two allowed tracks together before AND applies the review condition.",
      queries: [
        query("(track = 'AI' OR track = 'Data') AND reviewed = FALSE", p => (p.track === "AI" || p.track === "Data") && !p.reviewed),
        query("track = 'AI' OR (track = 'Data' AND reviewed = FALSE)", p => p.track === "AI" || (p.track === "Data" && !p.reviewed)),
        query("(track = 'AI' OR track = 'Data') AND reviewed = TRUE", p => (p.track === "AI" || p.track === "Data") && p.reviewed),
        query("(track = 'AI' AND track = 'Data') OR reviewed = FALSE", p => String(p.track) === "AI" && String(p.track) === "Data" || !p.reviewed),
      ],
    },
    {
      goal: "Find reviewed projects with a score below " + limit + ". Exclude projects exactly on the cutoff.",
      note: "The strict < operator excludes the score at the cutoff, and AND discards unreviewed rows.",
      queries: [
        query("reviewed = TRUE AND score < " + limit, p => p.reviewed && p.score < limit),
        query("reviewed = TRUE AND score <= " + limit, p => p.reviewed && p.score <= limit),
        query("reviewed = TRUE OR score < " + limit, p => p.reviewed || p.score < limit),
        query("reviewed = FALSE AND score < " + limit, p => !p.reviewed && p.score < limit),
      ],
    },
    {
      goal: "Find every non-Web project, whether or not someone reviewed it.",
      note: "The SQL operator <> means not equal. No review condition is needed here.",
      queries: [
        query("track <> 'Web'", p => p.track !== "Web"),
        query("track = 'Web'", p => p.track === "Web"),
        query("track <> 'Web' AND reviewed = TRUE", p => p.track !== "Web" && p.reviewed),
        query("track <> 'Web' OR reviewed = TRUE", p => p.track !== "Web" || p.reviewed),
      ],
    },
  ];
  const story = cases[n % cases.length];
  const correct = rows.filter(story.queries[0].matches).map(row => row.id);
  const by = Math.floor(n / cases.length) % story.queries.length;
  return { ...story, rows, correct, queries: [...story.queries.slice(by), ...story.queries.slice(0, by)] };
}
export function previewQuery(puzzle: ReturnType<typeof detectiveFor>, index: number) {
  const rule = puzzle.queries[index];
  if (!rule) return null;
  // SQL snippets are labels. Only our own fixed predicates inspect the example rows.
  const found = puzzle.rows.filter(rule.matches).map(row => row.id);
  return { found, passed: found.length === puzzle.correct.length && found.every((id,i) => id === puzzle.correct[i]) };
}
