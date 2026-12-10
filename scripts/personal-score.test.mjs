import assert from "node:assert/strict";
import test from "node:test";
import { personalScoreFor } from "../src/app/games/daily-circuit-rules.ts";
test("combined monthly scoreboard deduplicates game dates and excludes future and older-month dates",()=>{
  const histories=['["2026-11-30","2026-12-01","2026-12-02","2026-12-02","2026-12-03"]','["2026-12-02"]',null,'not JSON','["2026-11-30"]'];
  const result=personalScoreFor("2026-12-02",histories);
  assert.equal(result.points,300);
  assert.equal(result.completed,2);
  assert.deepEqual(result.byGame.map(entry=>entry.points),[200,100,0,0,0]);
});
test("a new Chennai month starts a new total across all six games",()=>{
  const histories=Array(6).fill('["2026-12-30","2026-12-31"]');
  assert.equal(personalScoreFor("2026-12-31",histories).points,1200);
  assert.equal(personalScoreFor("2027-01-01",histories).points,0);
  assert.equal(personalScoreFor("2027-01-01",histories).completed,0);
});
