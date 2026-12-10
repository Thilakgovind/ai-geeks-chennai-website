"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";

const field="w-full rounded-lg border border-[#91AAD5]/45 bg-[#090D26] px-3 py-2.5 text-[#F7EFE1]";
type Fields={ title:string; audience:string; takeaway:string };
const blank:Fields={title:"",audience:"",takeaway:""};
const draftKey = "aig-talk-draft-v1";
function readDraft(raw: string | null): Fields | null {
  if (!raw) return null;
  try {
    const value = JSON.parse(raw);
    if (!value || typeof value.title !== "string" || typeof value.audience !== "string" || typeof value.takeaway !== "string") return null;
    return { title: value.title.slice(0,100), audience: value.audience.slice(0,120), takeaway: value.takeaway.slice(0,400) };
  } catch { return null; }
}

export function TalkProposal({formUrl}:{formUrl:string|null}) {
  const [values,setValues]=useState(blank);
  const [step,setStep]=useState<"details"|"preview">("details");
  const [notice,setNotice]=useState("");
  const [saved,setSaved]=useState(false);
  const heading=useRef<HTMLHeadingElement>(null);
  const first=useRef<HTMLInputElement>(null);
  const navigated=useRef(false);
  useEffect(()=>{
    try {
      const draft = readDraft(localStorage.getItem(draftKey));
      if (draft) {
        setValues(current=>Object.values(current).some(Boolean) ? current : draft);
        setSaved(true);
      }
    } catch { /* Preview still works when browser storage is disabled. */ }
  },[]);
  useEffect(()=>{
    if(!navigated.current) return;
    if(step==="preview") heading.current?.focus();
    else first.current?.focus();
  },[step]);
  const text=`Talk title: ${values.title.trim()}\nAudience: ${values.audience.trim()}\nTakeaway: ${values.takeaway.trim()}`;
  function preview(event:FormEvent<HTMLFormElement>){
    event.preventDefault();
    if(Object.values(values).some(value=>value.trim().length<3)){setNotice("Add a short answer to every field.");return;}
    navigated.current=true;setNotice("");setStep("preview");
  }
  function saveDraft(){
    if (!Object.values(values).some(value=>value.trim())) { setNotice("Add something to your draft before saving."); return; }
    try {
      localStorage.setItem(draftKey, JSON.stringify(values));
      setSaved(true);
      setNotice("Draft saved on this browser. Nothing was submitted.");
    } catch { setNotice("This browser couldn't save the draft. You can still copy it from Preview."); }
  }
  function removeDraft(){
    try {
      localStorage.removeItem(draftKey);
      setSaved(false);
      setNotice("Saved copy removed. Your current text is still here.");
    } catch { setNotice("This browser couldn't remove the saved copy."); }
  }
  async function copy(){
    try { await navigator.clipboard.writeText(text); setNotice("Draft copied. Nothing was submitted."); }
    catch { const area=document.querySelector<HTMLTextAreaElement>("#talk-copy");area?.focus();area?.select();setNotice("Draft selected. Copy it from the text box."); }
  }
  return <section data-proposal-step={step} className="min-w-0 rounded-xl border border-[#B29DCD]/45 bg-[#221E38] p-4 sm:p-7" aria-labelledby="proposal-step-title">
    <ol aria-label="Draft steps" className="mb-4 flex flex-wrap gap-3 border-b border-[#B29DCD]/35 pb-3 text-xs font-bold uppercase tracking-wider text-[#E1D0F5]">
      <li aria-current={step==="details"?"step":undefined} className="aria-[current=step]:text-[#FFE4BA]">01 · Draft</li>
      <li aria-current={step==="preview"?"step":undefined} className="aria-[current=step]:text-[#FFE4BA]">02 · Preview</li>
    </ol>
    <p className="mb-3 text-sm text-[#CCD7F0]">{formUrl?"The organizers’ submission form is open.":"Submissions aren’t open. You can prepare a draft without sending anything."}</p>
    <h2 ref={heading} id="proposal-step-title" tabIndex={-1} className="text-2xl font-semibold">{step==="details"?"1. Your talk":"2. Preview your proposal"}</h2>
    {step==="details" ? <form className="mt-4 grid gap-4" onSubmit={preview}>
      <label className="grid gap-1">Talk title<input ref={first} autoComplete="off" name="title" required minLength={3} maxLength={100} className={field} value={values.title} onChange={e=>setValues({...values,title:e.target.value})}/></label>
      <label className="grid gap-1">Who is it for?<input autoComplete="off" name="audience" required minLength={3} maxLength={120} className={field} value={values.audience} onChange={e=>setValues({...values,audience:e.target.value})}/></label>
      <label className="grid gap-1">One takeaway<textarea name="takeaway" required minLength={3} maxLength={400} rows={3} className={field} value={values.takeaway} onChange={e=>setValues({...values,takeaway:e.target.value})}/></label>
      <button type="submit" className="aig-route-link justify-self-start">Preview proposal</button>
    </form> : <>
      <article className="mt-4 rounded-lg border border-[#B29DCD]/45 bg-[#322745] p-4">
        <p className="text-xs font-bold uppercase tracking-widest text-[#F9DCAF]">YOUR TALK DRAFT</p>
        <h3 className="mt-2 break-words text-2xl font-extrabold">{values.title.trim()}</h3>
        <dl className="mt-3 grid gap-2 text-sm">
          <div><dt className="text-[#DCC8EA]">Audience</dt><dd className="break-words">{values.audience.trim()}</dd></div>
          <div><dt className="text-[#DCC8EA]">Takeaway</dt><dd className="whitespace-pre-wrap break-words">{values.takeaway.trim()}</dd></div>
        </dl>
      </article>
      <label className="mt-4 grid gap-1 text-sm">Copy-ready draft<textarea id="talk-copy" readOnly rows={4} value={text} className={field} /></label>
      <div className="mt-4 flex flex-wrap gap-2">
        <button type="button" className="aig-route-link" onClick={()=>{setNotice("");setStep("details")}}>Edit details</button>
        <button type="button" className="aig-route-link" onClick={copy}>Copy draft</button>
        {formUrl && <a className="aig-route-link" href={formUrl}>Continue to organizer’s form</a>}
      </div>
    </>}
    <div className="mt-5 border-t border-[#B29DCD]/35 pt-3">
      <p className="text-sm text-[#CCD7F0]">Want to finish later? Save a copy on this browser only.</p>
      <div className="mt-2 flex flex-wrap gap-2">
        <button type="button" className="aig-route-link" onClick={saveDraft}>{saved?"Update saved draft":"Save draft on this browser"}</button>
        {saved && <button type="button" className="aig-route-link" onClick={removeDraft}>Remove saved copy</button>}
      </div>
    </div>
    {notice && <p role="status" className="mt-3 text-sm text-[#91AAD5]">{notice}</p>}
  </section>;
}
