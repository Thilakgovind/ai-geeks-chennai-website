import assert from "node:assert/strict";
import test from "node:test";
import { chennaiDay, circuitFor, circuitStats, runCircuit, scoreFrom, timeUntilChennaiReset } from "../src/app/games/daily-circuit-rules.ts";

test("Chennai day rolls at 18:30 UTC", () => {
  assert.equal(chennaiDay(new Date("2026-12-09T18:29:59Z")), "2026-12-09");
  assert.equal(chennaiDay(new Date("2026-12-09T18:30:00Z")), "2026-12-10");
});

test("every puzzle in a year has one passing patch and deterministic tests", () => {
  for (let i = 0; i < 366; i++) {
    const day = new Date(Date.UTC(2026, 0, i + 1)).toISOString().slice(0, 10);
    const circuit = circuitFor(day);
    const verdicts = circuit.choices.map((_, i) => runCircuit(circuit, i));
    assert.equal(verdicts.filter(checks => checks?.every(check => check.passed)).length, 1, day);
    assert.ok(verdicts.every(checks => checks?.length === 3));
    assert.deepEqual(circuit.checks, circuitFor(day).checks);
    assert.equal(runCircuit(circuit, -1), null);
  }
});

test("saved days are deduplicated, malformed and future dates are ignored", () => {
  assert.deepEqual(scoreFrom('["2026-12-09","2026-12-09","2026-12-10","2026-11-31",12]', "2026-12-09"), ["2026-12-09"]);
  assert.deepEqual(scoreFrom('bad json', "2026-12-09"), []);
});

test("streak carries between months, monthly points do not", () => {
  const days = ["2026-11-30", "2026-12-01", "2026-12-01"];
  assert.deepEqual(circuitStats(days, "2026-12-01"), { streak: 2, points: 100 });
  assert.deepEqual(circuitStats(days, "2026-12-02"), { streak: 2, points: 100 });
  assert.deepEqual(circuitStats(days, "2026-12-03"), { streak: 0, points: 100 });
});

test("reset countdown follows Chennai midnight across a year boundary", () => {
  assert.equal(timeUntilChennaiReset(new Date("2026-12-31T18:29:59.250Z")), "00:00:01");
  assert.equal(timeUntilChennaiReset(new Date("2026-12-31T18:30:00Z")), "24:00:00");
  assert.equal(timeUntilChennaiReset(new Date("2026-12-31T18:30:02Z")), "23:59:58");
  assert.equal(timeUntilChennaiReset(new Date("2027-01-01T06:30:00Z")), "12:00:00");
});
