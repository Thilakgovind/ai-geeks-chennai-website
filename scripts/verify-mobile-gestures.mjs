import { spawn } from "node:child_process";
import { mkdtemp, readFile, rm, access } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";

const base = new URL(process.env.AIG_QA_BASE_URL || "http://localhost:3033");
if (!["localhost", "127.0.0.1", "[::1]"].includes(base.hostname)) {
  throw new Error("Gesture verification is intended for a localhost AI Geeks preview.");
}
const chrome = process.env.AIG_TEST_CHROME;
if (!chrome) throw new Error("Set AIG_TEST_CHROME to the Chrome or Chromium executable.");
await access(chrome);

const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
const cases = [
  { name: "Event album photo viewer", route: "/events/yuniq-december", image: "[data-event-album-viewer] img", watch: "[data-event-album-viewer] img", read: "src", open: "button[data-event-media]" },
  { name: "Homepage film", route: "/", image: ".aig-film .aig-film-media", watch: ".aig-film", read: "data-scene" },
  { name: "Homepage event viewer", route: "/", image: "[data-home-event] img", watch: "[data-home-event]", read: "data-home-event" },
  { name: "Speaker front row", route: "/community-speakers", image: "[data-featured-index] img", watch: "[data-featured-index]", read: "data-featured-index" },
  { name: "Memories lightbox", route: "/memories", image: "dialog[open] img", watch: "dialog[open] img", read: "src", open: 'button[data-memory-event="7"]' },
];
const profile = await mkdtemp(path.join(tmpdir(), "aig-gesture-qa-"));
const processBrowser = spawn(chrome, ["--headless","--no-first-run","--disable-background-networking","--remote-debugging-port=0","--user-data-dir="+profile,"about:blank"], {windowsHide:true,stdio:"ignore"});
const closed = new Promise((resolve) => { processBrowser.once("close", resolve); processBrowser.once("error", resolve); });
let socket;

try {
  let port;
  for (let n=0; n<100 && !port; n++) {
    await wait(100);
    try {port=(await readFile(path.join(profile,"DevToolsActivePort"),"utf8")).split("\n")[0];} catch {}
  }
  if(!port) throw new Error("Could not start isolated Chromium.");
  const tabs = await (await fetch("http://127.0.0.1:"+port+"/json")).json();
  const tab = tabs.find((item)=>item.type==="page");
  if(!tab) throw new Error("Chromium did not open a test tab.");
  socket = new WebSocket(tab.webSocketDebuggerUrl);
  await new Promise((resolve,reject)=>{socket.addEventListener("open",resolve,{once:true});socket.addEventListener("error",reject,{once:true});});
  let id=0;
  const pending=new Map();
  socket.addEventListener("message",(event)=>{
    const msg=JSON.parse(event.data);
    const item=pending.get(msg.id);
    if(!item)return;
    pending.delete(msg.id);clearTimeout(item.timer);
    if(msg.error)item.reject(new Error(msg.error.message));else item.resolve(msg.result);
  });
  const send=(method,params={})=>new Promise((resolve,reject)=>{
    const request=++id;
    const timer=setTimeout(()=>{pending.delete(request);reject(new Error("Chromium timed out on "+method));},20000);
    pending.set(request,{resolve,reject,timer});socket.send(JSON.stringify({id:request,method,params}));
  });
  const evalPage=async(expression)=>{
    const result=await send("Runtime.evaluate",{expression,awaitPromise:true,returnByValue:true});
    if(result.exceptionDetails)throw new Error(result.exceptionDetails.exception?.description || result.exceptionDetails.text);
    return result.result.value;
  };
  await send("Emulation.setDeviceMetricsOverride",{mobile:true,width:390,height:844,deviceScaleFactor:2});
  await send("Emulation.setTouchEmulationEnabled",{enabled:true,maxTouchPoints:1});
  for(const entry of cases){
    const url=new URL(entry.route,base);url.searchParams.set("lite","1");
    await send("Page.navigate",{url:url.href});
    for(let n=0;n<100;n++){
      await wait(150);
      if(await evalPage('document.readyState==="complete" && location.href==='+JSON.stringify(url.href)))break;
    }
    await wait(1150);
    const points=await evalPage("(" + (async (entry)=>{
      const pause=(ms)=>new Promise(r=>setTimeout(r,ms));
      if(entry.open){document.querySelector(entry.open)?.click();await pause(380);}
      const el=document.querySelector(entry.image);
      if(!el) throw new Error("Missing touch surface for "+entry.name);
      if(!entry.open){el.scrollIntoView({block:"center",behavior:"instant"});await pause(400);}
      const b=el.getBoundingClientRect();
      const x=Math.round(Math.min(innerWidth-28,b.right-25));
      const y=Math.round(Math.max(90,Math.min(innerHeight-90,b.top+b.height*.36)));
      const hit=document.elementFromPoint(x,y);
      if(x<160||!hit||hit.closest("a,button")) throw new Error("Touch target obscured for "+entry.name);
      return {x,y};
    }).toString()+")("+JSON.stringify(entry)+")");
    const watch="document.querySelector("+JSON.stringify(entry.watch)+")?.getAttribute("+JSON.stringify(entry.read)+")";
    const before=await evalPage(watch);
    const {x,y}=points;
    await send("Input.dispatchTouchEvent",{type:"touchStart",touchPoints:[{x,y,id:1}]});
    for(let i=1;i<=6;i++){await wait(35);await send("Input.dispatchTouchEvent",{type:"touchMove",touchPoints:[{x:x-140*i/6,y,id:1}]});}
    await send("Input.dispatchTouchEvent",{type:"touchEnd",touchPoints:[]});
    await wait(650);
    const after=await evalPage(watch);
    if(!before || !after || before===after) throw new Error(entry.name+" did not react to the touch swipe.");
    console.log("PASS "+entry.name+" — advance via native swipe");
  }
} finally {
  socket?.close();
  processBrowser.kill();
  await Promise.race([closed,wait(3000)]);
  // Delete only the exact browser profile created by mkdtemp above.
  if(path.dirname(profile)===path.resolve(tmpdir())&&path.basename(profile).startsWith("aig-gesture-qa-")){
    await rm(profile,{recursive:true,force:true,maxRetries:2}).catch(()=>{});
  }
}
