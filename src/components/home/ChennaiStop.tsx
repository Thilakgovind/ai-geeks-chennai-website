"use client";

import { useState } from "react";
import { ArrowUpRight, BusFront, CarTaxiFront, MapPin, TrainFront, TramFront } from "lucide-react";

const modes = [
  { id:"mrts", label:"MRTS", Icon:TrainFront, detail:"Get down at Thiruvanmiyur MRTS. TICEL lists it as the closest MRTS station. Check the current Southern Railway timetable before travelling.", link:"https://sr.indianrailways.gov.in/sr-view/HQ/Head%20Quarter/1773409244655-No.PUB-MAS-2026-03-11.pdf#page=3", cta:"Southern Railway timetable" },
  { id:"metro", label:"Metro", Icon:TramFront, detail:"Plan your trip using CMRL’s current route and fare planner.", link:"https://travelplanner.chennaimetrorail.org/", cta:"CMRL trip planner" },
  { id:"bus", label:"MTC bus", Icon:BusFront, detail:"Check routes and timings with MTC’s official search.", link:"https://mtcbus.tn.gov.in/Home/bus_timing_search", cta:"MTC route and timing search" },
  { id:"auto", label:"Auto", Icon:CarTaxiFront, detail:"Open the venue pin to share the last-mile destination with your driver.", link:null, cta:"Open YuniQ in Maps" },
] as const;

const landmarks = ["Chennai Central railway station", "Marina Beach", "Kapaleeshwarar Temple, Mylapore"];
const mapSearch = (q:string)=>"https://www.google.com/maps/search/?api=1&query="+encodeURIComponent(q);

export function ChennaiStop({ venueMap }: { venueMap:string }) {
  const [selected,setSelected] = useState<(typeof modes)[number]["id"]>("mrts");
  const mode=modes.find(option=>option.id===selected) ?? modes[0];
  return <section id="chennai-stop" aria-labelledby="chennai-stop-title" className="mx-auto max-w-6xl scroll-mt-20 px-4 py-10 sm:px-8 sm:py-14">
    <div className="relative isolate overflow-hidden rounded-[1.7rem] border border-[#c9c3b4] bg-[#f3efe5] text-[#211f19]">
      <div className="flex flex-wrap justify-between gap-3 bg-[#862d28] px-5 py-4 text-sm font-bold text-[#fff9ef] sm:px-8">
        <span className="tracking-[.12em] uppercase">AI Geeks Chennai</span><span lang="ta" className="aig-stop-tamil">அடுத்த நிறுத்தம்</span>
      </div>
      <div className="grid gap-7 p-5 sm:p-8 md:grid-cols-[.9fr_1.1fr]">
        <div>
          <p className="mb-2 flex items-center gap-2 text-xs font-bold uppercase tracking-[.15em] text-[#862d28]"><MapPin size={15} aria-hidden="true"/> Taramani · Chennai</p>
          <h2 id="chennai-stop-title" tabIndex={-1} className="scroll-mt-24 text-4xl font-bold leading-[.94] tracking-[-.04em] sm:text-6xl">Next stop:<br/>YuniQ</h2>
          <p className="mt-3 text-sm text-[#48443a]">TICEL Bio Park Phase II · 12 Dec</p>
          <a href={venueMap} className="mt-4 inline-flex min-h-11 items-center gap-2 text-sm font-bold text-[#862d28] underline underline-offset-4">Directions to YuniQ <ArrowUpRight size={15} aria-hidden="true"/></a>
        </div>
        <div>
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-4" role="group" aria-label="Choose transport mode">
            {modes.map(({ id,label,Icon })=><button type="button" key={id} aria-pressed={id===selected} onClick={()=>setSelected(id)} className={`flex min-h-12 min-w-0 items-center justify-center gap-1.5 rounded-lg border px-2 py-2 text-[.82rem] font-bold outline-offset-2 transition-colors focus-visible:outline-2 focus-visible:outline-[#862d28] ${id===selected ? "border-[#862d28] bg-[#862d28] text-white" : "border-[#c9c3b4] bg-[#fffaf0] hover:bg-white"}`}><Icon size={16} aria-hidden="true" className="shrink-0"/>{label}</button>)}
          </div>
          <div aria-live="polite" className="mt-3 min-h-[9rem] rounded-xl border border-[#d1cbbb] bg-[#fffaf0] p-4">
            <p className="text-sm text-[#48443a]">{mode.detail}</p>
            <a href={mode.link ?? venueMap} className="mt-2 inline-flex min-h-9 items-center gap-2 text-sm font-bold text-[#862d28] underline underline-offset-4">{mode.cta}<ArrowUpRight size={15} aria-hidden="true"/></a>
            {selected === "mrts" && <a href="https://ticelbiopark.com/location/" className="mt-1 block w-fit text-xs font-semibold text-[#862d28] underline underline-offset-4">TICEL location guide</a>}
          </div>
          <nav aria-label="Explore Chennai landmarks" className="mt-4 flex flex-wrap items-center gap-x-3 gap-y-2 text-xs text-[#48443a]">
            <span className="font-bold">Explore Chennai:</span>
            {landmarks.map(place=><a key={place} className="font-semibold underline underline-offset-4" href={mapSearch(place+", Chennai")}>{place.split(",")[0]}</a>)}
          </nav>
        </div>
      </div>
    </div>
  </section>;
}
