import Link from "next/link";
import { FlaskConical, GitBranch, ArrowUpRight, ShieldCheck } from "lucide-react";
import { listApprovedProjects, projectDataDirectory } from "@/lib/communityProjects";
import { leaderKey } from "@/lib/projectLeader";
import { ProjectSubmissionForm } from "@/components/ProjectSubmissionForm";
import styles from "./ProjectWorkbench.module.css";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";
export const metadata = { title:"Community Projects", description:"Projects built by the AI Geeks Chennai community." };

const notices: Record<string,string> = {
  accepted:"Submitted for leader review. It won’t appear publicly unless approved.",
  invalid:"Please check all the fields and add an HTTPS project link.",
  unavailable:"That link is already in the queue, or the queue is full.",
  offline:"Submissions are temporarily closed. Nothing was added to the queue.",
};
const button = "inline-flex min-h-11 items-center gap-2 rounded-full border border-sky-200/40 bg-sky-300/15 px-5 py-2 font-semibold hover:bg-sky-300/25 focus-visible:outline-2 focus-visible:outline-sky-300";
export default async function ProjectsPage({ searchParams }: {searchParams: Promise<{status?:string}>}) {
  const {status} = await searchParams;
  let projects: ReturnType<typeof listApprovedProjects> = [];
  let online = Boolean(projectDataDirectory());
  try { projects = listApprovedProjects(); } catch { online = false; }
  const intakeOpen = online && Boolean(leaderKey());
  return <div className="aig-community-type relative z-10 mx-auto max-w-6xl px-5 pb-20 pt-24 text-white sm:px-8">
    <header className={styles.hero} data-project-workbench>
      <div className="aig-signal-web" aria-hidden="true" />
      <div className={styles.mast}><GitBranch size={18} aria-hidden="true" /><span>AI GEEKS CHENNAI / BUILDER SHOWCASE</span></div>
      <h1>Community Projects</h1>
      <p>See what the community is building, or submit a demo that’s ready to share.</p>
      <div className={styles.heroLinks}><a href="#showcase">Discover projects ↓</a><a href="#submit">{intakeOpen ? "Add your project" : "Submission status"} <ArrowUpRight size={16} aria-hidden="true"/></a></div>
    </header>

    <section className="my-10" aria-labelledby="showcase">
      <div className={styles.catalogueHead}><h2 id="showcase" className="text-3xl font-bold">Approved projects</h2><span>{online?projects.length+" published":"Showcase offline"}</span></div>
      {projects.length ? <ul className="mt-5 grid gap-4 md:grid-cols-2">
        {projects.map((p) => <li key={p.id} className="rounded-xl border border-[#9DC6B2]/35 bg-[#152E34] p-5">
          <p className="text-sm text-sky-200">{p.author}</p><h3 className="mt-2 text-2xl font-semibold">{p.title}</h3>
          <p className="my-4 whitespace-pre-wrap text-slate-200">{p.summary}</p>
          <a className={button} href={p.link} target="_blank" rel="noopener noreferrer">Open project <ArrowUpRight size={17} aria-hidden="true"/></a>
        </li>)}
      </ul> : <p className="mt-3 rounded-xl border border-[#9DC6B2]/35 bg-[#152E34] p-5 text-slate-200">{online ? "No projects have been approved for the showcase yet." : "The project showcase is currently unavailable."}</p>}
    </section>

    <section id="submit" aria-labelledby="submit-title" className={styles.submit}>
      <span className="mb-3 inline-grid size-11 place-items-center rounded-2xl border border-sky-200/35 bg-sky-200/15 text-sky-100"><FlaskConical aria-hidden="true"/></span>
      <h2 id="submit-title" className="text-3xl font-bold">{intakeOpen ? "Add your project" : "Project submissions"}</h2>
      {intakeOpen && <p className="my-3 text-slate-200">Share a demo or a repository you have permission to publish. Your display name and project details become public only if approved.</p>}
      {status && Object.hasOwn(notices,status) && <p role="status" className="my-4 rounded-xl border border-sky-300/30 bg-sky-300/10 p-3">{notices[status]}</p>}
      {intakeOpen ? <ProjectSubmissionForm /> : <p role="status" data-project-intake="closed">Submissions are temporarily closed. You can still browse any approved projects above.</p>}
    </section>
    {intakeOpen && <aside className={styles.process} aria-label="What happens after submitting">
      <div><b>01</b><span>Preview your project before you send it.</span></div>
      <div><b>02</b><span>A community leader reviews it privately.</span></div>
      <div><b>03</b><span>Only approved projects appear in the public showcase.</span></div>
    </aside>}
    <Link href="/projects/review" className="mt-7 inline-flex items-center gap-2 text-sm text-sky-200 underline underline-offset-4"><ShieldCheck size={16} aria-hidden="true"/> Leader review</Link>
  </div>;
}
