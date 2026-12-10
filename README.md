# AI Geeks Chennai Website

A Chennai-led AI community website to explore what members build, learn from past workshops and talks, and find the next meetup.

> **Source release.** This repository contains the approved AI Geeks Chennai application snapshot and its media. It is not a live deployment. GDG Chennai and Chennai React are design references, not the production identity.


![AI Geeks Chennai concept: responsive event portal with speakers and memories](docs/images/community-mockup.svg)

*Design mockup, not a screenshot. This illustration is an original documentation asset. The two captioned photo reels below show selected real images.*

## Current direction: GDG-inspired archive, AI Geeks work first

The first design pass used [GDG Chennai Memories](https://devfest.gdgchennai.in/memories) as a reference for scroll storytelling. Keep our Memories hallway and swipe gallery, with real, credited AI Geeks media. The next pass uses [Ashik's portfolio](https://ash-port-main.vercel.app/) for a compact intro and photo-led two-column Works index. The homepage should show what AI Geeks builds and which workshops it has run. Give confirmed sponsors and partners a clear credit, keep upcoming events secondary, and put timetables on their own event pages.

| Reference | What to take from it |
| --- | --- |
| [Ash Portfolio](https://ash-port-main.vercel.app/) and [Works](https://ash-port-main.vercel.app/works) | Primary baseline: page width, intro proportions, spacing, image placement and card rhythm. |
| [FormsReach](https://ash-port-main.vercel.app/works/formsreach) | One strong image that demonstrates the work, plus concise copy. |
| [ForturaTech](https://ash-port-main.vercel.app/works/forturatech) | Clear introductory hierarchy and clean organization presentation. |
| [Namma Flutter Merch](https://ash-port-main.vercel.app/works/nmstore) | A scannable collection of related cards. Do not reproduce the shop or checkout. |

The private Ashik portfolio source was pulled and inspected at `6cee165` on an authorized machine. It includes the three supporting case-study pages and their assets, not proof of three standalone app repositories. Do not commit the private source, archive, or Ashik's artwork to this public repo.

**Current status:** the historical source and screenshots below describe the existing release. A separate local homepage experiment was built and reviewed, but did not match the intended reference and is not approved for release. The new effects below are selected for separate prototypes, **not shipped**.

- **Intro and logo:** preserve the existing AI Geeks logo and ball-like jump into the header; prototype a separate scroll response after it settles. Keep a static fallback.
- **Neural network:** prototype [Magnetic Filings](https://motion.dev/examples/react-magnetic-filings)-inspired cursor response while keeping the existing network and equal node sizes.
- **Cards and layout:** Ashik-style gentle lift for Works cards; [Shared Layout](https://motion.dev/docs/react-layout-animations) for one cover-to-detail interaction, with normal navigation as fallback.
- **Gallery:** retain the GDG-style hallway and swipe. First local HTML response was 6.47 s; repeats 0.27–0.38 s in the development build. This does not measure fully rendered photos or swipe readiness, and the reported 25 s is not reproduced.
- **Extra transition:** [S.dot AI](https://sdotai.com/) Transition Lab first; Origami is a separate alternative when its exact reference is available. [Slides Explore](https://slides.com/explore) is a separate pacing reference, not Ashik's source or a site dependency. The mascot waits for the original asset.

Start with the [project change checklist](docs/PROJECT-INSTRUCTIONS.md), [motion implementation and test plan](docs/MOTION-PLAYBOOK.md), and [collaborator instructions](CONTRIBUTING.md).

## Next build: review first, then release

| Area | Build and verify |
| --- | --- |
| Homepage and intro | Use Ashik's current source as the layout reference, not the rejected mockup. Start with the compact intro and two-column Builds and Workshops collection; credit confirmed partners and keep upcoming events as secondary cards. No homepage timetable. Preserve the AI Geeks intro identity and logo landing; remove unnecessary wait and show usable content without waiting for motion. Compare cold loads before/after. Try a light, vibrant gradient with readable contrast. |
| Memories | Reuse only the existing AI Geeks Memories opener and its relevant asset when referencing Memories elsewhere. Do not duplicate the full gallery onto Home. Preserve the GDG-inspired hallway and swipe behavior on the dedicated Memories page. |
| Motion | Preserve the cursor-reactive neural web. Test intro reveal, card lift, Shared Layout, logo bounce and separate scroll-driven motion in separate changes. Try Transition Lab and Origami as isolated comparisons. Keep keyboard, touch, and reduced-motion fallbacks. |
| Games | Start with one reusable, appropriately licensed technology game embedded inside the site, not an outbound link. Explain the daily task, scoring and streak first. Use the existing daily and overall leaderboard workflow; confirm trusted score submission and persistence before enabling ranked play. |
| Projects and speakers | Add a domain-filtered student project showcase and route submissions to organizer review. Keep a separate Speakers directory using the Namma Flutter Merch collection as card inspiration: real photos, names, verified details, concise quotes or takeaways. Keep a distinct speaker application entry and a distinct sign-in entry. |
| Dev Carnival | Keep a dedicated event page with the original approved Chennai-style poster, official organizer link, verified partner credit and copyable `AIGEEKSCHENNAI` promo code. Do not substitute the purple poster. |
| Production gate | Review and test changes individually. Verify mobile and desktop, intro and gallery load, real login and persistence, permission boundaries for organizer queues, and actual leaderboard behavior on a Cloudflare preview before enabling live writes. |

**Status:** This section is implementation scope, not a claim that these changes are live. Review branch first; production follows verification and release approval.

## End goal

Build a Chennai-first community site that answers three questions quickly: **What have we built and taught? Who helped make it happen? How can I take part?** Keep the immersive intro and photo hallway for people who want them, but make the date, venue, tickets and community links easy to reach without waiting for animation.

**Release bar:** A readable phone layout, real credited event assets, one clear action per section, and a tested Cloudflare preview. No fake live indicators or leaderboard entries. Aim to change one feature at a time, with a before/after that teammates can actually see.

## Run locally

Use Node.js 24 (the version used for the verified build).

~~~bash
npm ci
npm run dev
~~~

Open http://localhost:3000. For release checks, run npm run build and npm run test:games. The local experience does not require production secrets. Ranked play, broadcast and submission workflows should remain off until an organizer configures them. The public source is a clean snapshot of 3ec9aa8; old organization history, internal audit notes, local drafts and deployment automation were not copied.

## Feature guide

| Feature | What the local build does |
| --- | --- |
| **Home and neural web** | Keeps the interactive network intro, logo transition, and swipeable community story. Gives all 13 events equal space in the homepage cover rotation. |
| **Events and directions** | Puts the next meetup, venue, directions, and calendar download up front. The archive has individual pages and share links for 13 events. |
| **Agenda** | Opens directly to the selected event’s program. Visitors can expand sessions and save them on their device across events. |
| **Speakers** | A single portrait-led page with 39 speakers, search and filters, expandable spotlights, and LinkedIn links where verified. Exact quotes and paraphrased takeaways are treated differently. |
| **Memories and photo library** | Preserves the scroll-through hallway. Adds event filters and a swipeable, keyboard-accessible photo viewer. The archive has 55 photos from 10 events; the other three event covers are labeled posters. |
| **Tickets and Dev Carnival** | Shows community-partner artwork, venue and transport information, organizer checkout, and the copyable promo code `AIGEEKSCHENNAI`. The checkout button is the reliable path; the original poster’s printed QR was not verified. |
| **Hackathons** | Presents the buildathon as a numbered run sheet, with previous build events and their photo or poster archives. |
| **Live** | Shows broadcast status and alternatives when offline. It does not claim a live stream without an official broadcast configured. |
| **Join and credits** | Uses labeled community links and distinguishes venue hosts, sponsors, and community partners, with credits tied to individual events. |
| **Talk proposals** | Lets a contributor compose and preview a pitch and save a draft locally. Drafts are not sent automatically. |
| **Projects** | Shows approved community projects and keeps submissions in a private review queue. Public intake still needs organizer setup. |
| **Daily games and leaderboard** | Six playable tech challenges, daily progress, streaks, and a Chennai-midnight reset. Shared ranking was tested in isolation but is not enabled publicly. |



[Download the docs and preview ZIP](https://github.com/Thilakgovind/ai-geeks-chennai-website/raw/refs/heads/main/downloads/ai-geeks-public-preview.zip). It includes the README, two GIFs, and the concept illustrations, but not the application source.


## Screenshots from the AI Geeks build

Captured from the same application source as the public release. These are **AI Geeks Chennai** pages, not screenshots of GDG Chennai or Chennai React. The references informed the event organization and motion, not the community branding or content.

### Memories: event archive and scroll-through hallway

![AI Geeks Memories page with photo previews from four different events](docs/images/release-memories.jpg)

The archive groups **55 photos from 10 AI Geeks events**. Visitors can jump to the contact sheet or move through the GDG-inspired scroll hallway.

![An in-motion frame of the AI Geeks Memories hallway](docs/images/release-hallway.jpg)

This is a frame from the actual hallway animation. The interactive version moves through different event photos as the visitor scrolls.

### Events: next meetup and venue

![AI Geeks Community Events page with the second anniversary date, venue and actions](docs/images/release-events.jpg)

The next-meetup card puts the date, venue, event details and travel information together before the event archive.

### Agenda: past programs and saved sessions

![AI Geeks Agenda page with the YuniQ December meetup and session controls](docs/images/release-agenda.jpg)

The agenda separates past event programs and lets visitors expand and save sessions on their own device.

## Photo previews

### Speakers

![Four speaker portraits with names and meetup labels](docs/images/speakers.gif)

In the reel, in order: **D. Meenakshi Sundaram**, **Pryadarshne Dharmaraj**, and **Samvardhan V G** at the YuniQ meetup, followed by **Jothika Ravichandran** at the Talentship meetup. Portraits are cropped from the AI Geeks Chennai [YuniQ announcement](https://www.linkedin.com/posts/ai-geeks-chennai_hello-geeks-we-have-organized-a-ai-meetup-activity-7269249507408637953-m7Qw) and [Talentship announcement](https://www.linkedin.com/posts/ai-geeks-chennai_aigeeks-aicommunity-langchain-activity-7432084896128512000-NXKF).

### Events

![Four event photos from YuniQ and Chennai AI Sangamam with identifying captions](docs/images/events.gif)

The reel opens with the [December 2024 YuniQ meetup](https://www.linkedin.com/posts/ai-geeks-chennai_a-memorable-ai-geeks-december-meet-up-activity-7274300968861601793-RjsY), then shows the context-and-agents talk, community group photo, and caching session from [Chennai AI Sangamam](https://luma.com/3qyg13sm) in December 2026. This is a preview, not the full gallery.

## Organization and source

- **Built for:** [AI Geeks Chennai on GitHub](https://github.com/ai-geeks-chennai), the community this project serves.
- **Application source:** [AI Geeks Chennai organization repository](https://github.com/ai-geeks-chennai/ai-geeks-chennai-2) (private; GitHub access required).
- **This repository:** Public application snapshot, documentation and selected previews maintained under Thilak's account. It is not the production deployment.

## Architecture

| Layer | Current local stack | Release direction |
| --- | --- | --- |
| Pages and UI | Next.js, React, TypeScript; CSS and Tailwind utilities | Keep event content, community workflows, and motion components separate. |
| Motion | React components and a browser-rendered neural web; GSAP, Lenis, Framer Motion and Three.js are in the dependency manifest | Keep native scrolling usable. Support touch, keyboard and reduced motion; don’t make navigation depend on an effect. |
| Content | Event, speaker and poster metadata plus credited media | Require source and reuse checks before adding assets to a shared or public build. |
| Visitor state | Device-local saved sessions, drafts and practice progress | Keep organizer-controlled streams, reviews and ranked scores disabled until configured and tested. |
| Runtime | Local Next.js build and Chromium checks | Planned: Cloudflare Workers via OpenNext, preview first and production after review. |

```mermaid
flowchart LR
    Visitor["Visitor on mobile or desktop"] --> UI["Next.js and React pages"]
    UI --> Motion["Optional browser motion and neural web"]
    UI --> Content["Events, speakers and credited media"]
    UI --> Local["On-device saves, drafts and practice"]
    UI --> Checkout["Official event checkout"]
    UI -. "Configured separately" .-> Review["Organizer review, broadcast and verified ranks"]
```

### How the neural web works

![Neural web concept showing equal nodes, nearby edges and a pointer highlight](docs/images/neural-web.svg)

The “neural web” is a **visual interaction**, not a trained model and not a webhook. Pointer movement affects nearby nodes and connections, while the page content stays readable and interactive. The visual should never block scrolling, navigation or the reduced-motion path.

```mermaid
flowchart TD
    Input["Open the site"] --> Choice{"Reduced motion or Lite mode?"}
    Choice -->|Yes| Quiet["Show the calmer view and usable navigation"]
    Choice -->|No| Web["Draw nodes and connecting edges"]
    Web --> InputMove["Read pointer or touch position"]
    InputMove --> Nearby["Highlight nearby connections"]
    Nearby --> Settle["Ease back toward rest"]
    Settle --> Web
```

## Design system and next visual pass

**Design references:** [GDG Chennai Memories](https://devfest.gdgchennai.in/memories) for scroll storytelling, [Chennai React](https://www.chennaireact.in/) for event discovery, [Tamil Nadu Java User Group](https://tamilnadujug.org/) for a regional community voice, and [Apple materials guidelines](https://developer.apple.com/design/human-interface-guidelines/materials) for restrained translucent controls. The restyled rail version remains in Git history; the default returns to the working web preview.

- **Color:** Preserve the supplied multicolor panel. For the current local build, the motion chapters already include violet, teal, cobalt, coral and magenta treatments. Treat those as the existing baseline, not a substitute for the exact reference swatches. Keep text contrast high and reserve strong gradients for landmarks such as the hero or a section opener.
- **Type:** The current pairing is [Cabinet Grotesk](https://www.fontshare.com/fonts/cabinet-grotesk) and [Satoshi](https://www.fontshare.com/fonts/satoshi). Compare [Author](https://www.fontshare.com/fonts/author) for editorial headings and [General Sans](https://www.fontshare.com/fonts/general-sans) for UI labels against real agenda, speaker and ticket copy. Keep a pairing only if it improves line breaks and mobile readability.
- **Spacing:** Use a consistent inner gap for related controls, a visibly larger gap between content groups, and a wider outer gutter on desktop. Test 320, 390 and 768 px widths before accepting any layout. Keep type over a quiet surface even when the surrounding section is vivid.
- **Dev Carnival:** The earlier Chennai rail / Chengalpattu artwork leads on Events and Tickets. The venue, organizer checkout, promo code and source credit stay in place.

## Collaborating

```mermaid
flowchart LR
    Issue["Pick one feature or issue"] --> Reference["Link a reference and state what to borrow"]
    Reference --> Branch["Make the smallest useful change on a branch"]
    Branch --> QA["Check mobile, desktop, keyboard and reduced motion"]
    QA --> PR["Open a PR with before and after evidence"]
    PR --> Decision{"Maintainer approval?"}
    Decision -->|Revise| Branch
    Decision -->|Approve| Preview["Merge docs or publish an approved preview"]
```

1. **Docs and design:** Open an issue or PR here. Give the feature, the problem, a reference link and one testable success criterion.
2. **Application changes:** Work from the authorized application checkout, on a feature branch. Capture what changed, what was tested, and what was left alone. Do not add internal code or event assets to this public repo without release clearance.
3. **Review:** Check the real user action, not just a build log. If the change doesn’t help, record why, revert or refine it, and retest. Use [Playwright](https://github.com/microsoft/playwright) as a reference for repeatable browser checks.
4. **A good PR:** One scope, before/after evidence, a source and credit for each new asset, and no secrets. Keep production deployment separate from documentation changes.

## Cloudflare rollout

Cloudflare hosting is planned; this documentation push did not deploy the application. The intended path is [Cloudflare Workers’ Next.js guide](https://developers.cloudflare.com/workers/framework-guides/web-apps/nextjs/) with the [OpenNext Cloudflare adapter](https://github.com/opennextjs/opennextjs-cloudflare).

```mermaid
flowchart LR
    Source["Approved application source"] --> CI["Typecheck, build and browser checks"]
    CI --> Adapter["OpenNext Cloudflare build"]
    Adapter --> Staging["Workers preview or staging"]
    Staging --> Gate{"Routes, assets and integrations pass?"}
    Gate -->|No| CI
    Gate -->|Yes and approved| Public["Production Worker and custom domain"]
```

- [ ] Use this approved release snapshot and keep any additional media subject to review.
- [ ] Check the Next.js app and runtime-dependent routes against OpenNext. Test a Wrangler preview before configuring production.
- [ ] Set secrets and bindings outside Git. Validate persistence for projects and ranked scores on the real Worker runtime before enabling them.
- [ ] Smoke-test event routes, assets, checkout links, offline states, accessibility and mobile layout.
- [ ] Have a maintainer approve the custom domain, production deploy and rollback procedure.

## UI boosters

- [Unslop](https://github.com/avivgerz-hue/unslop): a UI review reference for spacing, contrast, and consistency.
- [Anti-Slop](https://github.com/miqdadbadjuber/anti-slop): a review reference for avoiding generic layouts, copy, and visual styling.
- [Fontshare](https://www.fontshare.com/): typography source for Cabinet Grotesk and Satoshi.

The boosters were used as review references, not installed as application dependencies.

## Feature research and reference repositories

[Reverse-Engineer-anything (REA)](https://github.com/NabilRFG12/Reverse-Engineer-anything) was used to inspect the local feature prototypes. The reference projects below were studied for specific interactions and layout patterns, not copied wholesale. There were ten feature studies, not ten installed packages.

| Research area | Public references | Pattern studied |
| --- | --- | --- |
| Neural-network intro | [tsParticles](https://github.com/tsparticles/tsparticles), [Motion](https://github.com/motiondivision/motion) | Pointer-reactive nodes and a clean transition from the intro logo into the header. |
| In-page animation and film chapters | [Codrops Scroll-Based Layout Animations](https://github.com/codrops/ScrollBasedLayoutAnimations), [Embla Carousel](https://github.com/davidjerleke/embla-carousel) | Motion that follows the page and snaps to chapters without blocking vertical scroll. |
| Speaker storytelling | [Codrops Shapes Slideshow](https://github.com/codrops/ShapesSlideshow) | Cinematic transitions that leave the portrait and speaker details readable. |
| Memories and albums | [GDG Chennai Memories](https://devfest.gdgchennai.in/memories), [Codrops Fullscreen Clip Effect](https://github.com/codrops/FullscreenClipEffect), [React Photo Album](https://github.com/igordanchenko/react-photo-album), [Yet Another React Lightbox](https://github.com/igordanchenko/yet-another-react-lightbox) | A photo hallway, proportional grids, and returning focus to the original photo when the viewer closes. |
| Event-site structure and agenda | [Vercel Virtual Event Starter Kit](https://github.com/vercel/virtual-event-starter-kit), [pretalx](https://github.com/pretalx/pretalx) | Clear page hierarchy, time blocks, and links between programs and speakers. |
| Tickets and travel | [Event Schedule](https://github.com/eventschedule/eventschedule), [Leaflet](https://github.com/Leaflet/Leaflet) | Obvious ticket status and venue directions without a custom checkout or guessed transit data. |
| Credits, projects, and social links | [FOSS United](https://github.com/fossunited/fossunited), [LinkStack](https://github.com/LinkStackOrg/linkstack) | Separate credit roles and make each community action clear. |
| Daily challenge mechanics | [Sprig](https://github.com/hackclub/sprig), [Learn Git Branching](https://github.com/pcottle/learnGitBranching), [SQL Murder Mystery](https://github.com/NUKnightLab/sql-mysteries), [Exercism JavaScript](https://github.com/exercism/javascript), [CSS Diner](https://github.com/flukeout/css-diner) | Short, focused challenges with a clear task before scoring. |
| Leaderboard | [Supabase Realtime docs](https://supabase.com/docs/guides/realtime/postgres-changes) | Share server-verified scores without treating practice scores as ranks. |

## Verification and handoff

The last isolated local production build passed **26/26 tests**. Browser checks covered desktop and narrow mobile layouts, photo navigation, the preserved motion, and all 13 individual event URLs.

To report an issue, include the feature, what you expected, what happened, and the device or viewport. Do not attach private records, unpublished media, or credentials to an issue.
