import Link from "next/link";
import styles from "./PitchStudio.module.css";
import { TalkProposal } from "@/components/TalkProposal";

export const metadata = {title:"Submit a talk proposal | AI Geeks Chennai",description:"Draft a short proposal for an AI Geeks Chennai talk."};
function organiserForm(): string | null {
  if (process.env.AIG_TALK_SUBMISSIONS_OPEN!=="true") return null;
  try {
    const url=new URL(process.env.AIG_TALK_FORM_URL ?? "");
    if(url.protocol==="https:" && !url.username && !url.password && !url.port &&
      /^(?:sessionize\.com|forms\.gle|docs\.google\.com|tally\.so|[a-z0-9-]+\.typeform\.com)$/i.test(url.hostname)) return url.href;
  } catch {}
  return null;
}

export default function TalkProposalPage() {
  return <main className="aig-community-type mx-auto max-w-6xl px-4 pb-20 pt-28 text-[#F7EFE1] sm:px-8">
    <header className={styles.mast} data-pitch-studio>
      <p>AI GEEKS CHENNAI / COMMUNITY TALKS</p>
      <h1 id="talk-proposal-title">Submit a talk proposal<span>.</span></h1>
    </header>
    <div className={styles.workspace}>
      <aside className={styles.guide} aria-labelledby="pitch-guide">
        <p className={styles.sideLabel}>THE SPEAKER BRIEF</p>
        <h2 id="pitch-guide">What will someone know how to do after your talk?</h2>
        <p>A good pitch names a real problem, says who it’s for, and promises one takeaway.</p>
        <p className={styles.example}><strong>Example:</strong> “Build a Tamil voice input for a support bot, and test it on a noisy recording.”</p>
        <Link href="/community-speakers">See past speakers ↗</Link>
      </aside>
      <TalkProposal formUrl={organiserForm()} />
    </div>
  </main>;
}
