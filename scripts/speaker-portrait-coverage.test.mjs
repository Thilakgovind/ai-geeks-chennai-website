import assert from "node:assert/strict";
import { statSync } from "node:fs";
import test from "node:test";
import { communitySpeakerEvents } from "../src/data/community-archive/speakers.ts";
import { speakerPortraits } from "../src/data/community-archive/speakerPortraits.ts";

test("every archived speaker has a sourced portrait backed by a local image", () => {
  const names = new Set(communitySpeakerEvents.flatMap(event => event.sessions.flatMap(session =>
    session.speakers.map(value => {
      const name = value.replace(/ \(moderator\)$/, "");
      return name === "Rajesh Kumar" ? "Rajesh Kumar Sampath" : name;
    })
  )));
  assert.ok(names.size >= 39, "unexpected drop in speaker coverage");
  for (const name of names) {
    const portrait = speakerPortraits[name] ?? speakerPortraits[name + " (moderator)"];
    assert.ok(portrait, name + " is missing a portrait");
    assert.equal(new URL(portrait.source).protocol, "https:", name);
    assert.match(portrait.src, /^\/community-assets\/speaker-portraits\/[\w-]+\.(jpg|png|webp)$/i);
    assert.ok(statSync(new URL("../public" + portrait.src, import.meta.url)).size > 1000, name);
    if (portrait.crop) {
      const { x,y,size,width,height } = portrait.crop;
      assert.ok(x >= 0 && y >= 0 && size > 0 && x+size <=width && y+size <=height, name + " crop is out of bounds");
    }
  }
});
