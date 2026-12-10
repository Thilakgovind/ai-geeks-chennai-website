import fs from "node:fs";
import path from "node:path";

const ROOT = process.cwd();
const SRC_DEVFEST = path.join(ROOT, "devfest26-web-main/devfest26-web-main");
const DEST_SRC = path.join(ROOT, "src");

function ensureDir(dir) {
  fs.mkdirSync(dir, { recursive: true });
}

const SPEAKER_MAP = {
  "/people/swaathi-kakarla.webp": "/images/speakers/speaker-01.webp",
  "/people/karthik-kamalakannan.webp": "/images/speakers/speaker-02.webp",
  "/people/saurabh-mishra.webp": "/images/speakers/speaker-03.webp",
  "/people/srushti-raybhogre.webp": "/images/speakers/speaker-04.webp",
  "/people/jeeththenthar-l.webp": "/images/speakers/speaker-05.webp",
  "/people/varun-poladia.webp": "/images/speakers/speaker-06.webp",
  "/people/aditya-shinde.webp": "/images/speakers/speaker-07.webp",
  "/people/achintya-jai.webp": "/images/speakers/speaker-08.webp",
  "/people/neeraj-pathak.webp": "/images/speakers/speaker-09.webp",
  "/people/rashmi-ashokan.webp": "/images/speakers/speaker-10.webp",
  "/people/dhanush-kandhan.webp": "/images/speakers/speaker-11.webp",
  "/people/aakash-dhakshnamoorthy.webp": "/images/speakers/speaker-12.webp",
  "/people/imran-roshan.webp": "/images/speakers/speaker-13.webp",
  "/people/gokulbarath-n.webp": "/images/speakers/speaker-14.webp",
  "/people/shangeeth-sivan-adiyapatham.webp": "/images/speakers/speaker-15.webp",
  "/people/dishant-parakh.webp": "/images/speakers/speaker-16.webp",
  "/people/ayana-ghosh.webp": "/images/speakers/speaker-17.webp",
  "/people/moumita-mukherjee.webp": "/images/speakers/speaker-18.webp",
  "/people/nimeshika.webp": "/images/speakers/speaker-19.webp",
  "/people/pulkit-verma.webp": "/images/speakers/speaker-20.webp",
  "/people/natarajan.webp": "/images/speakers/speaker-21.webp",
  "/people/gokulakrishnan-l.webp": "/images/speakers/speaker-22.webp",
  "/people/hariprasad-sudharshan.webp": "/images/speakers/speaker-23.webp",
  "/people/sanju-sivalingam.webp": "/images/speakers/speaker-24.webp",
  "/people/kartikey-rawat.webp": "/images/speakers/speaker-25.webp",
  "/people/salman-faris.webp": "/images/speakers/speaker-26.webp",
  "/people/manu-vishwakarma.webp": "/images/speakers/speaker-27.webp",
  "/people/shreya-sevelar.webp": "/images/speakers/speaker-28.webp",
  "/people/somasundaram-mahesh.webp": "/images/speakers/speaker-29.webp",
};

const ARCHIVE_MAP = {
  "/archive/2025-full-house.webp": "/images/events/event-01.webp",
  "/archive/2024-opening-stage.webp": "/images/events/event-02.webp",
  "/archive/2025-registration-desk.webp": "/images/events/event-03.webp",
  "/archive/2024-group-photo.webp": "/images/events/event-04.webp",
  "/archive/2025-keynote-hall.webp": "/images/events/event-05.webp",
  "/archive/2024-badges-and-lanyards.webp": "/images/events/event-06.webp",
  "/archive/2025-speaker-research-park.webp": "/images/events/event-07.webp",
  "/archive/2024-panel-discussion.webp": "/images/events/event-08.webp",
  "/archive/2025-badges-held-up.webp": "/images/events/event-09.webp",
  "/archive/2024-about-gdg-chennai.webp": "/images/events/event-10.webp",
  "/archive/2025-hosts-welcome.webp": "/images/events/event-11.webp",
  "/archive/2024-speaker-on-stage.webp": "/images/events/event-12.webp",
  "/archive/2025-sponsor-thank-you.webp": "/images/events/event-13.webp",
  "/archive/2024-panel-question.webp": "/images/events/event-14.webp",
  "/archive/2024-dks06596.webp": "/images/events/event-15.webp",
};

