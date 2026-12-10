# AI Geeks Chennai Website

A community website for finding the next AI Geeks Chennai meetup, revisiting past talks and photos, and keeping up with community projects and daily tech challenges.

> **Repository status: documentation only.** The website application and media are not published in this repository, and this repository is not a live deployment. The features below describe the latest locally tested build, not features available to run from this checkout.

## Feature guide

| Feature | What the local build does |
| --- | --- |
| **Home and neural web** | Keeps the interactive network intro, logo transition, and swipeable community story. Gives all 13 events equal space in the homepage cover rotation. |
| **Events and directions** | Puts the next meetup, venue, directions, and calendar download up front. The archive has individual pages and share links for 13 events. |
| **Agenda** | Opens directly to the selected event’s program. Visitors can expand sessions and save them on their device across events. |
| **Speakers** | A single portrait-led page with 39 speakers, search and filters, expandable spotlights, and LinkedIn links where verified. Exact quotes and paraphrased takeaways are treated differently. |
| **Memories and photo library** | Preserves the scroll-through hallway. Adds event filters and a swipeable, keyboard-accessible photo viewer. The archive has 55 photos from 10 events; the other three event covers are labeled posters. |
| **Tickets and Dev Carnival** | Shows the original purple community-partner poster, venue and transport information, organizer checkout, and the copyable promo code `AIGEEKSCHENNAI`. The checkout button is the reliable path; the original poster’s printed QR was not verified. |
| **Hackathons** | Presents the buildathon as a numbered run sheet, with previous build events and their photo or poster archives. |
| **Live** | Shows broadcast status and alternatives when offline. It does not claim a live stream without an official broadcast configured. |
| **Join and credits** | Uses labeled community links and distinguishes venue hosts, sponsors, and community partners, with credits tied to individual events. |
| **Talk proposals** | Lets a contributor compose and preview a pitch and save a draft locally. Drafts are not sent automatically. |
| **Projects** | Shows approved community projects and keeps submissions in a private review queue. Public intake still needs organizer setup. |
| **Daily games and leaderboard** | Six playable tech challenges, daily progress, streaks, and a Chennai-midnight reset. Shared ranking was tested in isolation but is not enabled publicly. |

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

To report an issue, include the feature, what you expected, what happened, and the device or viewport. This public repository does not yet contain the application or a local setup command. Do not attach private code, unpublished media, or credentials to a public issue.
