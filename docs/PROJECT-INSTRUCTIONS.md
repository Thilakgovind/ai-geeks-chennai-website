# AI Geeks project instructions

Use these checks on every revision. Identify the active step, test it, then commit individually. Do not treat the list as optional background.

1. Lead with what AI Geeks builds and teaches, not a homepage timetable.
2. Make Ashik's current portfolio and Works index the primary layout reference.
3. Use FormsReach for strong, meaningful imagery and short copy.
4. Use ForturaTech for a clear introduction and organization presentation.
5. Use Namma Flutter Merch for related cards, not retail behavior.
6. Compare the actual template before rebuilding; do not copy private code, assets, marks or unlicensed source.
7. Show selected, real, credited photos rather than a wall of images; keep the full archive in Memories.
8. Represent different events proportionately; avoid making Sangamam the default for everything.
9. Label confirmed sponsors, hosts and community partners distinctly.
10. Keep upcoming events compact, with programs on individual event pages.
11. Keep a readable mobile layout, strong typography and generous spacing. Use restrained gradients.
12. Preserve AI Geeks identity, existing GDG-inspired gallery, swipe and usable native navigation.
13. Build each selected effect independently; keep logo, intro, neural field, cards, gallery and optional transition separate.
14. Measure first load, visible media and swipe readiness; do not treat HTML timings as a full-render result. Prefer static or reduced-motion fallbacks.
15. Work locally or on a review branch, with before/after and desktop/mobile checks. Leave hosting, domain and public rollout for separate approval.

See [README](../README.md#current-direction-gdg-inspired-archive-ai-geeks-work-first) and the [Motion playbook](MOTION-PLAYBOOK.md).

## Scope for the next review build

- Start with the actual Ashik portfolio layout and a measured reduction in homepage intro wait. Keep the existing AI Geeks logo landing and cursor-reactive network; no new motion should block navigation or the first render.
- Reuse only the Memories introduction and its original asset on Home; retain the full GDG-inspired hallway and swipe in its dedicated route.
- Work one interaction at a time: scroll logo, Magnetic Filings, Shared Layout, then compare Transition Lab and Origami without applying both globally.
- Surface project domains, speaker applications, separate sign-in, and a dedicated Dev Carnival page with the approved Chennai-style poster and promo code. Use Namma Flutter Merch only for the collection/card treatment.
- Embed one existing licensed technical game first. Keep daily tasks and the dynamic overall leaderboard distinct; do not represent unverified browser scores as public ranks.
- Document preview, cold-load measurements, checks, and what is not live at every checkpoint. See the [README scope and release gates](../README.md#next-build-review-first-then-release).

## Parallel build and final review

Use the [AI Geeks build and self-review skill](skills/ai-geeks-build-review/SKILL.md) for each feature and the final integrated check.

Use separate branches/worktrees, one owner per feature and one commit per tested increment. Do not let multiple tools rewrite the same files.

| Lane | Owns |
| --- | --- |
| Ashik + UI | Actual Ashik reference and homepage proportions; faster intro; gradient and UI cleanup. Use FormsReach for covers, ForturaTech for hierarchy and Namma Flutter Merch for card collections. |
| AI Geeks identity + motion | Preserve GDG Memories opening asset and gallery behavior; existing AI Geeks neural web and logo; then independent prototypes for scroll logo, Magnetic Filings, Shared Layout and either Transition Lab or Origami. |
| Feature integration | Embed licensed Botbright first as practice, then verify existing ranked scoring separately; domain-filtered student projects, speaker cards and application, sign-in entry and Dev Carnival event page. |
| Release review | Review and integrate the feature commits, verify routes and asset permissions, run desktop/mobile and cold-load checks, run a production build, and test durable auth, submissions and scoring on Cloudflare staging before enabling writes. |

Use Codex first for build/review. If a separate public-reference review or fallback is needed, use Google AI Studio with public materials only; use Antigravity sparingly. Do not copy or upload Ashik's private source, licenses' restricted material, credentials, or personal records to other tools. The goal is a complete, working integrated local website, not a mockup or a deployment. Spend the main 6–7 hour target on building and integrating, with about 30 minutes of final end-to-end checks. Exercise login, persistence for project and speaker submissions, ranked score publication and readback, the game embed, and real navigation using local fixtures. Report any unmet requirement as unfinished. Do not deploy or use live data.
