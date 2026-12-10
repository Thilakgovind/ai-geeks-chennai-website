import {randomUUID} from "node:crypto";
import {issueRankCode} from "../src/lib/daily-rank-code.ts";
const alias=process.argv[2]?.trim()||"";
const secret=process.env.AIG_DAILY_RANK_KEY?.trim()||"";
const days=Number(process.argv[3]??30);
if(!Number.isInteger(days)||days<1||days>180)throw new Error("Use an expiry from 1 to 180 days.");
console.log(issueRankCode({id:randomUUID(),alias,exp:Date.now()+days*86400000},secret));
