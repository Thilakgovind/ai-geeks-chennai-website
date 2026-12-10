# AI Geeks Chennai: film archive and daily games

The film uses our real archive photography rather than stock footage. The palette is supplied by the community: cream `#F7EFE1`, periwinkle `#91AAD5`, cobalt `#2F53A3`, royal blue `#1C307B`, midnight `#090D26`, wine `#340A17`, burgundy `#931732`, and ruby `#B90122`.

## Design references

- [Codrops scroll-based layout animations](https://github.com/codrops/ScrollBasedLayoutAnimations): a photo wall that resolves into a focused scene. The local film instead uses native controls and reduced-motion CSS.
- [React Chrono](https://github.com/prabhuignoto/react-chrono): timeline structure and keyboard navigation reference. The site uses its existing React stack, with no library import.
- [Oh My Git!](https://github.com/git-learning-game/oh-my-git), [Blockly Games](https://github.com/blockly-games/blockly-games), and [SQL Murder Mystery](https://github.com/nuknightlab/sql-mysteries): separate open-source learning projects linked from Games. No code or game art was copied.

## Test locally

- Visit `/?lite=1`: switch film chapters, play, pause, replay, and open the Photo library.
- Visit `/gallery`, `/memories`, and `/community-speakers`: navigate the archive, then move the speaker filmstrip with the arrow keys.
- Visit `/games`: complete the daily task, reload, and check persistence. Use a separate browser profile for test scores.
- Daily scores shown by local-only games are not official rankings. Do not promise prizes until rules and rewards are approved.


## Monthly scoring

Run `npm run test:games` for the daily rules. The challenge date rolls at midnight in Chennai; points are counted once per challenge and day. The monthly scoreboard in this preview belongs to the current browser, not a community ranking.

Before enabling public rankings, replace the site's demo identity with verified sign-in, use a durable store, verify attempts server-side, and enforce one score per player/game/day. Opt-in public display names only; never publish email addresses. Announce any prizes separately after approval.