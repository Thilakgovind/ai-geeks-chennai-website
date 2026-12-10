import fs from "node:fs";
import path from "node:path";

const ROOT = process.cwd();
const SRC_APP = path.join(ROOT, "devfest26-web-main/devfest26-web-main/app");
const DEST_APP = path.join(ROOT, "src/app");

function ensureDir(dir) {
  fs.mkdirSync(dir, { recursive: true });
}

function transformRoute(raw, relPath) {
  let out = raw;
  out = out.replace(/from ["']next-auth\/react["']/g, 'from "@/lib/client-session"');
  out = out.replace(/\/brand-assets\/devfest-logo-wo-brackets-dark\.svg/g, "/brand-assets/aigeeks-logo-wo-brackets-dark.svg");
  out = out.replace(/\/banner\//g, "/images/banners/");
  out = out.replace(/\/venue\.webp/g, "/images/venue/campus-sample.webp");
  out = out.replace(/\/venue-lines\.svg/g, "/images/venue/campus-lines.svg");
  out = out.replace(/DevFest Chennai 2026/g, "AI Geeks Chennai 2026");
  out = out.replace(/DevFest Chennai/g, "AI Geeks Chennai");
  out = out.replace(/DevFest 2026/g, "AI Geeks Summit 2026");
  out = out.replace(/DevFest/g, "AI Geeks");
  out = out.replace(/GDG Chennai/g, "AI Geeks Chennai");
  out = out.replace(/gdgchennai\.in/g, "aigeeks.community");
  out = out.replace(/hello@gdgchennai\.in/g, "hello@aigeeks.community");

  if (relPath.endsWith("api/games/session/route.ts")) {
    out = out.replace(/import \{ getCloudflareContext \} from ["']@opennextjs\/cloudflare["'];\r?\n?/g, "");
    out = out.replace(
      /const \{ env \} = await getCloudflareContext\(\{ async: true \}\);/,
      "const env = { GEMINI_API_KEY: process.env.GEMINI_API_KEY, GEMINI_MODEL: process.env.GEMINI_MODEL };",
    );
  }
  return out;
}

const SKIP_ROOT_FILES = new Set(["layout.tsx", "globals.css", "page.tsx"]);
const COPY_SUBDIRS = [
  "agenda",
  "speakers",
  "tickets",
  "memories",
  "games",
  "live",
  "partner",
  "creators",
  "contact",
  "profile",
  "my-agenda",
  "signin",
  "admin",
  "md",
  "llms.txt",
  "event-agenda",
  "api/admin",
  "api/content",
  "api/favorites",
  "api/games",
  "api/halls",
  "api/push",
];

let copied = 0;

function copyDir(relSubdir) {
  const srcRoot = path.join(SRC_APP, relSubdir);
  const destRoot = path.join(DEST_APP, relSubdir);
  if (!fs.existsSync(srcRoot)) return;
  function walk(curSrc, curRel) {
    for (const entry of fs.readdirSync(curSrc, { withFileTypes: true })) {
      const nextRel = curRel ? `${curRel}/${entry.name}` : entry.name;
      const fullSrc = path.join(curSrc, entry.name);
      if (entry.isDirectory()) {
        walk(fullSrc, nextRel);
        continue;
      }
      const fullRel = `${relSubdir}/${nextRel}`.replace(/\\/g, "/");
      const fullDest = path.join(destRoot, nextRel);
      ensureDir(path.dirname(fullDest));
      const ext = path.extname(entry.name);
      if ([".ts", ".tsx", ".js", ".mjs", ".json"].includes(ext)) {
        fs.writeFileSync(fullDest, transformRoute(fs.readFileSync(fullSrc, "utf8"), fullRel));
      } else {
        fs.copyFileSync(fullSrc, fullDest);
      }
      copied++;
    }
  }
  walk(srcRoot, "");
}

for (const entry of fs.readdirSync(SRC_APP, { withFileTypes: true })) {
  if (!entry.isFile()) continue;
  if (SKIP_ROOT_FILES.has(entry.name)) continue;
  const fullSrc = path.join(SRC_APP, entry.name);
  const fullDest = path.join(DEST_APP, entry.name);
  if ([".ts", ".tsx", ".js", ".mjs", ".json"].includes(path.extname(entry.name))) {
    fs.writeFileSync(fullDest, transformRoute(fs.readFileSync(fullSrc, "utf8"), entry.name));
  } else {
    fs.copyFileSync(fullSrc, fullDest);
  }
  copied++;
}

for (const sub of COPY_SUBDIRS) {
  copyDir(sub);
}

// Remove legacy isolated /devfest route tree (replaced cleanly by next.config redirects & unified pages)
const legacyDevfestRoute = path.join(DEST_APP, "devfest");
if (fs.existsSync(legacyDevfestRoute)) {
  fs.rmSync(legacyDevfestRoute, { recursive: true, force: true });
}

console.log(`Copied & adapted ${copied} route/API files into src/app/ and removed legacy /devfest silo.`);
