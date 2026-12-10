import assert from "node:assert/strict";
import test from "node:test";
import { gates, gate, gatePuzzleFor, testCircuit } from "../src/app/games/gate-lab/gate-rules.ts";
test("AND, OR and XOR implement their basic truth tables", () => {
  const inputs = [[0,0],[0,1],[1,0],[1,1]];
  assert.deepEqual(inputs.map(([a,b]) => gate("AND",a,b)), [0,0,0,1]);
  assert.deepEqual(inputs.map(([a,b]) => gate("OR",a,b)), [0,1,1,1]);
  assert.deepEqual(inputs.map(([a,b]) => gate("XOR",a,b)), [0,1,1,0]);
});
test("each daily truth table has eight rows and exactly one passing two-gate circuit", () => {
  const signatures = new Set();
  for (let i = 0; i < 54; i++) {
    const day = new Date(Date.UTC(2026,0,i+1)).toISOString().slice(0,10);
    const rows = gatePuzzleFor(day);
    assert.equal(rows.length, 8);
    assert.deepEqual(rows, gatePuzzleFor(day));
    const count = gates.flatMap(g1 => gates.map(g2 => testCircuit(rows,g1,g2))).filter(checks => checks.every(r => r.passed)).length;
    assert.equal(count,1);
    signatures.add(rows.map(r => r.expected).join(""));
  }
  assert.equal(signatures.size,9);
});
