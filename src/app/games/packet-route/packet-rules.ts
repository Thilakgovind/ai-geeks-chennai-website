export const PACKET_ROUTE_KEY = "aigeeks-packet-route-v1";
export const nodes = ["S","A","B","C","D","T"] as const;
export type Router = typeof nodes[number];
type Edge = readonly [Router, Router, number];

export function packetMapFor(day: string): Edge[] {
  const n = Math.abs(Date.parse(day + "T00:00:00Z") / 86_400_000);
  const middle = ["A","B","C","D"] as const;
  const offset = n % middle.length;
  const at = (i:number) => middle[(i+offset)%middle.length];
  const scale = 1 + Math.floor(n/4)%4;
  // The cheap first hop may lead to a congested finish. Re-label the intermediate
  // routers and vary weights daily while keeping the map small enough to read.
  return [
    ["S",at(0),3+scale],
    ["S",at(1),2],
    [at(0),at(2),2],
    [at(0),at(1),6+scale],
    [at(1),at(3),4],
    [at(2),at(3),3+scale],
    [at(2),"T",3+scale],
    [at(3),"T",8+2*scale],
  ];
}

export function available(map: readonly Edge[], from: Router) {
  return map.flatMap(([a,b,ms]) => a===from ? [{to:b,ms}] : b===from ? [{to:a,ms}] : []);
}
export function routeLatency(map: readonly Edge[], route: readonly Router[]) {
  if(route[0]!=="S"||new Set(route).size!==route.length)return null;
  let total=0;
  for(let i=1;i<route.length;i++){
    const hop=available(map,route[i-1]).find(edge=>edge.to===route[i]);
    if(!hop)return null;
    total+=hop.ms;
  }
  return total;
}
export function shortestLatency(map: readonly Edge[]) {
  const best=new Map<Router,number>([["S",0]]);
  const open=new Set<Router>(nodes);
  while(open.size){
    const here=[...open].sort((a,b)=>(best.get(a)??Infinity)-(best.get(b)??Infinity))[0];
    if(here==="T")return best.get("T")??Infinity;
    const latency=best.get(here);
    if(latency===undefined)return Infinity;
    open.delete(here);
    for(const {to,ms} of available(map,here)){
      if(open.has(to)&&latency+ms<(best.get(to)??Infinity))best.set(to,latency+ms);
    }
  }
  return Infinity;
}
export function checkPacketRoute(map: readonly Edge[], route: readonly Router[]) {
  const latency=routeLatency(map,route);
  const completed = route.at(-1)==="T" && latency!==null;
  return {latency, completed, passed:completed && latency===shortestLatency(map)};
}
