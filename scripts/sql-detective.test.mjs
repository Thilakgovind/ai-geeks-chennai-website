import assert from "node:assert/strict";
import test from "node:test";
import { detectiveFor, previewQuery } from "../src/app/games/sql-detective/sql-rules.ts";
test("all SQL Detective cases return one uniquely correct query on the displayed rows", () => {
  const goals = new Set();
  for(let i=0;i<90;i++){
    const day=new Date(Date.UTC(2026,0,i+1)).toISOString().slice(0,10);
    const puzzle=detectiveFor(day);
    assert.equal(puzzle.rows.length,6);
    assert.equal(puzzle.queries.length,4);
    assert.ok(puzzle.correct.length>0);
    const previews=puzzle.queries.map((_,k)=>previewQuery(puzzle,k));
    assert.equal(previews.filter(result=>result?.passed).length,1);
    assert.ok(previews.every(result=>result.found.every(id=>puzzle.rows.some(row=>row.id===id))));
    assert.equal(previewQuery(puzzle,9),null);
    goals.add(puzzle.note);
  }
  assert.equal(goals.size,4);
});
