"use client";

import { useEffect, useRef } from "react";
import { useMotion } from "./MotionProvider";
import { NETWORK_NODES, NETWORK_EDGES } from "./neuralGeometry";

const spreadTo = [[.04,.13],[.16,.24],[.04,.53],[.12,.38],[.10,.75],[.90,.13],[.90,.42],[.97,.25],[.96,.76]] as const;
const routes = [[0,3,6,8],[1,5,7,6,4,2],[2,0,1,3,4,8]] as const;
const mix = (a: number,b: number,p: number) => a + (b-a)*p;
const smooth = (x: number) => { const p = Math.max(0,Math.min(1,x)); return p*p*(3-2*p); };

export function LivingNeuralWeb() {
  const { staticBaseline } = useMotion();
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const canvas = ref.current;
    if (!canvas || staticBaseline) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    let width = 0, height = 0, frame = 0, previous = 0, time = 0;
    let lastY = window.scrollY, beat = 0, spread = .72;
    let pointerX = -1000, pointerY = -1000, driftX = 0, driftY = 0;
    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1,1.5);
      width = canvas.clientWidth;
      height = canvas.clientHeight;
      canvas.width = Math.round(width*dpr);
      canvas.height = Math.round(height*dpr);
      ctx.setTransform(dpr,0,0,dpr,0,0);
    };
    const move = (event: PointerEvent) => {
      if (event.pointerType !== "touch") { pointerX = event.clientX; pointerY = event.clientY; }
    };
    const leave = () => { pointerX = -1000; pointerY = -1000; };

    const render = (now: number) => {
      frame = requestAnimationFrame(render);
      const elapsed = now - previous;
      if (elapsed < 31 || !width || !height) return;
      previous = now;
      time += Math.min(64,elapsed) / 1000;
      const y = window.scrollY;
      beat = Math.max(Math.min(1,Math.abs(y-lastY)/45),beat*.91);
      lastY = y;
      spread = mix(spread,.72 + .28*smooth(y/(height*.7)),.14);
      const narrow = width < 640;
      const cx = width*.50, cy = height*.46;
      driftX = mix(driftX,pointerX >= 0 ? (pointerX/width-.5)*36 : 0,.15);
      driftY = mix(driftY,pointerY >= 0 ? (pointerY/height-.5)*28 : 0,.15);
      const scale = narrow ? .22 : .37;
      const points = NETWORK_NODES.map(([x,y],i) => ({
        x: mix(cx+(x-320)*scale,width*spreadTo[i][0],spread)+Math.sin(time*.85+i*1.32)*(5+spread*6+beat*4)+driftX*(i%2 ? .72 : 1.12),
        y: mix(cy+(y-150)*scale,height*spreadTo[i][1],spread)+Math.cos(time*.93+i*1.62)*(5+spread*6+beat*4)+driftY,
      }));
      ctx.clearRect(0,0,width,height);
      const light = ({x,y}: {x:number;y:number}) => 1-Math.min(1,Math.hypot(x-pointerX,y-pointerY)/185);
      NETWORK_EDGES.forEach(([a,b]) => {
        const p = points[a], q = points[b], bridge = Math.abs(p.x-q.x) > width*.45;
        ctx.strokeStyle = "rgba(101,198,248," + ((bridge?.08:.29)+light(p)*.28+beat*.11) + ")";
        ctx.lineWidth = bridge ? .65 : 1.1;
        ctx.beginPath();ctx.moveTo(p.x,p.y);ctx.lineTo(q.x,q.y);ctx.stroke();
      });
      const dot = (x:number,y:number,r:number,fill:string) => {
        ctx.fillStyle=fill;ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2);ctx.fill();
      };
      points.forEach((p,i) => {
        const r = (i===3 || i===6 ? 2.8 : 1.8)+light(p)*1.5;

        dot(p.x,p.y,r,i===3 || i===6 ? "#f7efe1" : (i % 3 === 0 ? "#931732" : "#91aad5"));
      });
      routes.forEach((route,i) => {
        const travel = (time*.65+i*1.9+y*.003)%(route.length-1), k = Math.floor(travel);
        const p = points[route[k]], q = points[route[k+1]], f = travel%1;
        const x = mix(p.x,q.x,f), yy = mix(p.y,q.y,f);
        const fade = smooth(travel*3)*smooth(((route.length-1)-travel)*3);
        ctx.globalAlpha = fade;
        dot(x,yy,2.1+beat,"#f7efe1");
        ctx.globalAlpha = 1;
      });
      const state = spread > .8 ? "open" : "flowing";
      if (canvas.dataset.webState !== state) canvas.dataset.webState=state;
    };
    const resume = () => {
      if (!document.hidden && !frame) { previous=performance.now(); frame=requestAnimationFrame(render); }
      else if (document.hidden && frame) { cancelAnimationFrame(frame); frame=0; }
    };
    resize();resume();
    window.addEventListener("resize",resize);
    window.addEventListener("pointermove",move,{passive:true});
    document.documentElement.addEventListener("pointerleave",leave);
    document.addEventListener("visibilitychange",resume);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("resize",resize);
      window.removeEventListener("pointermove",move);
      document.documentElement.removeEventListener("pointerleave",leave);
      document.removeEventListener("visibilitychange",resume);
    };
  },[staticBaseline]);

  return staticBaseline ? null
    : <canvas ref={ref} data-neural-live className="aig-living-web" aria-hidden="true" />;
}
