import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, ArrowUpRight, Braces, CircuitBoard, Code2, Database, GitBranch, Network } from "lucide-react";
import { pageMetadata } from "@/lib/seo";
import { RankBoard } from "@/components/DailyRank";
import { DailyGameStatus, DailyPracticeProvider, DailyPracticeSummary, PersonalScore } from "./PersonalScore";
import { LabResetClock } from "./LabResetClock";
import styles from "./DailyLabLobby.module.css";

export const metadata: Metadata = pageMetadata({
  title: "Daily Tech Lab",
  description: "One daily challenge in debugging, Git, logic, SQL, routing, or CSS. Play and track your streak.",
  path: "/games",
});

const games = [
  { name: "Debug Circuit", focus: "JavaScript", description: "Fix one broken line and make all three tests pass.", href: "/games/debug-circuit", Icon: Braces },
  { name: "Git Relay", focus: "Version control", description: "Put Git commands in the right order to reach a goal.", href: "/games/git-relay", Icon: GitBranch },
  { name: "Gate Lab", focus: "Digital logic", description: "Wire two logic gates to match a truth table.", href: "/games/gate-lab", Icon: CircuitBoard },
  { name: "SQL Detective", focus: "Data", description: "Find the right records by choosing the right filter.", href: "/games/sql-detective", Icon: Database },
  { name: "Packet Route", focus: "Networking", description: "Find the fastest route through a fictional network.", href: "/games/packet-route", Icon: Network },
  { name: "CSS Selector Studio", focus: "Web", description: "Pick the selector that matches the requested elements.", href: "/games/selector-studio", Icon: Code2 },
] as const;

const rules = [
  ["Pick a challenge", "Every game gets a fresh puzzle at midnight Chennai time (IST). Start with any game."],
  ["Score once", "A correct solve earns 100 points. You can retry, but each game awards points only once per day."],
  ["Keep your streak", "Solve the same game on consecutive Chennai days to keep its streak. Your monthly total adds points across games and starts fresh each month."],
] as const;

const resources = [
  ["Oh My Git!", "Visual Git puzzles", "https://github.com/git-learning-game/oh-my-git"],
  ["Blockly Games", "Logic and programming with blocks", "https://github.com/blockly-games/blockly-games"],
  ["SQL Murder Mystery", "Investigate a case using SQL", "https://github.com/nuknightlab/sql-mysteries"],
] as const;

export default function GamesPage() {
  return (
    <DailyPracticeProvider><div className={styles.shell} data-daily-lab>
      <header className={styles.hero}>
        <div>
          <p className={styles.label}>AI GEEKS CHENNAI / DAILY CHALLENGES</p>
          <h1>Daily Tech Lab</h1>
          <p className={styles.lede}>Six small puzzles. No timer and no sign-in to practise.</p>
          <div className={styles.actions}>
            <a className={styles.primary} href="#today">Choose a challenge <ArrowRight size={18} aria-hidden="true"/></a>
            <a className={styles.rankLink} href="#overall-leaderboard">Overall leaderboard <ArrowRight size={16} aria-hidden="true"/></a>
          </div>
        </div>
        <LabResetClock />
      </header>
      <div className={styles.wrap}>
        <section className={styles.section} aria-labelledby="daily-rules">
          <h2 id="daily-rules">How the daily system works</h2>
          <ol className={styles.steps}>
            {rules.map(([title,description],i)=> <li key={title}><span className={styles.number}>0{i+1}</span><h3>{title}</h3><p>{description}</p></li>)}
          </ol>
          <p className={styles.note}>Practice scores stay on this device. Five challenges can also count toward the shared leaderboard when ranked play opens.</p>
        </section>
        <section id="today" className={styles.section} aria-labelledby="daily-games">
          <p className={styles.label}>The lineup</p>
          <h2 id="daily-games">Choose your challenge</h2>
          <DailyPracticeSummary />
          <ul className={styles.grid}>
            {games.map(({name,focus,description,href,Icon},i)=><li key={href}>
              <Link href={href} className={styles.game} data-game-card={i+1}>
                <div className={styles.gameTop}><span>0{i+1}</span><Icon aria-hidden="true" size={22}/><span>{focus}</span><ArrowUpRight className="ml-auto" size={17} aria-hidden="true"/></div>
                <h3>{name}</h3><p>{description}</p><div className={styles.gameTags}><DailyGameStatus index={i} />{i===5&&<small>Practice only</small>}</div>
              </Link>
            </li>)}
          </ul>
        </section>
        <RankBoard />
        <PersonalScore />
        <section className={styles.resources} aria-labelledby="game-resources">
          <h2 id="game-resources">More ways to practise</h2>
          <ul>{resources.map(([name, detail, href]) => <li key={href}><a href={href} target="_blank" rel="noopener noreferrer">{name} <ArrowUpRight size={14} aria-hidden="true"/></a><p>{detail}</p></li>)}</ul>
        </section>
      </div>
    </div></DailyPracticeProvider>
  );
}
