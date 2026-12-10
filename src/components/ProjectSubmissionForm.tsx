"use client";

import { useRef,useState,type FormEvent } from "react";
import { submitProject } from "@/app/projects/actions";

const field="w-full rounded-xl border border-sky-200/25 bg-slate-950/60 p-3 text-white focus-visible:outline-2 focus-visible:outline-sky-300";
const button="aig-route-link";
type Draft={title:string;author:string;link:string;summary:string};

export function ProjectSubmissionForm() {
  const [draft,setDraft]=useState<Draft|null>(null);
  const [notice,setNotice]=useState("");
  const form=useRef<HTMLFormElement>(null);
  const title=useRef<HTMLInputElement>(null);
  const dialog=useRef<HTMLDialogElement>(null);
  const confirming=useRef(false);
  function review(event:FormEvent<HTMLFormElement>){
    if(confirming.current){confirming.current=false;return;}
    event.preventDefault();
    const values=new FormData(event.currentTarget);
    const next={title:String(values.get("title")??"").trim(),author:String(values.get("author")??"").trim(),link:String(values.get("link")??"").trim(),summary:String(values.get("summary")??"").trim()};
    try {const url=new URL(next.link);if(url.protocol!=="https:"||url.username||url.password) throw Error();}
    catch {setNotice("Enter an HTTPS demo or repository link.");return;}
    if(next.title.length<3 || next.author.length<2 || next.summary.length<20) {setNotice("Add a short title, display name, and a description of at least 20 characters.");return;}
    setNotice("");setDraft(next);dialog.current?.showModal();
  }
  return <>
    <form ref={form} action={submitProject} onSubmit={review} className="mt-5 grid gap-4 md:grid-cols-2">
      <label className="grid gap-2">Project title<input ref={title} className={field} name="title" required minLength={3} maxLength={100}/></label>
      <label className="grid gap-2">Name to display<input className={field} name="author" required minLength={2} maxLength={80}/></label>
      <label className="grid gap-2 md:col-span-2">Demo or repository URL<input className={field} name="link" type="url" placeholder="https://" required maxLength={400}/></label>
      <label className="grid gap-2 md:col-span-2">What did you build?<textarea className={field} name="summary" rows={4} required minLength={20} maxLength={700}/></label>
      <label hidden aria-hidden="true">Leave this blank<input name="website" tabIndex={-1} autoComplete="off"/></label>
      <button className={button+" justify-self-start"} type="submit">Preview project</button>
    </form>
    {notice&&<p role="status" className="mt-2 text-sm text-sky-200">{notice}</p>}
    <dialog ref={dialog} aria-labelledby="project-preview-title" className="fixed inset-0 m-auto w-[min(39rem,calc(100%-2rem))] max-h-[90svh] overflow-auto rounded-2xl border border-[#91AAD5]/50 bg-[#101633] p-5 text-[#F7EFE1] backdrop:bg-black/80">
      <h2 id="project-preview-title" className="text-xl font-semibold">Preview your project</h2>
      <p className="mt-2 text-sm text-[#CCD7F0]">This goes into a private review queue. It isn’t published unless a community leader approves it.</p>
      {draft&&<div className="mt-4 rounded-lg border border-[#91AAD5]/30 p-3">
        <h3 className="break-words font-semibold">{draft.title}</h3><p className="break-words text-sm text-[#CCD7F0]">{draft.author}</p>
        <p className="my-2 whitespace-pre-wrap break-words">{draft.summary}</p><p className="break-all text-sm text-[#91AAD5]">{draft.link}</p>
      </div>}
      <div className="mt-4 flex flex-wrap gap-2">
        <button type="button" className={button} onClick={()=>{dialog.current?.close();title.current?.focus();}}>Edit project</button>
        <button type="button" className={button} onClick={()=>{dialog.current?.close();confirming.current=true;form.current?.requestSubmit();}}>Submit for review</button>
      </div>
    </dialog>
  </>;
}
