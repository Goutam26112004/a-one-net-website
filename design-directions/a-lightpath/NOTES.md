# Direction A: Lightpath

## Concept
Lightpath treats the internet as light. The page is paced like a premium hardware launch: near-black ink-navy, one electric-blue accent (#4C8DFF for light, #2F68F2 for button fills), very large confident type and wide spacing. The page has one signature generative visual: a bundle of fine optical fibres fanning in from the left and gathering into a tight cable that exits right, with pulses of light running along it. The same fibre idea comes back in smaller places: the logo mark (three strands converging on a point of light), the lit top edge of the popular plan, the pulse lane in Find your speed, the single fibre in the speed-test band and the faint mirrored bundle behind the closing line. Dark theme leads (`data-default-theme="dark"`).

## Hero animation
- **Engine.** A hand-written Canvas 2D engine (`Fibre()` in the inline script). No libraries and no WebGL.
- **Strands.**
  - 90 cubic-bezier strands on desktop, 62 at tablet width and 38 below 640px.
  - They enter from the left edge, spread from above the top to below the bottom, and sweep into a 12-32px bundle that exits the right edge at 79% of the hero height (88% on mobile).
  - Inside the bundle the strand order is partly shuffled, so neighbouring strands cross and form a silk-like moiré.
  - Strands sit on four depth layers: 0.6, 0.8, 1.0 and 1.1px wide, at alpha 0.075 to 0.42, with a horizontal alpha ramp.
  - All strands in one layer are drawn as one batched path of native `bezierCurveTo` calls, so there are 4 strokes per frame.
  - In dark theme the strands use `lighter` compositing, so the bundle builds up its own glow. In light theme they are slate ink drawn with `source-over`.
- **Motion.**
  - The bundle breathes slowly: control points follow sine waves with 15-30s periods, and the phase is tied to each strand's position so neighbours move together.
  - The whole bundle sways gently.
  - Strands near the pointer bend up to about 6px toward it, with a Gaussian falloff and smoothing. Touch input is ignored.
- **Pulses.**
  - 30 base pulses on desktop (22 tablet, 14 mobile), each a comet streak.
  - Each streak is sampled at 9 points through a precomputed arc-length table (41 entries per strand), so pulses keep a steady speed along the curve.
  - Drawing: a gradient tail with quadratic alpha falloff, a near-white core over the last 35%, and a small pre-rendered radial head sprite.
  - Streak length scales with speed, like motion blur.
- **Bursts.**
  - Every 2.8-4.6s a burst starts on a contiguous group of about 11-16 strands.
  - The pulses are synchronised by fraction of strand length with a slight diagonal stagger, so a slanted wavefront sweeps across the fan and arrives in the bundle as a string of lights instead of one blob.
  - Roughly 25-45 pulses are visible at once on desktop.
- **Legibility.**
  - A `destination-out` elliptical falloff sits behind the headline block at strength 0.88 (0.62 on mobile). A second, weaker one (0.68) sits behind the controls.
  - Top and bottom edge fades stop strands from fighting the header or hitting the next section with a hard line.
  - The check pill and the Check Speed ghost button have their own blurred surface.
- **Performance.**
  - devicePixelRatio is capped at 2.
  - The animation pauses when the canvas is offscreen (IntersectionObserver) or the tab is hidden.
  - Geometry and masks are rebuilt on resize.
  - Simple adaptive quality: if the average draw time stays above 14ms, the pulse count drops in steps to 60%.
  - Colours are re-read from CSS custom properties on theme change, with a 0.5s canvas fade-in.
- **Reduced motion.** The engine draws one seeded, composed still frame with pulses and a burst frozen mid-flight, then stops. All CSS motion (lit edge, streak, scroll cue, pulse lane, reveals) is frozen.
- **Closing echo.** The closing section reuses the same engine as a cheaper instance: about 50 mirrored strands, 13 pulses, rarer bursts and a canvas opacity of 0.62.

## Home flow
1. **Header.** Transparent over the hero, then a solid ink bar with a hairline after scrolling. It has the fibre-mark wordmark with accent hyphens, nav with scroll-spy, a pill theme switch (sun and moon, sliding knob, `role="switch"`) and Sign In, which opens a themed dialog with a spinner and a "login page not connected yet" state.
2. **Hero.** The headline "Light-speed internet for every home." with the availability check as the primary action: a large pill with combobox suggestions from config and an inline result. View Plans and Check Speed are secondary, and Check Speed shows an inline notice while its link is a placeholder. There is a subtle scroll cue.
3. **Proof band.** Four huge thin numerals separated by hairlines, counting up once on reveal: top speed, starting price, number of plans and number of areas, all from config.
4. **Find your speed.** A segmented control (Just me, Couple, Family, Gamers & creators) with a sliding indicator, plus a devices stepper. They drive a large recommendation panel that cross-fades to the recommended config plan and shows plain-language guidance lines. A pulse lane sends more pulses on faster plans. Choose this plan jumps to the matching plan card.
5. **Plans.** Five tall cards (scroll-snap rail below 1200px) with a big tabular speed, ₹ price "/ 30 days" from config and a hairline feature list. The popular card has a lit top edge where a comet travels along the border.
6. **Why A-One-Net.** A calm two-column editorial: "Built on light. Backed by people nearby." beside five feature rows (line icon, title, one line) separated by hairlines.
7. **Speed test.** A full-bleed near-black band in both themes. A large statement sits above a single fibre line with light streaks, and the Run a speed test button sits on that line.
8. **Coverage.** "Now lighting up N areas." with the compact check. Config area chips light up in sequence on reveal and run the check when tapped. A See all areas link follows.
9. **Support.** A working FAQ accordion with 4 items, and a "Talk to a person" card with phone, email and hours from config. These become tel and mail links only once the values are real.
10. **Closing.** "Bring the light home." over the faint mirrored fibre echo, then the footer: brand, quick links, contact summary, office address from config and copyright.

## Strengths and trade-offs
- **Strengths.**
  - The visual is clearly about light and signal, and it was tuned for both themes. The light theme reads as fine graphite silk with blue pulses, not as a washed-out version of the dark one.
  - The whole page uses one accent colour, with no gradient buttons, no gradient text and no blobs.
  - The story runs as a sequence: can I get it, what you get, what I need, choose, why, prove it, where, help, close.
  - Every changeable value comes from `config.js`.
  - The static HTML contains only neutral fallbacks, and content stays visible without JS.
- **Trade-offs.**
  - The centred headline means the middle of the fan is faded to keep text legible, so the strands read most strongly at the left entry and the right bundle.
  - On phones the fan is narrower and quieter than on desktop.
  - The dark speed band is only a subtle step darker than the dark page. Its separation relies on hairlines and the fibre line.
  - Typography depends on the system stack. In the capture environment it renders as Noto Sans; SF Pro or Segoe will look tighter and more premium.
  - The headless captures use software rendering, so the videos show lower frame rates than a real laptop would.
  - "See all areas" and plan Choose buttons stay within this single-page demo: they scroll to the coverage check.

## Representative captures
In `/projects/sandbox/design-directions/_captures/a-lightpath/`:
1. `hero-dark-1440.png`
2. `hero-light-1440.png`
3. `hero-frame-3s.png` (burst wavefront in motion)
4. `slice-dark-1440-2.png` (Find your speed panel with the pulse lane)
5. `slice-dark-1440-3.png` (plans, with the lit-edge popular card)

## Checks
- `report.json`: 0 console errors or warnings, 0 external references.
- No overflow: `scrollWidth == innerWidth` at 1440 (1440/1440) and 390 (390/390) in both themes. Also checked at 320, 360, 768, 1024, 1100, 1280 and 1920.
- `index.html` is 99,031 bytes, under the 140 KB limit.
- WCAG AA contrast was checked numerically for body, muted, accent and button text in both themes.
- Interactions were tested: theme switch by keyboard and saved in localStorage, `?theme` override, availability check (match, not listed, empty), suggestions with arrow keys and Enter, speed-test notice, sign-in modal (spinner, message, close with Esc, backdrop and button), segmented control by arrow keys, devices stepper, Choose this plan, accordion, chips, mobile menu and reduced-motion still frame.
