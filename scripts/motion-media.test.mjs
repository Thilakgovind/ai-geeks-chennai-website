import assert from "node:assert/strict";
import {readFileSync,statSync} from "node:fs";
import test from "node:test";
import sharp from "sharp";
const root=new URL("../public/",import.meta.url);
const json=path=>JSON.parse(readFileSync(new URL("../src/data/community-archive/"+path,import.meta.url),"utf8").replace(/^\uFEFF/,""));
const photos=json("hero-photos.json");
const manifest=json("motion-media.json");
test("motion copies keep photographic dimensions and have a valid archive original",async()=>{
 const originals=new Set(photos.map(x=>x.src));
 for(const [src,variant] of Object.entries(manifest)){
  assert.ok(originals.has(src));
  assert.match(variant,/^\/community-assets\/motion\/[a-z0-9.-]+\.webp$/i);
  const a=new URL("."+src,root),b=new URL("."+variant,root);
  const orig=await sharp(readFileSync(a)).metadata(), compressed=await sharp(readFileSync(b)).metadata();
  assert.deepEqual([compressed.width,compressed.height],[orig.width,orig.height]);
  assert.equal(compressed.format,"webp");
  assert.ok(statSync(b).size<statSync(a).size);
 }
});
