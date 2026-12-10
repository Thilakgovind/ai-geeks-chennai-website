import Link from "next/link";
import { LockKeyhole, ShieldCheck } from "lucide-react";
import { hasLeaderAccess, leaderKey } from "@/lib/projectLeader";
import { listPendingProjects, projectDataDirectory } from "@/lib/communityProjects";
import { unlockReview, lockReview, reviewProject } from "../actions";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const metadata = { title: "Project review", robots: {index:false,follow:false} };

const button = "inline-flex min-h-11 items-center rounded-full border border-sky-200/40 bg-sky-300/15 px-5 py-2 font-semibold hover:bg-sky-300/25 focus-visible:outline-2 focus-visible:outline-sky-300";
const statuses: Record<string,string> = {
  denied:"Review access denied.",
  approved:"Project approved and added to the showcase.",
  declined:"Project declined. It remains off the showcase.",
  unchanged:"No decision was saved. The submission may already have been reviewed.",
};

export default async function LeaderReview({searchParams}: {searchParams:Promise<{status?:string}>}) {
  const ready = Boolean(leaderKey() && projectDataDirectory());
  const allowed = ready && await hasLeaderAccess();
  const {status} = await searchParams;
  let projects: ReturnType<typeof listPendingProjects> = [];
  let failed = false;
  if (allowed) {
    try { projects = listPendingProjects(); } catch { failed = true; }
  }
  return <div className="aig-community-type relative z-10 mx-auto max-w-4xl px-5 pb-20 pt-24 text-white sm:px-8">
    <Link href="/projects" className="text-sky-200 underline underline-offset-4">Back to community projects</Link>
    <section className="mt-5 rounded-[2rem] border border-sky-200/25 bg-[#0b1d32] p-6 sm:p-8">
      <span className="mb-3 inline-grid size-12 place-items-center rounded-2xl border border-sky-200/35 bg-sky-200/15 text-sky-100">{allowed ? <ShieldCheck aria-hidden="true"/> : <LockKeyhole aria-hidden="true"/>}</span>
      <h1 className="text-4xl font-bold tracking-tight">Leader review</h1>
      <p className="my-3 text-slate-200">Only approved projects are visible in the public showcase.</p>
      {status && Object.hasOwn(statuses,status) && <p className="my-4 rounded-xl border border-sky-300/30 bg-sky-300/10 p-3" role="status">{statuses[status]}</p>}
      {!ready ? <p role="status">Leader review hasn’t been configured on this server.</p> : !allowed ? <form action={unlockReview} className="grid max-w-sm gap-3">
        <label className="grid gap-2">Leader review key<input name="key" type="password" autoComplete="current-password" required maxLength={300} className="w-full rounded-xl border border-sky-200/25 bg-slate-950/60 p-3 text-white focus-visible:outline-2 focus-visible:outline-sky-300"/></label>
        <button className={button+" justify-self-start"}>Unlock review</button>
      </form> : <>
        <form action={lockReview} className="my-4"><button className={button}>Lock review</button></form>
        {failed ? <p role="status">The review queue is currently unavailable.</p> : projects.length ? <ul className="grid gap-4">
          {projects.map((p) => <li key={p.id} className="min-w-0 rounded-xl border border-sky-200/25 bg-slate-950/60 p-4">
            <h2 className="text-xl font-bold">{p.title}</h2>
            <p className="mt-1 text-sky-200">{p.author}</p>
            <p className="my-3 whitespace-pre-wrap break-words">{p.summary}</p>
            <a href={p.link} target="_blank" rel="noopener noreferrer" className="break-all text-sky-200 underline underline-offset-4">{p.link}</a>
            <form action={reviewProject} className="mt-4 flex flex-wrap gap-2">
              <input name="id" type="hidden" value={p.id}/>
              <button className={button} name="decision" value="approved">Approve and publish</button>
              <button className={button} name="decision" value="declined">Decline</button>
            </form>
          </li>)}
        </ul> : <p>No submissions awaiting review.</p>}
      </>}
    </section>
  </div>;
}
