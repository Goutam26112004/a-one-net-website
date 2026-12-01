# Direction D: Waveform

## Concept
Waveform is built on calm confidence: reliable internet should feel effortless, so the page is serene, spacious and light-first (`data-default-theme="light"`). The look is premium consumer tech: soft cool white, deep navy type, one accent blue, large rounded cards and gentle motion. The signature is a generative "signal landscape": many fine lines displaced by flowing noise and seen at an angle. The hero hands off straight into a plan picker that overlaps the waves.

## Hero animation
- **Engine.** Canvas 2D with hand-written, seeded 2D simplex noise. Each point uses 3 octaves, and each octave drifts in a different direction, so the surface changes shape rather than just sliding.
- **Counts.**
  - Desktop: 56 lines × 150 points.
  - Under 640px wide: 30 lines × 70 points, with a wider, lower envelope and fewer ridges so phones get calm waves instead of spikes.
  - If the JavaScript cost of a frame stays above 11 ms, quality drops in 18% steps (lines and points), down to about 62%.
- **Perspective.**
  - Each line has a depth from 3.2 (far) to 1 (near), and its screen position follows 1/depth. Lines bunch at the horizon and spread about 10× wider at the front.
  - Noise is sampled in world space (x × depth), so far ridges look smaller.
  - Amplitude scales with 1/depth and with a gaussian horizontal envelope (sigma 25% of the width, 10% floor), so it peaks at the centre. Amplitude is also capped by aspect ratio so tall, narrow screens do not get spiky peaks.
- **Occlusion.** Lines are drawn in painter's order, far to near. Each line is one Path2D that is first filled with the page background down to its own baseline, then stroked. This gives the ridgeline effect.
- **Colour.**
  - Light theme: navy lines at alpha 0.10 to 0.46. Dark theme (#070D1C background): pale blue-white lines at 0.08 to 0.42.
  - Line width grows from 0.75 px to 1.25 px toward the front.
  - A gaussian band of lines (depth around 0.7) blends into the accent colour at higher alpha.
  - The top lines fade out by screen position. The left and right edges fade with a CSS mask.
  - When the theme changes, colours are re-read from CSS custom properties.
- **Pointer.**
  - Mouse: a soft, wide gaussian bump follows the pointer with a frame-rate-independent lag.
  - Touch: an automatic ripple every 6 to 9 s, plus a ripple wherever you tap.
- **Performance.**
  - devicePixelRatio is capped at 2, and arrays are precomputed as typed arrays on resize.
  - One shared requestAnimationFrame loop drives every canvas.
  - An IntersectionObserver pauses each canvas when it is offscreen, and the loop stops when the tab is hidden.
  - In the headless test browser, JavaScript cost was about 1.8 ms per frame at 1440 px.
- **Reduced motion.** One composed frame is drawn and the loop never starts. The motifs show their settled state.
- **Motifs (same engine, tiny scale, each pauses offscreen).**
  - Speed: 30 dense lines with fast sideways flow.
  - Unlimited data: 34 near-flat lines running to a distant horizon.
  - Low latency: 11 parallel lines moving in sync, with an accent line in the middle.
  - Quick install: 7 lines that scatter and settle into place every 8 s.
  - Speed test: 6 lines with a crisp accent front line, which speeds up briefly when a speed button is clicked.
  - Closing band: 38 accent lines at low opacity on navy.

## Home flow
1. **Header:** wave-mark wordmark, nav, a sun/moon pill switch and a navy "Sign In" button. The header turns translucent with a hairline on scroll.
2. **Hero:** eyebrow ("Unlimited home broadband from ₹499"), headline "Fast home internet / that simply flows.", a one-line sub, then a large availability pill with suggestions and an inline result chip. View Plans and Check Speed sit below it, and the wave field rises from the bottom.
3. **Plan picker (the bridge):** a white card overlaps the hero bottom. Tabs for every plan (popular preselected) cross-fade between the big speed number, a plain-language meaning ("Room for about 8 4K streams at once, at roughly 25 Mbps each"), ₹ price per validity, data, features and "Choose this plan". "Compare all plans" expands an inline table.
4. **Proof strip:** top speed, starting price, number of plans and number of areas, all from config.
5. **Find your speed:** three chip questions with a sticky recommendation card. It names a config plan and explains why, using the generic rules of thumb with a guidance-only note.
6. **Why A-One-Net:** alternating split rows with motif canvases for speed, unlimited data, low latency and quick install, then a local-office contact block for local support.
7. **Speed test:** a rounded panel with copy and a button. A live signal strip runs edge to edge along the bottom. While `speedTestUrl` is a placeholder, clicking shows an inline notice.
8. **Coverage:** a search that filters area chips, tap-to-check results and a "Not listed? Ask us" prompt.
9. **Support:** a 4-item FAQ accordion and a contact card (phone, email, hours, account sign in).
10. **Closing call to action:** a navy band in both themes with accent waves, followed by the footer.

## Strengths and trade-offs
- **Strengths.**
  - The signature reads as signal or sound rather than clip-art, and it looks deliberate in both themes. The dark theme is especially strong.
  - The overlapping plan card removes the old text, image, plans stacking: availability and plan choice are both in or touching the first viewport.
  - One engine drives all seven canvases, which keeps the visual language consistent and the page light (89 KB).
  - Every number and detail comes from config.
- **Trade-offs.**
  - Centred content sits over the centred wave peak, so the strongest part of the surface is partly behind the pill, the buttons and the card. In a 1440×900 first view, about 160 px of surface is visible in the centre. The full width shows at the sides and in the scroll video.
  - The four motif cards share one look. Their personalities (density, speed, coherence, settling) come through far better live than in still captures.
  - Coverage is the plainest section.
  - Captures use Noto Sans, the only font installed in the sandbox. Real devices will use SF or Segoe.
  - In the software-rendered capture browser, DPR 2 rendering ran at about 28 fps. JavaScript cost is low, but smoothness on real hardware is not yet verified.
  - The finder's device and usage weights are my own heuristic built from the public guidance.
  - "Choose this plan" leads back to the availability check because there is no booking backend.

## Representative captures (`_captures/d-waveform/`)
1. `hero-light-1440.png`
2. `hero-dark-1440.png`
3. `slice-dark-1440-3.png` (why rows and motifs)
4. `slice-light-1440-2.png` (find your speed)
5. `hero-dark-390.png`

Motion: compare `hero-frame-1s.png` with `hero-frame-7.5s.png`.

## Checks
- `report.json`: 0 console errors and 0 page errors. No overflow at 1440 and 390 in both themes (scrollWidth equals innerWidth). 0 external references.
- Manual checks: no overflow at 320, 768, 1024 and 1920. Interactions tested: suggestions with keyboard, available and not-listed results, speed notice, tabs, compare table, sign-in modal (close button, Esc, backdrop, placeholder message), theme switch with keyboard and localStorage, finder, coverage search, FAQ, mobile menu and reduced motion.
- `index.html`: 91,473 bytes.
