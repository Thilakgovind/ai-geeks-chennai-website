export const GATE_LAB_KEY = "aigeeks-gate-lab-v1";
export type Gate = "AND" | "OR" | "XOR";
export type Bit = 0 | 1;
export const gates = ["AND", "OR", "XOR"] as const;
export const truthRows = Array.from({length: 8}, (_, i) => [((i >> 2) & 1) as Bit, ((i >> 1) & 1) as Bit, (i & 1) as Bit] as const);
export function gate(g: Gate, a: Bit, b: Bit): Bit {
  if (g === "AND") return (a & b) as Bit;
  if (g === "OR") return (a | b) as Bit;
  return (a ^ b) as Bit;
}
export function wire(g1: Gate, g2: Gate, a: Bit, b: Bit, c: Bit): Bit {
  return gate(g2, gate(g1, a, b), c);
}
export function gatePuzzleFor(day: string) {
  const n = Math.abs(Date.parse(day + "T00:00:00Z") / 86_400_000);
  const g1 = gates[n % gates.length], g2 = gates[Math.floor(n / gates.length) % gates.length];
  return truthRows.map(([a,b,c]) => ({ a,b,c, expected: wire(g1,g2,a,b,c) }));
}
export function testCircuit(rows: ReturnType<typeof gatePuzzleFor>, g1: Gate, g2: Gate) {
  return rows.map(row => {
    const actual = wire(g1,g2,row.a,row.b,row.c);
    return { ...row, actual, passed: actual === row.expected };
  });
}
