import assert from "node:assert/strict";
import test from "node:test";
import { checkRelay, relayFor } from "../src/app/games/git-relay/git-relay-rules.ts";

test("Git Relay cycles deterministic missions without ordered answer cards", () => {
  const names = new Set();
  for (let i = 0; i < 90; i++) {
    const day = new Date(Date.UTC(2026, 0, i + 1)).toISOString().slice(0, 10);
    const mission = relayFor(day);
    const cards = mission.cards.map(card => card.id);
    assert.equal(cards.length, 5);
    assert.equal(new Set(cards).size, cards.length);
    assert.deepEqual(mission, relayFor(day));
    assert.ok(mission.target.every(id => cards.includes(id)));
    assert.equal(checkRelay(mission, cards.slice(0, mission.target.length)), false);
    assert.equal(checkRelay(mission, mission.target), true);
    assert.equal(checkRelay(mission, mission.target.slice(1)), false);
    assert.equal(checkRelay(mission, [...mission.target].reverse()), false);
    assert.equal(checkRelay(mission, [...mission.target, "fetch"]), false);
    names.add(mission.name);
  }
  assert.equal(names.size, 6);
});
