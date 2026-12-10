export const GIT_RELAY_KEY = "aigeeks-git-relay-v1";
type Card = { id: string; command: string; detail: string };
const cards: Record<string, Card> = {
  status: { id:"status", command:"git status --short", detail:"See what changed in the working tree." },
  diff: { id:"diff", command:"git diff", detail:"Read unstaged edits line by line." },
  stage: { id:"stage", command:"git add README.md", detail:"Stage the README for the next commit." },
  staged: { id:"staged", command:"git diff --staged", detail:"Inspect what the next commit will contain." },
  commit: { id:"commit", command:'git commit -m "Update guide"', detail:"Record the staged changes." },
  branch: { id:"branch", command:"git switch -c docs-guide", detail:"Create and switch to a new branch." },
  switch: { id:"switch", command:"git switch docs-guide", detail:"Switch to an existing branch." },
  main: { id:"main", command:"git switch main", detail:"Switch to the main branch." },
  log: { id:"log", command:"git log --oneline -3", detail:"Show the last three commits." },
  fetch: { id:"fetch", command:"git fetch origin", detail:"Refresh remote-tracking refs without merging." },
  compare: { id:"compare", command:"git log HEAD..origin/main --oneline", detail:"Show commits on origin/main missing from this branch." },
  unstage: { id:"unstage", command:"git restore --staged README.md", detail:"Unstage README without discarding working edits." },
  tracked: { id:"tracked", command:"git ls-files README.md", detail:"Check whether the file is tracked." },
  show: { id:"show", command:"git show --stat HEAD", detail:"See the latest commit and its changed-file summary." },
};
const missions = [
  { name:"Ship a README fix", task:"README.md already has an unstaged edit. Stage it, review what will go into the commit, then commit the fix.", target:["stage","staged","commit"], extra:["diff","log"], lesson:"Staging chooses the file, the staged diff shows the exact patch, and committing records it." },
  { name:"Isolate your docs work", task:"You’re on main and the docs-guide branch doesn’t exist. Create and switch to it with one command, stage README.md, then commit.", target:["branch","stage","commit"], extra:["switch","staged"], lesson:"A new branch isolates the change. The commit follows the branch you switched to." },
  { name:"Look before you merge", task:"First refresh origin’s references. Then list commits on the refreshed origin/main that are not in your branch. Don’t merge or create a commit.", target:["fetch","compare"], extra:["main","log","commit"], lesson:"Fetch pulls remote references into your local repo without moving your branch. The range comparison then shows what’s missing." },
  { name:"Unstage without losing work", task:"README.md is already staged. Review its staged diff, remove it from the index without losing the edit, then view the unstaged edit.", target:["staged","unstage","diff"], extra:["stage","commit"], lesson:"Restoring only the index unstages the file. Your working-tree changes are still available to git diff." },
  { name:"Follow the change", task:"The docs-guide branch already exists. Switch to it, list its last three commits, then see the current commit’s changed-file summary.", target:["switch","log","show"], extra:["branch","status"], lesson:"The checked-out branch determines HEAD, so log and show inspect the branch you just switched to." },
  { name:"Audit the working tree", task:"Start with a short overview of changes, confirm README.md is tracked, then read the line-by-line unstaged edit. Don’t modify anything.", target:["status","tracked","diff"], extra:["staged","stage"], lesson:"Status finds changed files, ls-files shows what Git tracks, and diff exposes the unstaged patch." },
] as const;

export function relayFor(day: string) {
  const dayNumber = Math.abs(Date.parse(day + "T00:00:00Z") / 86_400_000);
  const mission = missions[dayNumber % missions.length];
  const available = [...mission.target, ...mission.extra];
  const rotateBy = Math.floor(dayNumber / missions.length) % available.length;
  const ordered = [...available.slice(rotateBy), ...available.slice(0, rotateBy)];
  if (mission.target.every((id, i) => ordered[i] === id)) ordered.push(ordered.shift()!);
  return { ...mission, cards: ordered.map(id => cards[id]) };
}

export function checkRelay(mission: ReturnType<typeof relayFor>, queue: readonly string[]) {
  return queue.length === mission.target.length && mission.target.every((id, i) => id === queue[i]);
}
