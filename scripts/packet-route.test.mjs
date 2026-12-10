import assert from "node:assert/strict";
import test from "node:test";
import { available,packetMapFor,routeLatency,shortestLatency,checkPacketRoute } from "../src/app/games/packet-route/packet-rules.ts";
function enumerate(map, route=["S"]){
  const last=route.at(-1);
  return last==="T"?[route]:available(map,last).filter(({to})=>!route.includes(to)).flatMap(({to})=>enumerate(map,[...route,to]));
}
test("daily routing has exactly one optimum and rejects invalid or slower paths",()=>{
  const maps=new Set();
  for(let i=0;i<90;i++){
    const day=new Date(Date.UTC(2026,0,i+1)).toISOString().slice(0,10);
    const map=packetMapFor(day), paths=enumerate(map), min=Math.min(...paths.map(route=>routeLatency(map,route)));
    assert.deepEqual(packetMapFor(day),map);
    assert.equal(shortestLatency(map),min);
    assert.equal(paths.filter(route=>checkPacketRoute(map,route).passed).length,1);
    assert.equal(checkPacketRoute(map,["S","T"]).passed,false);
    assert.equal(checkPacketRoute(map,["S","A","S"]).passed,false);
    assert.equal(checkPacketRoute(map,["S"]).completed,false);
    maps.add(JSON.stringify(map));
  }
  assert.equal(maps.size,16);
});
