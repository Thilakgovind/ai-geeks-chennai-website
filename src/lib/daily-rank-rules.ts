import { circuitFor,runCircuit } from "../app/games/daily-circuit-rules";
import { relayFor,checkRelay } from "../app/games/git-relay/git-relay-rules";
import { gates,gatePuzzleFor,testCircuit,type Gate } from "../app/games/gate-lab/gate-rules";
import { detectiveFor,previewQuery } from "../app/games/sql-detective/sql-rules";
import { nodes,packetMapFor,checkPacketRoute,type Router } from "../app/games/packet-route/packet-rules";

export const rankedGames=["debug-circuit","git-relay","gate-lab","sql-detective","packet-route"] as const;
export type RankedGame=typeof rankedGames[number];
const pick=(value:unknown)=>typeof value==="number" && Number.isSafeInteger(value) && value>=0 && value<20;
export function verifiedDailyAnswer(game:RankedGame, day:string, response:unknown) {
  switch(game) {
    case "debug-circuit": return pick(response) && (runCircuit(circuitFor(day),response as number)?.every(r=>r.passed)??false);
    case "git-relay": return Array.isArray(response)&&response.length<=12&&response.every(t=>typeof t==="string"&&t.length<=60)&&checkRelay(relayFor(day),response);
    case "gate-lab": return Array.isArray(response)&&response.length===2&&response.every(t=>gates.includes(t as Gate))&&testCircuit(gatePuzzleFor(day),response[0],response[1]).every(r=>r.passed);
    case "sql-detective": return pick(response)&&(previewQuery(detectiveFor(day),response as number)?.passed??false);
    case "packet-route": return Array.isArray(response)&&response.length<=6&&response.every(t=>nodes.includes(t as Router))&&checkPacketRoute(packetMapFor(day),response).passed;
  }
}
