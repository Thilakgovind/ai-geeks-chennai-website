import { createHmac, timingSafeEqual } from "node:crypto";

type Claims = { id: string; alias: string; exp: number };
const valid=(p:Claims)=> typeof p.id==="string" && /^[0-9a-f-]{36}$/i.test(p.id) &&
  typeof p.alias==="string" && /^[A-Za-z0-9][A-Za-z0-9 _-]{1,23}$/.test(p.alias) && Number.isSafeInteger(p.exp);
const signature=(payload:string,key:string)=>createHmac("sha256",key).update("aig-daily-rank:v1:"+payload).digest();
export function issueRankCode(p:Claims, key:string) {
  if(key.length<32 || !valid(p)) throw new Error("Invalid rank code settings.");
  const payload=Buffer.from(JSON.stringify(p)).toString("base64url");
  return payload+"."+signature(payload,key).toString("base64url");
}
export function verifyRankCode(code:string,key:string,now=Date.now()):Claims|null {
  if(key.length<32 || code.length>420 || !/^[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+$/.test(code)) return null;
  try {
    const [payload,proof]=code.split(".");
    const supplied=Buffer.from(proof,"base64url");
    const expected=signature(payload,key);
    if(supplied.length!==expected.length || !timingSafeEqual(supplied,expected)) return null;
    const p=JSON.parse(Buffer.from(payload,"base64url").toString("utf8")) as Claims;
    return valid(p)&&p.exp>now?p:null;
  } catch {return null;}
}
