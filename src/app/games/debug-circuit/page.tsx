import Link from "next/link";
import type { Metadata } from "next";
import { pageMetadata } from "@/lib/seo";
import { DailyCircuit } from "../DailyCircuit";

export const metadata: Metadata = pageMetadata({
  title: "Debug Circuit",
  description: "Fix a small JavaScript bug in today's AI Geeks Chennai challenge.",
  path: "/games/debug-circuit",
});

export default function DebugCircuitPage() {
  return (
    <section className="aig-community-type min-h-screen bg-[#090D26] px-4 text-[#F7EFE1]">
      <div className="mx-auto max-w-4xl pb-16 pt-24 sm:pt-32">
        <Link className="aig-route-link" href="/games">← All daily games</Link>
        <header className="mb-10 mt-8">
          <p className="text-xs font-bold uppercase tracking-widest text-[#AECEF2]">JavaScript / Daily challenge</p>
          <h1 className="my-2 text-4xl font-extrabold tracking-tight sm:text-6xl">Debug Circuit</h1>
          <p className="mt-1 text-[#D6E4FF]">One broken line. Pick a patch and run three tests.</p>
        </header>
        <DailyCircuit />
      </div>
    </section>
  );
}
