"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { addProject, decideProject, projectSubmission, projectDataDirectory } from "@/lib/communityProjects";
import { hasLeaderAccess, leaderKey, lockLeader, unlockLeader } from "@/lib/projectLeader";

export async function submitProject(form: FormData) {
  if (form.get("website")) redirect("/projects?status=invalid#submit");
  if (!projectDataDirectory() || !leaderKey()) redirect("/projects?status=offline#submit");
  const parsed = projectSubmission.safeParse({ title:form.get("title"), author:form.get("author"), summary:form.get("summary"), link:form.get("link") });
  if (!parsed.success) redirect("/projects?status=invalid#submit");
  let result = "offline";
  try { result = addProject(parsed.data); } catch { /* Do not expose storage paths. */ }
  redirect("/projects?status=" + result + "#submit");
}

export async function unlockReview(form: FormData) {
  const key = form.get("key");
  if (typeof key !== "string" || !(await unlockLeader(key))) redirect("/projects/review?status=denied");
  redirect("/projects/review");
}

export async function lockReview() {
  await lockLeader();
  redirect("/projects/review");
}

export async function reviewProject(form: FormData) {
  if (!(await hasLeaderAccess())) redirect("/projects/review?status=denied");
  const id = form.get("id"), decision = form.get("decision");
  if (typeof id !== "string" || !/^[0-9a-f-]{36}$/.test(id) || (decision !== "approved" && decision !== "declined")) redirect("/projects/review");
  let changed = false;
  try { changed = decideProject(id,decision); } catch { /* Keep error details on server. */ }
  if (!changed) redirect("/projects/review?status=unchanged");
  revalidatePath("/projects");
  redirect("/projects/review?status=" + decision);
}
