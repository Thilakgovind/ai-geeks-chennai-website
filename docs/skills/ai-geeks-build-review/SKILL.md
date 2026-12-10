---
name: ai-geeks-build-review
description: Build, integrate and self-review the AI Geeks Chennai website locally; use for feature work, visual and behavior checks, and the final local build. This skill does not authorize a deployment.
---

# AI Geeks local build and self-review

The deliverable is one functional local site, not a mockup or a report. Start with [project instructions](../../PROJECT-INSTRUCTIONS.md), [motion playbook](../../MOTION-PLAYBOOK.md), and [build scope](../../../README.md#next-build-review-first-then-release). Prefer the actual Ashik portfolio structure for the homepage; preserve approved AI Geeks identity and GDG-inspired Memories. Do not redistribute Ashik's private source or assets.

## Build loop

1. Pull the applicable baseline into an isolated worktree. Check what is already implemented; do not recreate working features. In parallel, assign non-overlapping paths to homepage/UI, interaction, public routes, and data verification. Only one integrator writes the combined branch.
2. Implement an observable piece of functionality. Run a brief automatic review against the requested behavior: read the diff, run `git diff --check` and targeted tests, and exercise the actual user entry point where available. Aim for a short review per incremental change; allow slow compilation or a real defect more time rather than silently skipping checks.
3. Fix regressions before moving on. Preserve normal links, keyboard interaction, mobile layout and reduced-motion fallbacks. For motion, measure actual browser timing when possible; cold development compilation and warm HTTP response are not the user's intro duration. Commit each verified increment separately.
4. Integrate the passing commits and run `npm run typecheck`, `npm run test:games`, and an optimized production-mode compilation. In a separate localhost preview with synthetic data, exercise sign-in, finished ranked run to overall leaderboard, project persistence, and organizer-only speaker application review. Also check homepage/intro, Memories swipe, selected effects, one embedded practice game, speakers, and original DevCarnival poster/checkout/promo. Keep production safeguards intact. Never populate test records in a real or existing store.
5. Update project guidance only for a confirmed repeatable lesson or design choice. Update progress with commit, command or entry point, result, and remaining blocker. Avoid repeating unchanged reports. Before handing back, distinguish working and verified, built but unverified, and not built.

The current user request is local only. Cloudflare readiness can be reviewed, but no main merge, deployment, live credentials, or public intake/ranking changes follow from this skill. Use Codex first; consider Google AI Studio or Antigravity only for explicitly authorized work with public references or sanitized inputs.
