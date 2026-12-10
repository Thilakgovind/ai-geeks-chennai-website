import Link from "next/link";
import type { Metadata } from "next";
import { ArrowLeft,Code2 } from "lucide-react";
import { pageMetadata } from "@/lib/seo";
import { SelectorStudio } from "./SelectorStudio";

export const metadata:Metadata=pageMetadata({title:"CSS Selector Studio",description:"Practice matching a tiny HTML tree with real CSS selectors.",path:"/games/selector-studio"});
export default function SelectorStudioPage(){
  return <section className="aig-community-type relative min-h-screen overflow-hidden bg-[#090D26] px-4 pb-20 pt-24 text-[#F7EFE1] sm:px-8 sm:pt-28">
    <div aria-hidden="true" className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,#1C307B,transparent_48%),radial-gradient(ellipse_at_bottom_left,#340A17,transparent_55%)]"/>
    <div className="relative mx-auto max-w-4xl">
      <Link href="/games" className="mb-5 inline-flex min-h-11 items-center gap-2 rounded-full border border-[#91AAD5]/55 px-4 font-semibold hover:bg-[#1C307B]/80 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F7EFE1]"><ArrowLeft size={17} aria-hidden="true"/> All daily games</Link>
      <header className="mb-6 rounded-3xl border border-[#91AAD5]/45 bg-[#1C307B]/50 p-5 sm:p-8">
        <p className="flex items-center gap-2 text-xs font-bold uppercase tracking-[.20em]"><Code2 size={18} aria-hidden="true"/> AI Geeks Chennai · Daily challenge 06</p>
        <h1 className="mt-3 text-4xl font-extrabold tracking-tight sm:text-6xl">CSS Selector Studio</h1>
        <p className="mt-3 max-w-[58ch] leading-relaxed sm:text-lg">Read a tiny HTML tree and choose the CSS selector that matches exactly the requested elements.</p>
      </header>
      <SelectorStudio/>
    </div>
  </section>;
}
