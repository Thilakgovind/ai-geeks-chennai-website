"use client";

import { useRef, useState } from "react";
import { Check, Copy } from "lucide-react";

export function CopyPromo({ code, id }: { code: string; id: string }) {
  const input = useRef<HTMLInputElement>(null);
  const [status,setStatus] = useState("");
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(code);
      setStatus("Code copied.");
    } catch {
      input.current?.focus();
      input.current?.select();
      setStatus("Code selected. Copy it from the text box.");
    }
  };
  return <div className="rounded-xl border border-sky-200/20 bg-slate-950/45 p-4">
    <label htmlFor={id} className="text-sm font-semibold text-sky-100">AI Geeks promo code</label>
    <div className="mt-2 flex flex-wrap items-center gap-2">
      <input ref={input} id={id} value={code} readOnly spellCheck={false} className="w-full max-w-52 rounded-lg border border-sky-200/25 bg-white/5 px-3 py-2 font-mono text-sm text-white focus-visible:outline-2 focus-visible:outline-sky-200" />
      <button type="button" onClick={copy} className="aig-route-link gap-2 hover:text-white">
        {status === "Code copied." ? <Check size={16} aria-hidden="true" /> : <Copy size={16} aria-hidden="true" />} Copy code
      </button>
    </div>
    <p className="mt-2 text-sm text-slate-300">At KonfHub, select a pass and enter the code under Apply Discount Code. Check the final price before paying.</p>
    <span role="status" className="block text-sm text-sky-200">{status}</span>
  </div>;
}
