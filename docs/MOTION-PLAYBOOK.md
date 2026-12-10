# Motion implementation and verification

These experiments are selected, not implemented by the docs update. Start from the existing AI Geeks app, one commit and preview at a time. Don't enable new effects globally before review.

| Step | Reference and intended implementation | Acceptance checks |
| --- | --- | --- |
| 0 · Baseline | Existing Home and Memories, standard and reduced/lightweight modes | Capture three comparable cold browser runs; record LCP/visible media, first usable swipe, network transfer and long tasks. Record dev compile separately from production. |
| 1 · Intro and logo | Retain the existing ball-to-header move. [Scroll-driven logo](https://motion.dev/examples/js-three-scroll) informs a separate, lighter scroll response after the logo settles. | No blocking overlay; reduced-motion stays static; reverse scroll and repeat visits remain usable; any 3D loads after content. |
| 2 · Neural field | [Magnetic Filings](https://motion.dev/examples/react-magnetic-filings) informs the pointer response and spring settle on our own SVG/network. | Equal visual weight for nodes, no bright backlight, responsive without jitter; static/quiet fallback on touch and reduced motion. Do not copy Motion+ source. |
| 3 · Works | Ashik uses a small hover lift and normal navigation. Prototype [Shared Layout](https://motion.dev/docs/react-layout-animations) for one workshop image and its expanded state, separately. | Keyboard focus returns, Escape/Back work as applicable, touch can open normally, no hover dependency. |
| 4 · Memories | Preserve the existing [GDG-inspired hallway](https://devfest.gdgchennai.in/memories) and photo swipe. | First usable photo and swipe are timed and verified; compare normal and lightweight using identical conditions. Keep content and captions accessible. |
| 5 · Optional transition | [S.dot AI](https://sdotai.com/) Transition Lab first; Origami only as an alternate sketch. [Slides Explore](https://slides.com/explore) for pacing. | One reversible transition, no blocking route entry, no new heavy dependency. Exact Origami reference and mascot are pending. |

Source observations at Ashik commit `6cee165`: the portfolio intro uses staggered spring reveals, Works raises its card on hover and opens a normal page, gallery uses in-view reveal and slight hover zoom, and the article image viewer uses shared layout. Those are distinct patterns. Do not claim that Ashik uses a scroll-driven 3D logo or magnetic network.

### Baseline available now

On the development preview, the first `/memories` HTML response was **6.47 s**, and repeats were **0.27–0.38 s**. This was a local HTTP check, not a controlled browser performance comparison. No conclusion about the reported 25 s, full gallery readiness, or 3D cost yet.