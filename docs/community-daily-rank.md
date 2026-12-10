# Community Daily Tech Lab rankings

Five ranked games: Debug Circuit, Git Relay, Gate Lab, SQL Detective, Packet Route. Other daily challenges remain practice-only. Local streaks never determine public rankings. Ranking is off unless both `AIG_DAILY_RANK_KEY` (at least 32 random characters) and `AIG_DAILY_RANK_DIR` (absolute path to a persistent private storage directory) are set on a single Node host. The legacy login cookie and legacy minigame scores are not a source for this board.

Use a unique alias agreed with each participant. In an organizer-only terminal with the same environment key loaded, issue one code per participant: `node scripts/issue-daily-rank-code.mjs "Builder Alias" 30`. Share the code privately, not in a group chat or repository. The code is a bearer credential; the site does not retain it in browser storage. The public board shows only aliases, scores and days played; verify consent before issuing a code. Resetting the key revokes all outstanding codes.

The API checks the solution in the current Chennai day, adds 100 points once per player/game/day, and adds up points across the current Chennai month. The client polls every 30 seconds while visible. Because practice puzzles are explainable and distributed in the frontend, this is a casual leaderboard, not a proctored contest. Do not tie prizes to it without stronger identity, secret challenges and abuse review.

Verify with `node scripts/verify-daily-rank.mjs` and confirm the deployment has persistent storage before enabling.
