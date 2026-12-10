export const POINTS_PER_DAY = 100;
export const SCORE_KEY = "aigeeks-debug-circuit-v1";

const formatter = new Intl.DateTimeFormat("en", {
  timeZone: "Asia/Kolkata", year: "numeric", month: "2-digit", day: "2-digit",
});

export function chennaiDay(now = new Date()) {
  const parts = formatter.formatToParts(now);
  const field = (type: string) => parts.find(part => part.type === type)?.value;
  return [field("year"), field("month"), field("day")].join("-");
}

export function timeUntilChennaiReset(now = new Date()) {
  const todayInChennai = Date.parse(chennaiDay(now) + "T00:00:00+05:30");
  const seconds = Math.ceil((todayInChennai + 86_400_000 - now.getTime()) / 1000);
  return [Math.floor(seconds / 3600), Math.floor(seconds / 60) % 60, seconds % 60]
    .map(part => String(part).padStart(2, "0")).join(":");
}

function utcDay(day: string) {
  return Date.parse(day + "T00:00:00Z") / 86_400_000;
}

type Output = number | number[];
type Choice = { code: string; run: (input: number[]) => Output };
type Spec = { label: string; mission: string; broken: string; explanation: string; choices: readonly Choice[] };
type Check = { input: number[]; expected: Output };
const specs: readonly Spec[] = [
  {
    label: "Filter",
    mission: "Keep only readings above the offline threshold of zero. Keep their original order.",
    broken: "readings.filter(value => value >= 0)",
    explanation: "The strict > comparison keeps positive readings and drops zero along with negatives.",
    choices: [
      { code: "readings.filter(value => value > 0)", run: data => data.filter(v => v > 0) },
      { code: "readings.filter(value => value !== 0)", run: data => data.filter(v => v !== 0) },
      { code: "readings.filter(value => value >= 0)", run: data => data.filter(v => v >= 0) },
      { code: "readings.map(value => Math.max(value, 0))", run: data => data.map(v => Math.max(v, 0)) },
    ],
  },
  {
    label: "Map",
    mission: "The API expects readings in seconds, not milliseconds. Convert each value without rounding.",
    broken: "readings.map(value => value * 1000)",
    explanation: "There are 1,000 milliseconds in one second. Dividing keeps fractional seconds intact.",
    choices: [
      { code: "readings.map(value => value / 1000)", run: data => data.map(v => v / 1000) },
      { code: "readings.map(value => value * 1000)", run: data => data.map(v => v * 1000) },
      { code: "readings.map(value => Math.floor(value / 1000))", run: data => data.map(v => Math.floor(v / 1000)) },
      { code: "readings.map(value => value % 1000)", run: data => data.map(v => v % 1000) },
    ],
  },
  {
    label: "Reduce",
    mission: "Count failed checks. The runner encodes each failure as a negative number.",
    broken: "readings.reduce((total, value) => total + value, 0)",
    explanation: "Increment by one only for a negative entry. Adding the error codes treats their values as counts.",
    choices: [
      { code: "readings.reduce((n, v) => n + (v < 0 ? 1 : 0), 0)", run: data => data.reduce((n, v) => n + (v < 0 ? 1 : 0), 0) },
      { code: "readings.reduce((n, v) => n + v, 0)", run: data => data.reduce((n, v) => n + v, 0) },
      { code: "readings.reduce((n, v) => n + (v <= 0 ? 1 : 0), 0)", run: data => data.reduce((n, v) => n + (v <= 0 ? 1 : 0), 0) },
      { code: "readings.reduce((n, v) => n + (v !== 0 ? 1 : 0), 0)", run: data => data.reduce((n, v) => n + (v !== 0 ? 1 : 0), 0) },
    ],
  },
  {
    label: "Sort",
    mission: "Display latency readings in numerical ascending order without changing the original array.",
    broken: "readings.slice().sort()",
    explanation: "The numeric comparator subtracts b from a; without it JavaScript sorts numbers as strings.",
    choices: [
      { code: "readings.slice().sort((a, b) => a - b)", run: data => data.slice().sort((a, b) => a - b) },
      { code: "readings.slice().sort()", run: data => data.slice().sort() },
      { code: "readings.slice().sort((a, b) => b - a)", run: data => data.slice().sort((a, b) => b - a) },
      { code: "readings.slice().reverse()", run: data => data.slice().reverse() },
    ],
  },
  {
    label: "Set",
    mission: "Remove duplicate device IDs while keeping the first appearance of each ID.",
    broken: "readings.filter(id => readings.indexOf(id) === readings.lastIndexOf(id))",
    explanation: "Set keeps one copy of each ID, in insertion order. The old filter dropped every repeated ID.",
    choices: [
      { code: "[...new Set(readings)]", run: data => [...new Set(data)] },
      { code: "readings.filter(id => readings.indexOf(id) === readings.lastIndexOf(id))", run: data => data.filter(v => data.indexOf(v) === data.lastIndexOf(v)) },
      { code: "[...new Set(readings)].sort((a, b) => a - b)", run: data => [...new Set(data)].sort((a,b) => a-b) },
      { code: "readings.filter((value, i) => i === 0 || value !== readings[i - 1])", run: data => data.filter((v, i) => i === 0 || v !== data[i-1]) },
    ],
  },
  {
    label: "Slice",
    mission: "Send the last two readings in the same order. If fewer readings exist, send them all.",
    broken: "readings.slice(2)",
    explanation: "A negative start index counts back from the end. slice(-2) needs no special case for short lists.",
    choices: [
      { code: "readings.slice(-2)", run: data => data.slice(-2) },
      { code: "readings.slice(2)", run: data => data.slice(2) },
      { code: "readings.slice(0, 2)", run: data => data.slice(0, 2) },
      { code: "readings.slice(-2).reverse()", run: data => data.slice(-2).reverse() },
    ],
  },
];

