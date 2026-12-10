import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const base = new URL(process.argv[2] ?? "http://localhost:3033");
assert.ok(["localhost", "127.0.0.1", "[::1]"].includes(base.hostname), "Use a local preview or release server.");
const archive = JSON.parse(readFileSync(new URL("../src/data/community-archive/events.json", import.meta.url), "utf8"));
const albums = archive.map(({ slug }) => "/events/" + slug);
const gallery = JSON.parse(readFileSync(new URL("../src/data/community-archive/gallery.json", import.meta.url), "utf8"));
const eventIdByPath = new Map(archive.map(({ slug, id }) => ["/events/" + slug, id]));
async function read(path) {
  const response = await fetch(new URL(path, base), { redirect: "error", signal: AbortSignal.timeout(25000) });
  assert.equal(response.status, 200, path);
  return response;
}
const sitemap = await (await read("/sitemap.xml")).text();
const paths = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map(match => new URL(match[1]).pathname);
assert.deepEqual(paths.filter(path => path.startsWith("/events/")).sort(), [...albums].sort());
assert.ok(paths.includes("/community-speakers"));
assert.ok(!paths.some(path => path.startsWith("/speakers/")), "Don't index redirects to the speaker directory.");
const checkedCovers = new Set();
for (const group of [albums.slice(0, 5), albums.slice(5, 10), albums.slice(10)]) {
  await Promise.all(group.map(async (path) => {
    const html = await (await read(path)).text();
    assert.match(html, /data-event-album-mast/, path + " album layout missing.");
    const canonical = html.match(/<link rel="canonical" href="([^"]+)"/);
    const art = html.match(/<meta property="og:image" content="([^"]+)"/);
    assert.ok(canonical && new URL(canonical[1]).pathname === path, path + " album share URL mismatch.");
    assert.ok(art, path + " album share cover missing.");
    const artPath = new URL(art[1]).pathname;
    assert.ok(gallery.some(asset => asset.eventId === eventIdByPath.get(path) && asset.src === artPath), path + " uses a non-archive cover.");
    checkedCovers.add(artPath);
    assert.match((await read(artPath)).headers.get("content-type") ?? "", /^image\//, path + " cover response not an image.");
  }));
}
assert.equal(checkedCovers.size, albums.length, "Every album should use its own real share cover.");
const home = await (await read("/")).text();
assert.match(home, /name="description" content="AI Geeks Chennai is a community/);
assert.ok(!home.includes('content="IIT Madras Research Park"'));
const imageTag = home.match(/<meta property="og:image" content="([^"]+)"/);
assert.ok(imageTag, "Share preview has a thumbnail.");
const image = await read(new URL(imageTag[1]).pathname);
assert.match(image.headers.get("content-type") ?? "", /^image\//);
const calendar = await read("/ai-geeks-anniversary-2026.ics");
assert.match(calendar.headers.get("content-type") ?? "", /^text\/calendar/);
assert.match(await calendar.text(), /DTSTART:20261212T033000Z\r\n/);
console.log("PASS: " + albums.length + " real event URLs, their individual share covers, the community share thumbnail, and 09:00 IST calendar download.");
