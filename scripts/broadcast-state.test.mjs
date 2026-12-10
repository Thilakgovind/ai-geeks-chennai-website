import test from "node:test";
import assert from "node:assert/strict";
import { getBroadcastState } from "../src/lib/broadcast-state.ts";
test("unconfigured or invalid IDs cannot set Live or Replay",()=>{
  assert.deepEqual(getBroadcastState(),{state:"offline",id:""});
  assert.deepEqual(getBroadcastState("live","https://youtube.com/watch?v=abc"),{state:"offline",id:""});
  assert.deepEqual(getBroadcastState("replay","<iframe>"),{state:"offline",id:""});
});
test("an announced stream still does not embed before its state is set",()=>{
  assert.deepEqual(getBroadcastState("scheduled","abcdefghijk"),{state:"scheduled",id:""});
});
test("organizer-set playback states keep only a valid video ID",()=>{
  assert.deepEqual(getBroadcastState("live"," abcdefghijk "),{state:"live",id:"abcdefghijk"});
  assert.deepEqual(getBroadcastState("replay","abc-efg_ijk"),{state:"replay",id:"abc-efg_ijk"});
});