export function circuitFor(day: string) {
  const n = Math.abs(utcDay(day));
  const seed = n % 31;
  const a = 2 + seed;
  const b = 11 + seed * 10;
  const s = n % specs.length;
  const spec = specs[s];
  const inputs = [
    [[0,a,-b,2],[a,-1,0,-7],[-a,0]],
    [[a * 1000 + 500,-250,0],[b * 1000,875],[1]],
    [[0,a,-b,2],[a,-1,0,-7],[-a,0]],
    [[a + 9,2,100 + b,1],[b,2,10,1],[3]],
    [[b,a,b,a + 3,a],[b,0,b,0,a],[b]],
    [[a,b,0,3],[b,a,2],[1]],
  ][s];
  const checks: Check[] = inputs.map(input => ({ input, expected: spec.choices[0].run(input) }));
  const order = [0,1,2,3].map(i => spec.choices[(i + Math.floor(n / specs.length) % 4) % 4]);
  return { ...spec, choices: order, checks };
}

export function runCircuit(circuit: ReturnType<typeof circuitFor>, index: number) {
  const choice = circuit.choices[index];
  if (!choice) return null;
  return circuit.checks.map(check => {
    // Only built-in functions run here. Code labels are display text, never evaluated.
    const actual = choice.run([...check.input]);
    return { ...check, actual, passed: JSON.stringify(check.expected) === JSON.stringify(actual) };
  });
}

export function scoreFrom(storage: string | null, today: string) {
  try {
    const data: unknown = JSON.parse(storage || "[]");
    return Array.isArray(data) ? [...new Set(data.filter((day): day is string =>
      typeof day === "string" && /^\d{4}-\d{2}-\d{2}$/.test(day) && day <= today &&
      Number.isFinite(utcDay(day)) && new Date(utcDay(day) * 86_400_000).toISOString().slice(0,10) === day
    ))].sort() : [];
  } catch {
    return [];
  }
}

export function circuitStats(days: readonly string[], today: string) {
  const completed = new Set(days);
  let cursor = utcDay(today);
  if (!completed.has(today)) cursor--;
  let streak = 0;
  while (completed.has(new Date(cursor * 86_400_000).toISOString().slice(0,10))) {
    streak++;
    cursor--;
  }
  return { streak, points: POINTS_PER_DAY * [...completed].filter(day => day.slice(0,7) === today.slice(0,7)).length };
}

export function personalScoreFor(today: string, histories: readonly (string | null)[]) {
  const byGame = histories.map(history => {
    const dates = scoreFrom(history, today);
    return { points: circuitStats(dates, today).points, completed: dates.includes(today) };
  });
  return { points: byGame.reduce((sum,item)=>sum+item.points,0), completed: byGame.filter(item=>item.completed).length, byGame };
}
