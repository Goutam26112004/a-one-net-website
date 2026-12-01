# Direction C: Grid City

## Concept
Grid City shows your neighbourhood as a living network. The hero is a dotted 3D service region on deep navy, with tower nodes, light arcs and blueprint grid lines. The availability check drives the scene: checking an area flies the camera to its node and lights its homes up. The direction leads with dark (`data-default-theme="dark"`). The light theme is a cool white "cartographic print" with slate-blue dots and accent arcs drawn with normal compositing.

## Hero animation
- **Engine.** Canvas 2D with a hand-written camera (look-at basis plus perspective divide). It uses no libraries and no WebGL.
- **Terrain.**
  - A value-noise heightfield (3-octave fbm), precomputed once with slope shading and height brightness.
  - An organic "service region" mask: dots outside the region drop to 14% brightness.
  - Major grid lines every 5 cells follow the relief, in the Vercel blueprint style.
  - Dot counts:

    | Width | Grid | Dots |
    |---|---|---|
    | Desktop | 70×44 | 3,080 |
    | Tablet, 600–900 px | 56×36 | 2,016 |
    | Mobile, under 600 px | 40×28 | 1,120 |

- **Camera.**
  - Pitch is 0.53 rad, so the view tilts about 60° from vertical. Base yaw is −0.6 rad.
  - The camera drifts ±0.06 rad in yaw over 48 s and ±0.015 rad in pitch over 31 s.
  - Smoothstep depth fog runs from 0.6× to 1.78× the camera distance, and dot size scales with 1/z.
  - Dots are projected once per frame and drawn in 16 alpha buckets (one `fill` per bucket). Grid lines use 8 buckets and the lit neighbourhood tint uses 4.
- **Nodes.**
  - There is one node per area for the first 12 areas in config (10 today), at hand-tuned grid coordinates, plus a central "A-One-Net core" hub.
  - Each node has a gradient beam, a static ground ring, a pulsing ring and a projected ellipse.
  - A static "lit neighbourhood" of accent dots surrounds each node, made of about half the dots within 6.5 world units (picked by hash).
- **Arcs.**
  - Arcs are parabolic 3D curves from the hub, with 56 samples each and height proportional to distance.
  - A comet head with falloff travels along each arc: a segmented tail that brightens to white, plus a small radial glow in dark mode only.
  - A new arc launches every 0.38–0.8 s, with at most 4 and at least 2 in flight.
  - When an arc lands, the node's ring flashes and a ripple wave lights nearby "home" dots.
- **Labels.**
  - Labels are HTML tags positioned from the projection, updated every second frame.
  - A label appears when an arc lands and lasts about 4.6 s. Desktop shows up to 4 at once, tablet 3 and mobile 2, plus the hub label.
  - Labels are hidden if they would overlap each other, the hero copy (a measured keep-out rectangle) or the glance strip.
  - A small map legend sits bottom-right on desktop.
- **Check tie-in.**
  - A matched area makes the camera ease over 2.3 s toward a point 70% of the way to the node. The camera also turns up to 0.5 rad so the hub-to-node arc is seen from the side, not edge-on.
  - The focused node's beam, rings and neighbourhood intensify. A focus arc fires every 3.4 s, and the label stays pinned with "On the network".
  - An unlisted area gets a dim dashed "Not yet connected" marker outside the region. The camera eases partway toward it, and the card shows the "ask us" message.
  - The coverage list buttons scroll back to the hero and run the same check.
- **Performance.**
  - The device pixel ratio is capped at 2 and steps down by 0.5 if the average frame time stays above 26 ms for 90 frames.
  - IntersectionObserver and `visibilitychange` pause the hero and the pulse canvas.
  - Grid, noise, shading and neighbour lists are precomputed.
- **Reduced motion.** The page draws one static frame with 4 arcs (2 landed, 2 mid-flight), flashed rings and 4 labels. A check re-renders the static frame with the camera on the node.

## Home flow
1. **Header.** A solid bar with a hairline and the wordmark plus a mark (two ground dots joined by an accent arc with a pulse dot). It holds the nav, the sun/moon switch and Sign In, which opens a modal with a spinner and a "not connected yet" message.
2. **Hero.** "Your street, connected." The availability card is the primary element: a combobox of config areas, "Try" chips and a result panel. View Plans and Check Speed sit below.
3. **Network at a glance.** A hairline-divided strip that overlaps the hero edge, showing top speed, starting price, plan count and area count.
4. **Plans.** Five solid cards, with speed as the hero number and a plain "room for about N streams in 4K" line, then ₹ price, data and validity, a hairline feature list and Choose. Surge is raised with an accent border and badge. Cards scroll-snap below 1180 px.
5. **Find your speed.** A 1–20 device slider with a dot meter and four usage toggles. The output is a suggested plan with a plan rail, a transparent breakdown of the guidance maths and a button that scrolls to and pulses the matching card.
6. **Why A-One-Net.** A bento of 5 tiles: 500 Mbps on a static mini terrain from the same engine, Unlimited, Low, Quick, and Local on a dotted patch with one lit node.
7. **Speed test.** Copy, a download/upload/ping explainer and a button, beside a "network pulse" canvas. The canvas is a top-down dot grid with ripples every 2.2 s and 7 peer nodes that send echo pulses back.
8. **Coverage.** A numbered map-legend list of all areas. Each item flies the hero camera to that area. A link covers unlisted areas.
9. **Support.** A 4-item accordion plus call, email and visit routes from config.
10. **Closing CTA, then footer.** "Bring your street onto the network." over a quiet static dotted horizon, showing the chosen plan when one has been picked. The footer has the brand, quick links, contact details from config and the copyright.

## Strengths and trade-offs
- **Strengths.**
  - The hero is a real, coherent 3D data scene: the terrain relief reads through the grid lines and fog.
  - The availability check visibly changes the scene, which ties conversion to the signature visual.
  - The dot-and-arc language carries through the logo, bento, pulse canvas, device meter, plan rail and CTA horizon.
  - Every number on the page comes from config.
- **Trade-offs.**
  - Canvas 2D on CPU-only rendering at DPR 2 runs at about 40 fps in headless Chromium. It is smooth at DPR 1 and on GPU-backed browsers, and it adapts its DPR on slow machines.
  - The scene leaves the top-right corner of the hero as fairly empty navy. This is intentional negative space, but some viewers may want it fuller.
  - Labels show placeholder names in rotation, so the scene will look more convincing once real area names are in config.
  - The section heads use one repeated pattern: index eyebrow, h2 on the left, sub on the right. This is consistent but less varied than a more editorial layout.
  - Plan cards are rendered from config by JS. Without JS the page shows all headings and copy plus a note in place of the plans.

## Representative captures
- `hero-dark-1440.png`
- `hero-frame-5s.png`
- `hero-light-1440.png`
- `slice-dark-1440-4.png`
- `slice-dark-390-0.png`

## Checks
- `report.json` shows 0 console errors or warnings and 0 external references.
- There is no overflow: `scrollWidth` equals `innerWidth` at 1440 and 390 in both themes. I also checked 320, 768, 1024 and 1920 by hand.
- `index.html` is 109,477 bytes.