function transformText(content, relPath) {
  let out = content;
  // Switch next-auth client calls to zero-secret local session client
  out = out.replace(/from ["']next-auth\/react["']/g, 'from "@/lib/client-session"');
  // Fix brand lockup & asset references
  out = out.replace(/\/brand-assets\/devfest-logo-wo-brackets-dark\.svg/g, "/brand-assets/aigeeks-logo-wo-brackets-dark.svg");
  out = out.replace(/\/banner\//g, "/images/banners/");
  out = out.replace(/\/venue\.webp/g, "/images/venue/campus-sample.webp");
  out = out.replace(/\/venue-lines\.svg/g, "/images/venue/campus-lines.svg");

  for (const [k, v] of Object.entries(SPEAKER_MAP)) {
    out = out.split(k).join(v);
  }
  for (const [k, v] of Object.entries(ARCHIVE_MAP)) {
    out = out.split(k).join(v);
  }

  // Rebrand DevFest / GDG strings in copied code/JSON cleanly
  out = out.replace(/DevFest Chennai 2026/g, "AI Geeks Chennai 2026");
  out = out.replace(/DevFest Chennai/g, "AI Geeks Chennai");
  out = out.replace(/DevFest 2026/g, "AI Geeks Summit 2026");
  out = out.replace(/DevFest/g, "AI Geeks");
  out = out.replace(/GDG Chennai/g, "AI Geeks Chennai");
  out = out.replace(/gdgchennai\.in/g, "aigeeks.community");
  out = out.replace(/hello@gdgchennai\.in/g, "hello@aigeeks.community");
  out = out.replace(/devfest\.aigeeks\.community/g, "aigeeks.community");

  // Keep local relative path on TicketCard/TicketSelector if pointing externally or rebrand KonfHub copy
  out = out.replace(/KonfHub booking ID/g, "Pass booking ID (sample: AG-2026-001)");
  out = out.replace(/Email used on KonfHub/g, "Builder pass email (sample: builder@aigeeks.community)");
  out = out.replace(/you used on KonfHub/g, "associated with your pass");

  if (relPath.endsWith("HeroMotion.tsx")) {
    // Allow local asset warmup without failing on optimized paths when images unoptimized
  }
  return out;
}

const PRESERVED_RELATIVE = new Set([
  "lib/hackathonEngine.ts",
  "components/AskQuestionModal.tsx",
  "components/AuthModal.tsx",
  "components/CommandPaletteModal.tsx",
  "components/DevFestBadgeStudio.tsx",
  "components/SocialIcons.tsx",
  "components/SubmitProjectModal.tsx",
  "components/WritePostModal.tsx",
]);

function copyTree(srcSubdir, destSubdir, skipDirs = []) {
  const srcRoot = path.join(SRC_DEVFEST, srcSubdir);
  const destRoot = path.join(DEST_SRC, destSubdir);
  if (!fs.existsSync(srcRoot)) return 0;
  let count = 0;

  function walk(curSrc, curRel) {
    for (const entry of fs.readdirSync(curSrc, { withFileTypes: true })) {
      const nextRel = curRel ? `${curRel}/${entry.name}` : entry.name;
      const fullSrc = path.join(curSrc, entry.name);
      if (entry.isDirectory()) {
        if (skipDirs.includes(nextRel)) continue;
        walk(fullSrc, nextRel);
        continue;
      }
      const normalizedRel = `${destSubdir}/${nextRel}`.replace(/\\/g, "/");
      if (PRESERVED_RELATIVE.has(normalizedRel)) continue;

      const fullDest = path.join(destRoot, nextRel);
      ensureDir(path.dirname(fullDest));
      const ext = path.extname(entry.name);
      if ([".ts", ".tsx", ".js", ".mjs", ".json", ".css", ".md"].includes(ext)) {
        const raw = fs.readFileSync(fullSrc, "utf8");
        const transformed = transformText(raw, normalizedRel);
        fs.writeFileSync(fullDest, transformed);
      } else {
        fs.copyFileSync(fullSrc, fullDest);
      }
      count++;
    }
  }
  walk(srcRoot, "");
  return count;
}

// Copy components (skipping auth/ which we write clean local auth components for, and avoiding clobbering existing hackathon/admin/providers)
const compCount = copyTree("components", "components", ["auth"]);
// Copy lib (skipping files we provide dedicated local Node adapters for)
const libCount = copyTree("lib", "lib", []);
// Copy content JSONs
const contentCount = copyTree("content", "content", []);

console.log(`Copied & adapted: ${compCount} components, ${libCount} lib files, ${contentCount} content files`);
