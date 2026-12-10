import assert from "node:assert/strict";
import {readFileSync,existsSync} from "node:fs";
import test from "node:test";
const content=name=>JSON.parse(readFileSync(new URL("../src/data/community-archive/"+name+".json",import.meta.url),"utf8").replace(/^\uFEFF/,""));
const events=content("events"),gallery=content("gallery"),hero=content("hero-photos");
test("homepage full-motion hero has exactly one known photo from every photographed event",()=>{
  const expected=new Set(gallery.filter(i=>i.kind==="photo").map(i=>i.eventId));
  const seen=new Set();
  assert.equal(hero.length,expected.size);
  for(const frame of hero){
    const item=gallery.find(i=>i.src===frame.src);
    assert.ok(item&&item.kind==="photo","Hero frame must be an archive photo: "+frame.src);
    assert.ok(!seen.has(item.eventId),"Duplicate hero event: "+item.eventId);
    assert.ok(existsSync(new URL("../public"+frame.src,import.meta.url)));
    seen.add(item.eventId);
  }
  assert.deepEqual(seen,expected);
});
test("every homepage archive event has its own cover source, including clearly typed poster-only events",()=>{
  assert.equal(events.length,13);
  const posters=events.filter(e=>!gallery.some(f=>f.eventId===e.id&&f.kind==="photo"));
  assert.equal(posters.length,3);
  for(const e of events)assert.ok(gallery.some(i=>i.eventId===e.id&&existsSync(new URL("../public"+i.src,import.meta.url))));
});
