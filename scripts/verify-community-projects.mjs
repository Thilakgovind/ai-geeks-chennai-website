import assert from "node:assert/strict";
import { randomBytes } from "node:crypto";
import { mkdtempSync, readFileSync, unlinkSync, rmdirSync } from "node:fs";
import { createRequire } from "node:module";
import { tmpdir } from "node:os";
import path from "node:path";
import ts from "typescript";

const req = createRequire(import.meta.url);
function load(source, fake = {}) {
  const out = ts.transpileModule(readFileSync(new URL("../" + source, import.meta.url), "utf8"), {
    compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022, esModuleInterop: true },
  }).outputText;
  const module = { exports: {} };
  new Function("module", "exports", "require", out)(module, module.exports, (name) => name === "server-only" ? {} : Object.hasOwn(fake,name) ? fake[name] : req(name));
  return module.exports;
}

const tmp = mkdtempSync(path.join(tmpdir(),"ai-geeks-project-test-"));
process.env.AIG_PROJECT_DATA_DIR = tmp;
process.env.AIG_PROJECT_LEADER_KEY = randomBytes(32).toString("base64url");
const cookie = new Map();
const leaders = load("src/lib/projectLeader.ts", { "next/headers": { cookies: async () => ({
  get: (key) => cookie.get(key),
  set: (key,value,options) => cookie.set(key,{value,options}),
  delete: (key) => cookie.delete(key),
}) } });
const projects = load("src/lib/communityProjects.ts");
const redirects = [];
const actions = load("src/app/projects/actions.ts", {
  "@/lib/projectLeader": leaders,
  "@/lib/communityProjects": projects,
  "next/cache": { revalidatePath: () => {} },
  "next/navigation": { redirect: (url) => { redirects.push(url); throw new Error("redirect"); } },
});
function data(fields) { const form = new FormData(); Object.entries(fields).forEach(([k,v]) => form.set(k,v)); return form; }

try {
  assert.equal(projects.projectSubmission.safeParse({title:"Invalid",author:"Builder",summary:"Long enough sample summary to be valid",link:"javascript:alert(1)"}).success,false);
  const candidate = {title:"Community test project",author:"Test Builder",summary:"A sample project to test the private approval flow.",link:"https://example.com/app"};
  const testKey = process.env.AIG_PROJECT_LEADER_KEY;
  delete process.env.AIG_PROJECT_LEADER_KEY;
  await assert.rejects(actions.submitProject(data(candidate)),/redirect/);
  assert.match(redirects.at(-1),/status=offline/);
  assert.equal(projects.listPendingProjects().length,0);
  process.env.AIG_PROJECT_LEADER_KEY = testKey;
  await assert.rejects(actions.submitProject(data(candidate)),/redirect/);
  assert.match(redirects.at(-1),/status=accepted/);
  assert.equal(projects.listApprovedProjects().length,0);
  const [pending] = projects.listPendingProjects();
  assert.equal(pending.title,candidate.title);
  assert.equal(projects.addProject(candidate),"unavailable");
  const review = data({id:pending.id,decision:"approved"});
  await assert.rejects(actions.reviewProject(review),/redirect/);
  assert.match(redirects.at(-1),/status=denied/);
  cookie.set("ag_session_uid",{value:"usr_demo_organiser"});
  assert.equal(await leaders.hasLeaderAccess(),false);
  assert.equal(await leaders.unlockLeader("wrong-key"),false);
  assert.equal(await leaders.unlockLeader(process.env.AIG_PROJECT_LEADER_KEY),true);
  assert.equal(cookie.get("aig_project_review").options.httpOnly,true);
  await assert.rejects(actions.reviewProject(review),/redirect/);
  assert.match(redirects.at(-1),/status=approved/);
  assert.equal(projects.listApprovedProjects()[0].title,candidate.title);
  assert.equal(projects.listPendingProjects().length,0);
  assert.equal(projects.decideProject(pending.id,"declined"),false);
  const other = {...candidate,title:"Second sample",link:"https://example.com/second"};
  projects.addProject(other);
  const decline = data({id:projects.listPendingProjects()[0].id,decision:"declined"});
  await assert.rejects(actions.reviewProject(decline),/redirect/);
  assert.match(redirects.at(-1),/status=declined/);
  assert.equal(projects.listApprovedProjects().length,1);
  const valid = cookie.get("aig_project_review");
  cookie.set("aig_project_review",{value:valid.value + "x"});
  assert.equal(await leaders.hasLeaderAccess(),false);
  await leaders.lockLeader();
  assert.equal(await leaders.hasLeaderAccess(),false);
  console.log("Project review checks passed: intake readiness, validation, private queue, duplicate blocking, leader auth, approval, rejection, and signed-cookie checks.");
} finally {
  const sqliteFile = path.join(tmp,"submissions.sqlite");
  try { unlinkSync(sqliteFile); } catch (error) { if (error.code !== "ENOENT") throw error; }
  rmdirSync(tmp);
}
