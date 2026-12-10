import assert from "node:assert/strict";
import {mkdtempSync,readFileSync,rmSync,rmdirSync} from "node:fs";
import path from "node:path";
import {tmpdir} from "node:os";
import {randomBytes,randomUUID} from "node:crypto";
import {createRequire} from "node:module";
import ts from "typescript";
const req=createRequire(import.meta.url), root=process.cwd(), cache=new Map();
function load(relative){
 const file=path.resolve(root,relative+".ts");
 if(cache.has(file))return cache.get(file).exports;
 const source=readFileSync(file,"utf8"), mod={exports:{}};cache.set(file,mod);
 const js=ts.transpileModule(source,{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022,esModuleInterop:true}}).outputText;
 const resolve=spec=>spec.startsWith("@/")?load("src/"+spec.slice(2)):spec.startsWith(".")?load(path.resolve(path.dirname(file),spec)):req(spec);
 new Function("module","exports","require",js)(mod,mod.exports,resolve);
 return mod.exports;
}
const directory=mkdtempSync(path.join(tmpdir(),"aig-local-rank-test-"));
try{
 const route=load("src/app/api/daily-rank/route"),{issueRankCode,verifyRankCode}=load("src/lib/daily-rank-code");
 const {chennaiDay}=load("src/app/games/daily-circuit-rules"),{verifiedDailyAnswer,rankedGames}=load("src/lib/daily-rank-rules");
 const send=(body,token)=>route.POST(new Request("http://localhost/api/daily-rank",{method:"POST",headers:{"Content-Type":"application/json",...(token?{Authorization:"Bearer "+token}:{})},body:JSON.stringify(body)}));
 delete process.env.AIG_DAILY_RANK_KEY;delete process.env.AIG_DAILY_RANK_DIR;
 assert.equal((await route.GET().json()).state,"disabled");
 assert.equal((await send({})).status,503);
 const secret=randomBytes(36).toString("base64url");
 process.env.AIG_DAILY_RANK_KEY=secret;process.env.AIG_DAILY_RANK_DIR=directory;
 assert.deepEqual((await route.GET().json()).leaders,[]);
 const day=chennaiDay(), player={id:randomUUID(),alias:"QA Builder",exp:Date.now()+120000},token=issueRankCode(player,secret);
 assert.equal(verifyRankCode(token.slice(0,-4)+"abcd",secret),null);
 assert.equal(verifyRankCode(token,secret,player.exp),null);
 assert.equal((await send({game:rankedGames[0],day})).status,401);
 assert.equal((await send({game:rankedGames[0],day:"2000-01-01",answer:0},token)).status,422);
 assert.equal((await send({game:rankedGames[0],day,answer:-1,points:10000},token)).status,422);
 const {relayFor}=load("src/app/games/git-relay/git-relay-rules");
 const {gates}=load("src/app/games/gate-lab/gate-rules");
 const {nodes,available,packetMapFor}=load("src/app/games/packet-route/packet-rules");
 function paths(trail,map){
   if(trail.at(-1)==="T")return [trail];
   return available(map,trail.at(-1)).filter(hop=>nodes.includes(hop.to)&&!trail.includes(hop.to)).flatMap(hop=>paths([...trail,hop.to],map));
 }
 const choices=Array.from({length:12},(_,index)=>index);
 const proofs={
  "debug-circuit":choices.find(a=>verifiedDailyAnswer("debug-circuit",day,a)),
  "git-relay":relayFor(day).target,
  "gate-lab":gates.flatMap(g1=>gates.map(g2=>[g1,g2])).find(a=>verifiedDailyAnswer("gate-lab",day,a)),
  "sql-detective":choices.find(a=>verifiedDailyAnswer("sql-detective",day,a)),
  "packet-route":paths(["S"],packetMapFor(day)).find(a=>verifiedDailyAnswer("packet-route",day,a)),
 };
 for(const game of rankedGames){
  assert.ok(verifiedDailyAnswer(game,day,proofs[game]),game+" valid");
  const body={game,day,answer:proofs[game],points:999999};
  assert.equal((await (await send(body,token)).json()).state,"counted",game);
  assert.equal((await (await send(body,token)).json()).state,"already_counted",game);
 }
 const stranger=issueRankCode({...player,id:randomUUID(),alias:"qa builder"},secret);
 assert.equal((await send({game:rankedGames[0],day,answer:proofs[rankedGames[0]]},stranger)).status,409);
 const output=await route.GET().json();
 assert.deepEqual(output.leaders,[{alias:"QA Builder",points:500,days:1}]);
 assert.equal((await route.GET()).headers.get("cache-control"),"no-store");
 const {readDailyBoard}=load("src/lib/daily-rank-store");
 assert.deepEqual(readDailyBoard(directory,"2000-01-15"),[]);
 console.log("Daily rank integration: all five solves, forgery/expiry, invalid answer, day boundary, duplicates, alias privacy, and monthly reset passed.");
}finally{
 for(const name of ["daily-rank.sqlite","daily-rank.sqlite-wal","daily-rank.sqlite-shm"])rmSync(path.join(directory,name),{force:true});
 rmdirSync(directory);
}
