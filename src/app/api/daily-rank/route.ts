import { chennaiDay } from "@/app/games/daily-circuit-rules";
import { verifyRankCode } from "@/lib/daily-rank-code";
import { rankedGames,verifiedDailyAnswer,type RankedGame } from "@/lib/daily-rank-rules";
import { rankConfig,readDailyBoard,recordDailySolve } from "@/lib/daily-rank-store";

export const runtime="nodejs";
export const dynamic="force-dynamic";
const headers={"Cache-Control":"no-store"};
export function GET(){
  const day=chennaiDay(), config=rankConfig();
  if(!config)return Response.json({state:"disabled",month:day.slice(0,7),leaders:[]},{headers});
  try{return Response.json({state:"ready",month:day.slice(0,7),leaders:readDailyBoard(config.dir,day)},{headers});}
  catch{return Response.json({state:"unavailable",month:day.slice(0,7),leaders:[]},{status:503,headers});}
}
async function limitedBody(request:Request){
  const reader=request.body?.getReader();
  if(!reader)return "";
  const decoder=new TextDecoder();
  let size=0,raw="";
  try{
    for(;;){
      const {done,value}=await reader.read();
      if(done)break;
      size+=value.length;
      if(size>1024){await reader.cancel();return "";}
      raw+=decoder.decode(value,{stream:true});
    }
    return raw+decoder.decode();
  }finally{reader.releaseLock();}
}
export async function POST(request:Request){
  const config=rankConfig();
  if(!config)return Response.json({state:"disabled"},{status:503,headers});
  const authorization=request.headers.get("Authorization")??"";
  const player=authorization.startsWith("Bearer ")?verifyRankCode(authorization.slice(7),config.key):null;
  if(!player)return Response.json({state:"invalid_code"},{status:401,headers});
  if(!request.headers.get("Content-Type")?.startsWith("application/json") || Number(request.headers.get("Content-Length")||0)>1024)
    return Response.json({state:"invalid"},{status:400,headers});
  const raw=await limitedBody(request).catch(()=>"");
  let payload;
  try {if(raw.length>1024)throw Error();payload=JSON.parse(raw);} catch {return Response.json({state:"invalid"},{status:400,headers});}
  const day=chennaiDay(), game=payload?.game as RankedGame;
  if(payload?.day!==day)return Response.json({state:"expired_day"},{status:422,headers});
  if(!rankedGames.includes(game)||!verifiedDailyAnswer(game,day,payload.answer))
    return Response.json({state:"invalid_answer"},{status:422,headers});
  try {
    const state=recordDailySolve(config.dir,player,day,game);
    return Response.json({state},{status:state==="alias_conflict"?409:200,headers});
  }catch{return Response.json({state:"unavailable"},{status:503,headers});}
}
