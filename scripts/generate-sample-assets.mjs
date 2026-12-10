import fs from "node:fs";
import path from "node:path";
import { createRequire } from "node:module";
import sharp from "sharp";

const require = createRequire(import.meta.url);
const fontkit = require("fontkit");

const ROOT = process.cwd();
const PUBLIC = path.join(ROOT, "public");
const ARTIFACT_DIR =
  "C:/Users/Phanindra/.gemini/antigravity/brain/301c79bb-1ad0-4de7-94bf-5274b724cd17";

const SRC_KEYNOTE = path.join(
  ARTIFACT_DIR,
  "chennai_dev_conference_keynote_1795598569811.jpg",
);
const SRC_HACKATHON = path.join(
  ARTIFACT_DIR,
  "hackathon_editorial_sample_1795598604206.jpg",
);
const SRC_CAMPUS = path.join(
  ARTIFACT_DIR,
  "chennai_tech_park_architecture_1795598635599.jpg",
);

function ensureDir(dir) {
  fs.mkdirSync(dir, { recursive: true });
}

function escapeXml(str) {
  return String(str)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

function removeDirContents(dir) {
  if (!fs.existsSync(dir)) return;
  for (const entry of fs.readdirSync(dir)) {
    fs.rmSync(path.join(dir, entry), { recursive: true, force: true });
  }
}

/* -------------------------------------------------------------------------- *
 * 1. Build complete Latin 3D typeface JSON + AI Geeks footer lockup SVG
 * -------------------------------------------------------------------------- */
function buildFontGlyphOutline(glyphPath, dx = 0, dy = 0, scale = 1) {
  const out = [];
  const r = (n) => Math.round(n * 100) / 100;
  for (const c of glyphPath.commands || []) {
    const cmd = c.command;
    const a = (c.args || []).map((n, i) => (i % 2 === 0 ? n + dx : n + dy) * scale);
    switch (cmd) {
      case "moveTo":
        out.push("m", r(a[0]), r(a[1]));
        break;
      case "lineTo":
        out.push("l", r(a[0]), r(a[1]));
        break;
      case "quadraticCurveTo":
        out.push("q", r(a[2]), r(a[3]), r(a[0]), r(a[1]));
        break;
      case "bezierCurveTo":
        out.push("b", r(a[4]), r(a[5]), r(a[0]), r(a[1]), r(a[2]), r(a[3]));
        break;
      case "closePath":
        out.push("z");
        break;
      default:
        break;
    }
  }
  return out.join(" ") + " ";
}

function commandToSvgPath(glyphPath, xOffset, yBaseline, scale) {
  const parts = [];
  const fmt = (n) => (Math.round(n * 10) / 10).toString();
  // SVG Y points down, font Y points up -> ySvg = yBaseline - y * scale
  for (const c of glyphPath.commands || []) {
    const a = c.args || [];
    if (c.command === "moveTo") {
      parts.push(`M${fmt((a[0] + xOffset) * scale)} ${fmt(yBaseline - a[1] * scale)}`);
    } else if (c.command === "lineTo") {
      parts.push(`L${fmt((a[0] + xOffset) * scale)} ${fmt(yBaseline - a[1] * scale)}`);
    } else if (c.command === "quadraticCurveTo") {
      parts.push(
        `Q${fmt((a[0] + xOffset) * scale)} ${fmt(yBaseline - a[1] * scale)} ${fmt((a[2] + xOffset) * scale)} ${fmt(yBaseline - a[3] * scale)}`,
      );
    } else if (c.command === "bezierCurveTo") {
      parts.push(
        `C${fmt((a[0] + xOffset) * scale)} ${fmt(yBaseline - a[1] * scale)} ${fmt((a[2] + xOffset) * scale)} ${fmt(yBaseline - a[3] * scale)} ${fmt((a[4] + xOffset) * scale)} ${fmt(yBaseline - a[5] * scale)}`,
      );
    } else if (c.command === "closePath") {
      parts.push("Z");
    }
  }
  return parts.join("");
}

function pickSystemBoldFont() {
  const candidates = [
    "C:/Windows/Fonts/segoeuib.ttf",
    "C:/Windows/Fonts/arialbd.ttf",
    "C:/Windows/Fonts/calibrib.ttf",
  ];
  for (const p of candidates) {
    if (fs.existsSync(p)) return p;
  }
  throw new Error("No bold Windows system TTF font found");
}

function buildLatinTypefaceJson(font) {
  const resolution = 1000;
  const scale = resolution / font.unitsPerEm;
  const glyphs = {};
  for (let code = 32; code <= 126; code++) {
    const ch = String.fromCharCode(code);
    const run = font.layout(ch);
    const glyph = run.glyphs[0];
    const pos = run.positions[0] || { xAdvance: font.unitsPerEm * 0.35 };
    const bbox = glyph?.path?.bbox;
    glyphs[ch] = {
      ha: Math.round((pos.xAdvance || font.unitsPerEm * 0.35) * scale),
      x_min: bbox ? Math.round(bbox.minX * scale) : 0,
      x_max: bbox ? Math.round(bbox.maxX * scale) : 0,
      o: glyph?.path ? buildFontGlyphOutline(glyph.path, 0, 0, scale) : "",
    };
  }
  // Non-breaking space mirrors space for multi-word lines like "AI\u00A0Geeks Chennai"
  glyphs["\u00A0"] = { ...glyphs[" "] };

  const out = {
    glyphs,
    familyName: "AI Geeks Sans Bold",
    ascender: Math.round(font.ascent * scale),
    descender: Math.round(font.descent * scale),
    underlinePosition: -100,
    underlineThickness: 50,
    boundingBox: {
      xMin: Math.round((font.bbox?.minX ?? 0) * scale),
      yMin: Math.round((font.bbox?.minY ?? font.descent) * scale),
      xMax: Math.round((font.bbox?.maxX ?? font.unitsPerEm) * scale),
      yMax: Math.round((font.bbox?.maxY ?? font.ascent) * scale),
    },
    resolution,
    original_font_information: {
      format: 0,
      copyright: "System metric outline for Three.js TextGeometry",
      fontFamily: "AI Geeks Sans",
      fontSubfamily: "Bold",
      uniqueID: "ai-geeks-sans-bold-2026",
      fullName: "AI Geeks Sans Bold",
      version: "1.0",
      postScriptName: "AIGeeksSans-Bold",
    },
    cssFontWeight: "bold",
    cssFontStyle: "normal",
  };
  ensureDir(path.join(PUBLIC, "fonts"));
  fs.writeFileSync(
    path.join(PUBLIC, "fonts/google-sans-bold.typeface.json"),
    JSON.stringify(out),
  );
  console.log("Generated public/fonts/google-sans-bold.typeface.json with ASCII 32..126");
}

function buildLockupSvg(font) {
  // Exact 1370x531 box compatible with BracketsField.tsx footer settle math
  const word = "AI Geeks";
  const run = font.layout(word);
  let totalAdv = 0;
  let minY = Infinity;
  let maxY = -Infinity;
  for (let i = 0; i < run.glyphs.length; i++) {
    const g = run.glyphs[i];
    const p = run.positions[i];
    if (g.path?.bbox) {
      minY = Math.min(minY, g.path.bbox.minY + p.yOffset);
      maxY = Math.max(maxY, g.path.bbox.maxY + p.yOffset);
    }
    totalAdv += p.xAdvance;
  }
  const targetH = 250;
  const targetMaxW = 1320;
  const scale = Math.min(targetH / (maxY - minY), targetMaxW / totalAdv);
  const renderedW = totalAdv * scale;
  const xStart = (1370 - renderedW) / 2;
  const yBaseline = maxY * scale + 12;

  const wordPaths = [];
  let penX = 0;
  for (let i = 0; i < run.glyphs.length; i++) {
    const g = run.glyphs[i];
    const p = run.positions[i];
    const d = commandToSvgPath(g.path, (xStart / scale) + penX + p.xOffset, yBaseline - p.yOffset * scale, scale);
    if (d) {
      wordPaths.push(`<path fill-rule="evenodd" clip-rule="evenodd" d="${d}" fill="#F0F0F0"/>`);
    }
    penX += p.xAdvance;
  }

  // City pill ("Chennai") uses bold black letters on a white pill at exact y=335..530.3
  const city = "Chennai";
  const cityRun = font.layout(city);
  let cityAdv = 0;
  let cMinY = Infinity;
  let cMaxY = -Infinity;
  for (let i = 0; i < cityRun.glyphs.length; i++) {
    const g = cityRun.glyphs[i];
    const p = cityRun.positions[i];
    if (g.path?.bbox) {
      cMinY = Math.min(cMinY, g.path.bbox.minY);
      cMaxY = Math.max(cMaxY, g.path.bbox.maxY);
    }
    cityAdv += p.xAdvance;
  }
  const cScale = 72 / (cMaxY - cMinY);
  const cW = cityAdv * cScale;
  const cXStart = (1370 - cW) / 2;
  const pillCenterY = (335 + 530.3) / 2;
  const cBaseline = pillCenterY + ((cMaxY + cMinY) * cScale) / 2;

  const cityPaths = [];
  let cPen = 0;
  for (let i = 0; i < cityRun.glyphs.length; i++) {
    const g = cityRun.glyphs[i];
    const p = cityRun.positions[i];
    const d = commandToSvgPath(g.path, cXStart / cScale + cPen + p.xOffset, cBaseline, cScale);
    if (d) {
      cityPaths.push(`<path fill-rule="evenodd" clip-rule="evenodd" d="${d}" fill="#000000"/>`);
    }
    cPen += p.xAdvance;
  }

  const svg = [
    `<svg width="1370" height="531" viewBox="0 0 1370 531" fill="none" xmlns="http://www.w3.org/2000/svg">`,
    ...wordPaths,
    `<path d="M97.7 530.3H1269C1322.9 530.3 1366.6 486.6 1366.6 432.7C1366.6 378.7 1322.9 335 1269 335H97.7C43.7 335 0 378.7 0 432.7C0 486.6 43.7 530.3 97.7 530.3Z" fill="white" stroke="#1E1E1E" stroke-opacity="0.14" stroke-width="4"/>`,
    ...cityPaths,
    `</svg>`,
  ].join("\n");

  ensureDir(path.join(PUBLIC, "brand-assets"));
  fs.writeFileSync(
    path.join(PUBLIC, "brand-assets/aigeeks-logo-wo-brackets-dark.svg"),
    svg,
  );
  console.log("Generated public/brand-assets/aigeeks-logo-wo-brackets-dark.svg");
}

/* -------------------------------------------------------------------------- *
 * 2. Edge-trace campus photo -> matching 1773x1167 DrawSVG venue-lines.svg
 * -------------------------------------------------------------------------- */
async function buildVenueAssets() {
  const venueDir = path.join(PUBLIC, "images/venue");
  ensureDir(venueDir);

  const venueWebpOut = path.join(venueDir, "campus-sample.webp");
  const rootVenueOut = path.join(PUBLIC, "venue.webp");

  await sharp(SRC_CAMPUS)
    .resize(1773, 1167, { fit: "cover", position: "center" })
    .webp({ quality: 86 })
    .toFile(venueWebpOut);
  fs.copyFileSync(venueWebpOut, rootVenueOut);

  // Downsample for fast clean Sobel contour tracing -> scale coordinates to 1773x1167
  const W = 591;
  const H = 389;
  const raw = await sharp(venueWebpOut)
    .resize(W, H)
    .greyscale()
    .blur(1.1)
    .raw()
    .toBuffer();

  const mag = new Float32Array(W * H);
  for (let y = 1; y < H - 1; y++) {
    for (let x = 1; x < W - 1; x++) {
      const idx = y * W + x;
      const gx =
        -raw[(y - 1) * W + (x - 1)] +
        raw[(y - 1) * W + (x + 1)] -
        2 * raw[y * W + (x - 1)] +
        2 * raw[y * W + (x + 1)] -
        raw[(y + 1) * W + (x - 1)] +
        raw[(y + 1) * W + (x + 1)];
      const gy =
        -raw[(y - 1) * W + (x - 1)] -
        2 * raw[(y - 1) * W + x] -
        raw[(y - 1) * W + (x + 1)] +
        raw[(y + 1) * W + (x - 1)] +
        2 * raw[(y + 1) * W + x] +
        raw[(y + 1) * W + (x + 1)];
      mag[idx] = Math.hypot(gx, gy);
    }
  }

  // Edge binary grid with strong architectural threshold
  const edge = new Uint8Array(W * H);
  for (let i = 0; i < W * H; i++) {
    if (mag[i] > 68) edge[i] = 1;
  }

  const visited = new Uint8Array(W * H);
  const paths = [];
  const scaleX = 1773 / W;
  const scaleY = 1167 / H;

  for (let y = 2; y < H - 2; y++) {
    for (let x = 2; x < W - 2; x++) {
      const start = y * W + x;
      if (!edge[start] || visited[start]) continue;

      const pts = [];
      let cx = x;
      let cy = y;
      while (true) {
        const ci = cy * W + cx;
        visited[ci] = 1;
        pts.push([cx, cy]);
        let next = -1;
        // Prefer 8-neighborhood unvisited strong edge pixel
        for (let dy = -1; dy <= 1 && next === -1; dy++) {
          for (let dx = -1; dx <= 1; dx++) {
            if (dx === 0 && dy === 0) continue;
            const nx = cx + dx;
            const ny = cy + dy;
            if (nx < 1 || nx >= W - 1 || ny < 1 || ny >= H - 1) continue;
            const ni = ny * W + nx;
            if (edge[ni] && !visited[ni]) {
              next = ni;
              cx = nx;
              cy = ny;
              break;
            }
          }
        }
        if (next === -1 || pts.length > 420) break;
      }

      if (pts.length >= 16) {
        // Sample every 3rd point for smooth light SVG paths
        const dParts = [];
        for (let k = 0; k < pts.length; k += 3) {
          const [px, py] = pts[k];
          const sx = Math.round(px * scaleX);
          const sy = Math.round(py * scaleY);
          dParts.push(k === 0 ? `M${sx} ${sy}` : `L${sx} ${sy}`);
        }
        const [lx, ly] = pts[pts.length - 1];
        dParts.push(`L${Math.round(lx * scaleX)} ${Math.round(ly * scaleY)}`);
        paths.push(`<path stroke="#000" stroke-width="2" fill="none" stroke-linecap="round" stroke-linejoin="round" d="${dParts.join(" ")}"/>`);
      }
    }
  }

  // Keep up to 75 longest architectural strokes so DrawSVGPlugin animates smoothly
  const topPaths = paths
    .sort((a, b) => b.length - a.length)
    .slice(0, 75);

  const svg = `<svg id="venueSvg" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1773 1167" preserveAspectRatio="xMidYMid meet">${topPaths.join("")}</svg>`;
  fs.writeFileSync(path.join(venueDir, "campus-lines.svg"), svg);
  fs.writeFileSync(path.join(PUBLIC, "venue-lines.svg"), svg);
  console.log(`Generated venue assets (${topPaths.length} vector contour paths)`);
}

/* -------------------------------------------------------------------------- *
 * 3. Sample 3:2 Community / Hallway Photos (1920x1280 WebP & JPG)
 * -------------------------------------------------------------------------- */
const EVENT_VARIANTS = [
  { src: "keynote", left: 0, top: 0, w: 1, h: 1, mod: { brightness: 1.0, saturation: 1.05, hue: 0 }, label: "AI Keynote Stage · Hall A" },
  { src: "hack", left: 0.04, top: 0.14, w: 0.92, h: 0.84, mod: { brightness: 0.98, saturation: 1.0, hue: 0 }, label: "Build Sprint Studio" },
  { src: "campus", left: 0.0, top: 0.0, w: 1, h: 1, mod: { brightness: 1.0, saturation: 1.05, hue: 0 }, label: "Innovation Park Chennai" },
  { src: "keynote", left: 0.12, top: 0.08, w: 0.76, h: 0.84, mod: { brightness: 1.08, saturation: 1.15, hue: 185 }, label: "Main Auditorium Projection" },
  { src: "hack", left: 0.02, top: 0.18, w: 0.72, h: 0.78, mod: { brightness: 1.02, saturation: 1.1, hue: 20 }, label: "Frontend Architecture Pair" },
  { src: "campus", left: 0.08, top: 0.05, w: 0.84, h: 0.84, mod: { brightness: 0.95, saturation: 1.2, hue: 210 }, label: "Dusk Exterior Plaza" },
  { src: "keynote", left: 0.05, top: 0.04, w: 0.86, h: 0.86, mod: { brightness: 0.95, saturation: 1.15, hue: 320 }, label: "AI Systems Lightning Track" },
  { src: "hack", left: 0.22, top: 0.16, w: 0.75, h: 0.80, mod: { brightness: 1.02, saturation: 0.9, hue: 140 }, label: "Peer Code Review Lounge" },
  { src: "campus", left: 0.16, top: 0.12, w: 0.72, h: 0.78, mod: { brightness: 1.04, saturation: 1.08, hue: 35 }, label: "Glass Atrium Entrance" },
  { src: "keynote", left: 0.20, top: 0.14, w: 0.75, h: 0.82, mod: { brightness: 1.05, saturation: 1.25, hue: 245 }, label: "Evening Demo Finalists" },
  { src: "hack", left: 0.08, top: 0.20, w: 0.82, h: 0.78, mod: { brightness: 0.94, saturation: 1.15, hue: 290 }, label: "Late Afternoon Hackathon Table" },
  { src: "campus", left: 0.04, top: 0.16, w: 0.88, h: 0.78, mod: { brightness: 0.96, saturation: 1.12, hue: 165 }, label: "Courtyard Meetups" },
  { src: "keynote", left: 0.0, top: 0.15, w: 0.84, h: 0.82, mod: { brightness: 1.03, saturation: 1.05, hue: 40 }, label: "Community Opening Welcome" },
  { src: "hack", left: 0.14, top: 0.18, w: 0.78, h: 0.78, mod: { brightness: 1.0, saturation: 1.2, hue: 195 }, label: "Agent Workflows Lab" },
  { src: "campus", left: 0.12, top: 0.0, w: 0.76, h: 0.86, mod: { brightness: 1.02, saturation: 0.95, hue: 0 }, label: "Chennai Campus Skyline" },
];

async function generateEventPhotos() {
  const eventsImgDir = path.join(PUBLIC, "images/events");
  const explorerDir = path.join(PUBLIC, "images/explorer");
  const momentsDir = path.join(PUBLIC, "images/moments");
  const webExplorerDir = path.join(PUBLIC, "website_main/explorer");
  const webGalleryDir = path.join(PUBLIC, "website_main/gallery");
  const webMomentsDir = path.join(PUBLIC, "website_main/moments");

  [
    eventsImgDir,
    explorerDir,
    momentsDir,
    webExplorerDir,
    webGalleryDir,
    webMomentsDir,
  ].forEach(ensureDir);

  const metas = {
    keynote: await sharp(SRC_KEYNOTE).metadata(),
    hack: await sharp(SRC_HACKATHON).metadata(),
    campus: await sharp(SRC_CAMPUS).metadata(),
  };
  const files = {
    keynote: SRC_KEYNOTE,
    hack: SRC_HACKATHON,
    campus: SRC_CAMPUS,
  };

  for (let i = 0; i < EVENT_VARIANTS.length; i++) {
    const v = EVENT_VARIANTS[i];
    const meta = metas[v.src];
    const extractRegion = {
      left: Math.round(meta.width * v.left),
      top: Math.round(meta.height * v.top),
      width: Math.max(300, Math.round(meta.width * v.w)),
      height: Math.max(200, Math.round(meta.height * v.h)),
    };
    const num = String(i + 1).padStart(2, "0");
    const webpPath = path.join(eventsImgDir, `event-${num}.webp`);

    const pipeline = sharp(files[v.src])
      .extract(extractRegion)
      .resize(1920, 1280, { fit: "cover", position: "center" })
      .modulate(v.mod);

    await pipeline.clone().webp({ quality: 84 }).toFile(webpPath);

    // Populate real binary JPGs for existing communityData / explorer / moments references
    if (i < 6) {
      const jpgBuf = await pipeline
        .clone()
        .resize(1200, 800)
        .jpeg({ quality: 85 })
        .toBuffer();
      fs.writeFileSync(path.join(explorerDir, `photo-${num}.jpg`), jpgBuf);
      fs.writeFileSync(path.join(webExplorerDir, `photo-${num}.jpg`), jpgBuf);
      fs.writeFileSync(path.join(webGalleryDir, `media-${num}.jpg`), jpgBuf);
    }
    if (i < 14) {
      const jpgBuf = await pipeline
        .clone()
        .resize(1200, 800)
        .jpeg({ quality: 85 })
        .toBuffer();
      fs.writeFileSync(path.join(momentsDir, `moment-${num}.jpg`), jpgBuf);
      fs.writeFileSync(path.join(webMomentsDir, `moment-${num}.jpg`), jpgBuf);
    }
  }
  // Upcoming meetup poster 16:9
  ensureDir(path.join(PUBLIC, "events/upcoming"));
  await sharp(SRC_KEYNOTE)
    .resize(1280, 720, { fit: "cover" })
    .png()
    .toFile(path.join(PUBLIC, "events/upcoming/meetup16.png"));

  console.log("Generated 15 sample event WebPs + valid JPGs for explorer/moments/gallery");
}

/* -------------------------------------------------------------------------- *
 * 4. Event Banners (1600x900 16:9 WebP)
 * -------------------------------------------------------------------------- */
async function generateBanners() {
  const dir = path.join(PUBLIC, "images/banners");
  ensureDir(dir);
  const specs = [
    { name: "main.webp", c1: "#090f1e", c2: "#163561", accent: "#4285f4", tag: "AI GEEKS CHENNAI" },
    { name: "blue.webp", c1: "#07142b", c2: "#19529e", accent: "#c3ecf6", tag: "WEB & REACT" },
    { name: "green.webp", c1: "#071d14", c2: "#11613c", accent: "#ccf6c5", tag: "OPEN SOURCE & INFRA" },
    { name: "red.webp", c1: "#1f0808", c2: "#731717", accent: "#f8d8d8", tag: "AI AGENTS & SYSTEMS" },
    { name: "yellow.webp", c1: "#1f1804", c2: "#73540a", accent: "#ffe7a5", tag: "WORKSHOPS & HACKS" },
    { name: "purple.webp", c1: "#170b2b", c2: "#4b2389", accent: "#e8d8f8", tag: "DESIGN & MOTION" },
    { name: "on-campus.webp", c1: "#061523", c2: "#13476b", accent: "#38bdf8", tag: "CAMPUS CHAPTERS" },
  ];

  for (const s of specs) {
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="1600" height="900" viewBox="0 0 1600 900">
      <defs>
        <linearGradient id="g" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="${s.c1}"/>
          <stop offset="100%" stop-color="${s.c2}"/>
        </linearGradient>
        <radialGradient id="r" cx="0.72" cy="0.35" r="0.65">
          <stop offset="0%" stop-color="${s.accent}" stop-opacity="0.32"/>
          <stop offset="100%" stop-color="${s.c1}" stop-opacity="0"/>
        </radialGradient>
      </defs>
      <rect width="1600" height="900" fill="url(#g)"/>
      <rect width="1600" height="900" fill="url(#r)"/>
      <g stroke="${s.accent}" stroke-opacity="0.14" stroke-width="1.5" fill="none">
        <circle cx="1180" cy="340" r="220"/>
        <circle cx="1180" cy="340" r="340"/>
        <circle cx="1180" cy="340" r="460"/>
        <path d="M0 720 Q 480 540 960 680 T 1600 580"/>
        <path d="M0 780 Q 480 600 960 740 T 1600 640"/>
      </g>
      <rect x="88" y="88" width="180" height="6" rx="3" fill="${s.accent}"/>
      <text x="88" y="160" fill="#ffffff" fill-opacity="0.88" font-family="Arial, sans-serif" font-weight="700" font-size="34" letter-spacing="6">${escapeXml(s.tag)}</text>
      <text x="88" y="805" fill="#ffffff" fill-opacity="0.52" font-family="monospace" font-size="22" letter-spacing="3">CHENNAI · SAMPLE VISUAL</text>
    </svg>`;
    await sharp(Buffer.from(svg)).webp({ quality: 88 }).toFile(path.join(dir, s.name));
  }
  console.log("Generated 7 sample event banners");
}

/* -------------------------------------------------------------------------- *
 * 5. Stylized Sample Speaker & Team Avatars (800x800 WebP & JPG, 0 human photos)
 * -------------------------------------------------------------------------- */
const PALETTES = [
  ["#0b1630", "#2563eb", "#93c5fd"],
  ["#0b2419", "#059669", "#a7f3d0"],
  ["#290d16", "#e11d48", "#fda4af"],
  ["#241906", "#d97706", "#fde68a"],
  ["#190e2e", "#7c3aed", "#ddd6fe"],
  ["#08242b", "#0891b2", "#a5f3fc"],
];

function makeAvatarSvg(index, label, initials) {
  const [bg, mid, light] = PALETTES[index % PALETTES.length];
  const rot = (index * 37) % 360;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="800" height="800" viewBox="0 0 800 800">
    <defs>
      <linearGradient id="bg${index}" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stop-color="${bg}"/>
        <stop offset="100%" stop-color="#050810"/>
      </linearGradient>
      <radialGradient id="orb${index}" cx="0.5" cy="0.35" r="0.6">
        <stop offset="0%" stop-color="${mid}" stop-opacity="0.55"/>
        <stop offset="100%" stop-color="${bg}" stop-opacity="0"/>
      </radialGradient>
    </defs>
    <rect width="800" height="800" fill="url(#bg${index})"/>
    <rect width="800" height="800" fill="url(#orb${index})"/>
    <g transform="rotate(${rot} 400 400)" stroke="${light}" stroke-opacity="0.18" fill="none" stroke-width="2">
      <rect x="130" y="130" width="540" height="540" rx="64"/>
      <circle cx="400" cy="400" r="240"/>
    </g>
    <circle cx="400" cy="310" r="108" fill="${mid}" fill-opacity="0.28" stroke="${light}" stroke-opacity="0.45" stroke-width="3"/>
    <path d="M220 670 C220 530 300 465 400 465 C500 465 580 530 580 670" fill="${mid}" fill-opacity="0.24" stroke="${light}" stroke-opacity="0.38" stroke-width="3"/>
    <text x="400" y="335" text-anchor="middle" fill="#ffffff" font-family="Arial, sans-serif" font-weight="700" font-size="84" letter-spacing="4">${initials}</text>
    <text x="400" y="730" text-anchor="middle" fill="${light}" fill-opacity="0.72" font-family="monospace" font-size="22" letter-spacing="3">${label}</text>
  </svg>`;
}

async function generateAvatarsAndBrandPng() {
  const speakersDir = path.join(PUBLIC, "images/speakers");
  const teamDir = path.join(PUBLIC, "images/team");
  const brandDir = path.join(PUBLIC, "images/brand");
  const webBrandDir = path.join(PUBLIC, "website_main/brand");
  [speakersDir, teamDir, brandDir, webBrandDir].forEach(ensureDir);

  const speakers = JSON.parse(
    fs.readFileSync(
      path.join(ROOT, "devfest26-web-main/devfest26-web-main/content/speakers.json"),
      "utf8",
    ),
  );

  for (let i = 0; i < speakers.length; i++) {
    const sp = speakers[i];
    const parts = sp.name.trim().split(/\s+/);
    const initials =
      parts.length >= 2
        ? `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase()
        : sp.name.slice(0, 2).toUpperCase();
    const num = String(i + 1).padStart(2, "0");
    const svg = makeAvatarSvg(i, "SPEAKER SAMPLE", initials);
    await sharp(Buffer.from(svg))
      .webp({ quality: 88 })
      .toFile(path.join(speakersDir, `speaker-${num}.webp`));
    if (i < 3) {
      await sharp(Buffer.from(svg))
        .jpeg({ quality: 88 })
        .toFile(path.join(speakersDir, `speaker-${num}.jpg`));
    }
  }

  for (let i = 0; i < 17; i++) {
    const num = String(i + 1).padStart(2, "0");
    const svg = makeAvatarSvg(i + 3, `CORE MEMBER ${num}`, `AG`);
    await sharp(Buffer.from(svg))
      .jpeg({ quality: 88 })
      .toFile(path.join(teamDir, `member-${num}.jpg`));
  }

  // Real PNG mascot badge (fixes XML SVG masquerading as .png)
  const mascotSvg = `<svg xmlns="http://www.w3.org/2000/svg" width="512" height="512" viewBox="0 0 512 512">
    <defs>
      <radialGradient id="mg" cx="0.5" cy="0.4" r="0.55">
        <stop offset="0%" stop-color="#38bdf8"/>
        <stop offset="55%" stop-color="#1d4ed8"/>
        <stop offset="100%" stop-color="#040914"/>
      </radialGradient>
    </defs>
    <rect width="512" height="512" rx="112" fill="url(#mg)"/>
    <circle cx="256" cy="256" r="168" fill="none" stroke="#93c5fd" stroke-width="6" stroke-opacity="0.5"/>
    <ellipse cx="256" cy="256" rx="188" ry="68" transform="rotate(-30 256 256)" fill="none" stroke="#60a5fa" stroke-width="6" stroke-opacity="0.7"/>
    <ellipse cx="256" cy="256" rx="188" ry="68" transform="rotate(30 256 256)" fill="none" stroke="#34d399" stroke-width="6" stroke-opacity="0.7"/>
    <circle cx="256" cy="256" r="56" fill="#0f172a" stroke="#f8fafc" stroke-width="5"/>
    <circle cx="238" cy="248" r="9" fill="#38bdf8"/>
    <circle cx="274" cy="248" r="9" fill="#38bdf8"/>
    <path d="M234 276 Q256 292 278 276" stroke="#38bdf8" stroke-width="5" stroke-linecap="round" fill="none"/>
  </svg>`;
  await sharp(Buffer.from(mascotSvg)).png().toFile(path.join(brandDir, "aigeeks-3d-mascot.png"));
  fs.copyFileSync(
    path.join(brandDir, "aigeeks-3d-mascot.png"),
    path.join(webBrandDir, "aigeeks-3d-mascot.png"),
  );
  fs.writeFileSync(path.join(brandDir, "aigeeks-3d-mascot.svg"), mascotSvg);

  const logoSvg = `<svg xmlns="http://www.w3.org/2000/svg" width="220" height="48" viewBox="0 0 220 48" fill="none">
    <rect x="2" y="2" width="44" height="44" rx="12" fill="#0F172A" stroke="#38BDF8" stroke-width="2.5"/>
    <path d="M16 15L26 24L16 33" stroke="#38BDF8" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"/>
    <circle cx="32" cy="31" r="3" fill="#F9AB00"/>
    <text x="58" y="31" fill="#F8FAFC" font-family="Arial, sans-serif" font-weight="700" font-size="22" letter-spacing="1.5">AI GEEKS</text>
  </svg>`;
  fs.writeFileSync(path.join(brandDir, "aigeeks-logo.svg"), logoSvg);
  fs.writeFileSync(path.join(brandDir, "logo.svg"), logoSvg);
  fs.writeFileSync(path.join(webBrandDir, "aigeeks-logo.svg"), logoSvg);

  console.log("Generated 29 speaker WebPs + 17 team JPGs + real mascot PNG/logo SVGs");
}

/* -------------------------------------------------------------------------- *
 * 6. Clean Sample Sponsor & Partner Wordmarks (SVG white-on-transparent)
 * -------------------------------------------------------------------------- */
function makeWordmarkSvg(title, sub, accent = "#38BDF8") {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="320" height="84" viewBox="0 0 320 84" fill="none">
    <rect x="6" y="18" width="10" height="48" rx="5" fill="${accent}"/>
    <text x="28" y="45" fill="#F0F0F0" font-family="Arial, sans-serif" font-weight="700" font-size="26" letter-spacing="1">${escapeXml(title)}</text>
    <text x="28" y="67" fill="#F0F0F0" fill-opacity="0.65" font-family="monospace" font-size="12" letter-spacing="2">${escapeXml(sub)}</text>
  </svg>`;
}

function generateSampleSponsorsAndPartners() {
  const spDir = path.join(PUBLIC, "images/sponsors");
  const ptDir = path.join(PUBLIC, "images/partners");
  ensureDir(spDir);
  ensureDir(ptDir);

  const sponsors = [
    ["coromandel-compute.svg", "Coromandel AI", "SAMPLE PLATINUM SPONSOR", "#4285F4"],
    ["madras-cloud.svg", "Madras Cloud", "SAMPLE GOLD SPONSOR", "#34A853"],
    ["tidel-systems.svg", "TIDEL Systems", "SAMPLE GOLD SPONSOR", "#F9AB00"],
    ["bay-foundry.svg", "Bay Foundry", "SAMPLE VENUE PARTNER", "#38BDF8"],
    ["marina-devtools.svg", "Marina DevTools", "SAMPLE TRACK SPONSOR", "#EA4335"],
  ];
  for (const [file, name, sub, col] of sponsors) {
    fs.writeFileSync(path.join(spDir, file), makeWordmarkSvg(name, sub, col));
  }

  const partners = [
    ["ai-for-science.svg", "AI for Science", "COMMUNITY PARTNER", "#38BDF8"],
    ["ai-geeks.svg", "AI Geeks Chennai", "HOST COLLECTIVE", "#4285F4"],
    ["chennai-react.svg", "Chennai React", "COMMUNITY PARTNER", "#61DAFB"],
    ["foss-chennai.svg", "FOSS Chennai", "OPEN SOURCE PARTNER", "#34A853"],
    ["chennai-py.svg", "ChennaiPy", "PYTHON GUILD", "#F9AB00"],
    ["ml-chennai.svg", "ML Chennai", "APPLIED AI GUILD", "#EA4335"],
    ["cloud-builders.svg", "Cloud Builders", "INFRA PARTNER", "#818CF8"],
    ["systems-guild.svg", "Systems Guild", "LOW-LEVEL COLLECTIVE", "#2DD4BF"],
  ];
  for (const [file, name, sub, col] of partners) {
    fs.writeFileSync(path.join(ptDir, file), makeWordmarkSvg(name, sub, col));
  }
  console.log("Generated sample sponsor & community partner SVG wordmarks");
}

/* -------------------------------------------------------------------------- *
 * 7. Remove DevFest real human photos & unauthorized event branding
 * -------------------------------------------------------------------------- */
function removeLegacyDevFestMedia() {
  for (const dir of ["archive", "people", "banner", "brand-assets", "sponsors"]) {
    // Keep newly written aigeeks-logo-wo-brackets-dark.svg in brand-assets
    const full = path.join(PUBLIC, dir);
    if (!fs.existsSync(full)) continue;
    for (const file of fs.readdirSync(full)) {
      if (dir === "brand-assets" && file === "aigeeks-logo-wo-brackets-dark.svg") continue;
      fs.rmSync(path.join(full, file), { force: true });
    }
  }
  console.log("Cleared DevFest real human/sponsor photos from public/{archive,people,banner,sponsors}");
}

async function main() {
  const fontPath = pickSystemBoldFont();
  const font = fontkit.openSync(fontPath);
  buildLatinTypefaceJson(font);
  buildLockupSvg(font);
  removeLegacyDevFestMedia();
  await buildVenueAssets();
  await generateEventPhotos();
  await generateBanners();
  await generateAvatarsAndBrandPng();
  generateSampleSponsorsAndPartners();
  console.log("All sample assets generated cleanly!");
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
