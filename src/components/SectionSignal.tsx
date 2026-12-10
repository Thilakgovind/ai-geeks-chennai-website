import type { ReactNode } from "react";

export function SectionSignal({ eyebrow, id, title, children, level = 2 }: {
  eyebrow: string; id: string; title: string; children?: ReactNode; level?: 1 | 2;
}) {
  const Heading = level === 1 ? "h1" : "h2";
  return <header className="aig-signal relative isolate overflow-hidden rounded-[1.75rem] border border-sky-300/20 bg-[#0a1c31] px-5 py-8 sm:px-10 sm:py-11">
    <div className="aig-signal-web" aria-hidden="true" />
    <div className="relative">
      <p className="flex items-center gap-3 text-xs font-bold uppercase tracking-[.22em] text-sky-300"><span className="aig-signal-node" aria-hidden="true" />{eyebrow}</p>
      <Heading id={id} className={level === 1 ? "mt-3 max-w-4xl text-4xl font-bold tracking-tight sm:text-6xl" : "mt-3 text-2xl font-bold tracking-tight sm:text-4xl"}>{title}</Heading>
      {children && <div className="mt-3 max-w-2xl text-sm leading-relaxed text-slate-200 sm:text-base">{children}</div>}
    </div>
  </header>;
}
