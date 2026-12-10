import Link from "next/link";
import type { Metadata } from "next";
import { ArrowLeft, CircuitBoard } from "lucide-react";
import { pageMetadata } from "@/lib/seo";
import { GateLab } from "./GateLab";

export const metadata: Metadata = pageMetadata({
  title: "Gate Lab", description: "Build a two-gate digital circuit in a daily truth-table puzzle.",
  path: "/games/gate-lab",
});

export default function GateLabPage() {
  return <section className="aig-community-type relative min-h-screen overflow-hidden bg-[#090D26] px-4 pb-20 pt-24 text-[#F7EFE1] sm:px-8 sm:pt-28">
    <div aria-hidden="true" className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,#1C307B,transparent_48%),radial-gradient(ellipse_at_bottom_left,#340A17,transparent_55%)]" />
    <div className="relative mx-auto max-w-4xl">
      <Link href="/games" className="mb-5 inline-flex min-h-11 items-center gap-2 rounded-full border border-[#91AAD5]/55 px-4 font-semibold hover:bg-[#1C307B]/80 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F7EFE1]"><ArrowLeft size={17} aria-hidden="true" /> All daily games</Link>
      <header className="mb-6 rounded-3xl border border-[#91AAD5]/45 bg-[#1C307B]/50 p-5 sm:p-8">
        <p className="flex items-center gap-2 text-xs font-bold uppercase tracking-[.20em]"><CircuitBoard size={18} aria-hidden="true" /> AI Geeks Chennai · Daily challenge 03</p>
        <h1 className="mt-3 text-4xl font-extrabold tracking-tight sm:text-6xl">Gate Lab</h1>
        <p className="mt-3 max-w-[58ch] leading-relaxed sm:text-lg">Wire two logic gates to match eight rows of a truth table. Earn 100 points per Chennai day.</p>
      </header>
      <GateLab />
    </div>
  </section>;
}
