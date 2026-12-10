import { mkdirSync } from "node:fs";
import path from "node:path";
import { DatabaseSync } from "node:sqlite";
import type { RankedGame } from "./daily-rank-rules";

type Player={id:string;alias:string};
export function rankConfig(){
  const key=process.env.AIG_DAILY_RANK_KEY?.trim(),dir=process.env.AIG_DAILY_RANK_DIR?.trim();
  return key&&key.length>=32&&dir&&path.isAbsolute(dir)?{key,dir}:null;
}
function withDatabase<T>(dir:string,run:(db:DatabaseSync)=>T):T{
  mkdirSync(dir,{recursive:true});
  const db=new DatabaseSync(path.join(dir,"daily-rank.sqlite"));
  try {
    db.exec(`PRAGMA busy_timeout=5000;
      CREATE TABLE IF NOT EXISTS ranked_players (id TEXT PRIMARY KEY, alias TEXT UNIQUE COLLATE NOCASE NOT NULL);
      CREATE TABLE IF NOT EXISTS ranked_solves (
        player TEXT NOT NULL REFERENCES ranked_players(id), day TEXT NOT NULL, game TEXT NOT NULL, at INTEGER NOT NULL,
        PRIMARY KEY(player,day,game)
      );
      CREATE INDEX IF NOT EXISTS ranked_solves_day ON ranked_solves(day);`);
    return run(db);
  }finally{db.close();}
}
export function recordDailySolve(dir:string,p:Player,day:string,game:RankedGame,at=Date.now()){
  return withDatabase(dir,db=>{
    db.exec("BEGIN IMMEDIATE");
    try{
      db.prepare("INSERT OR IGNORE INTO ranked_players(id,alias) VALUES(?,?)").run(p.id,p.alias);
      const identity=db.prepare("SELECT alias FROM ranked_players WHERE id=?").get(p.id);
      if(identity?.alias!==p.alias){db.exec("ROLLBACK");return "alias_conflict" as const;}
      const added=db.prepare("INSERT OR IGNORE INTO ranked_solves(player,day,game,at) VALUES(?,?,?,?)").run(p.id,day,game,at).changes;
      db.exec("COMMIT");return Number(added)?"counted" as const:"already_counted" as const;
    }catch(error){db.exec("ROLLBACK");throw error;}
  });
}
export function readDailyBoard(dir:string,day:string){
  const month=day.slice(0,7);
  return withDatabase(dir,db=>db.prepare(`
    SELECT p.alias AS alias, COUNT(*) * 100 AS points, COUNT(DISTINCT s.day) AS days
    FROM ranked_solves s JOIN ranked_players p ON s.player=p.id
    WHERE s.day>=? AND s.day<=?
    GROUP BY s.player,p.alias
    ORDER BY points DESC, MIN(s.at) ASC, p.alias ASC
    LIMIT 30`).all(month+"-01",day) as {alias:string;points:number;days:number}[]);
}
