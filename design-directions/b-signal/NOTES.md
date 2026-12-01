# B · Signal — A-One-Net home-page demo

## Concept
Signal is a light-first, Swiss-editorial direction where typography is the hero: a crisp cool
off-white page on a fine blueprint grid, deep ink-navy type and a single vivid accent blue. The
signature is a precision "speed instrument" in the hero — a segmented plan picker, an odometer
speed readout and a live Canvas 2D signal trace — so the hero doubles as the plan picker. The
dark theme keeps the same editorial restraint with a faintly glowing trace.

## Hero animation (technical)
- **Signal trace (Canvas 2D):** a ring buffer of samples scrolling right-to-left. The line is layered
  sines (golden-ratio detuned) plus value-noise, enveloped and drawn as a fine 1.5px stroke with an
  edge-fade gradient mask, a faint baseline, oscilloscope tick marks and an accent leading dot with a
  pulsing ring. 2–3 ghost traces render behind at low alpha for depth. Amplitude/frequency/speed scale
  with the selected plan's speed (log-mapped), and changing plans "kicks" the scroll speed briefly.
  Dark theme adds a tiny double-stroke glow. DPR capped at 2.
- **Odometer:** each digit is a column of 0–9 stacked three times; `set()` translates columns
  vertically with a staggered cubic ease (odometer roll). Leading digits collapse to width 0. On load
  the digits roll up from zero (staggered intro); plan changes roll to the new value.
- **Kinetic headline:** the last line cycles "Stream." / "Study." / "Play." with a vertical roll every
  ~3.2s, masked top and bottom.
- **Adapts:** on narrow screens ghost-trace count drops and sample spacing widens (fewer points).
  Animation pauses when the canvas is offscreen (IntersectionObserver) or the tab is hidden, and there
  is a manual Pause control. Under `prefers-reduced-motion` the trace draws one static frame, the
  odometer and word snap without rolling, and nothing loops.

## Home flow (order)
1. Header — wordmark + square mark, nav, theme switch, Sign In (opens themed modal).
2. Hero — kinetic headline + sub + View Plans / Check Speed, and the speed instrument (plan picker).
3. Availability strip — hairline form row with area combobox suggestions and an inline result.
4. Proof row — four config-derived numbers (top speed, starting price, plan count, areas) on hairlines.
5. 01 Find your speed — devices stepper (1–20) + activity checklist, live plan recommendation in plain English.
6. 02 Plans — editorial price-list rows (name · speed · best-for · price · data · Choose); popular row accented.
7. 03 Why A-One-Net — five numbered editorial statements in a two-column grid.
8. 04 Speed test — large "Measure your line." band with a thin trace running underneath.
9. 05 Coverage — multi-column typographic index of areas with a live filter.
10. 06 Support — FAQ accordion (plus/minus) + contact column from config.
11. Closing CTA — oversized type block, then an editorial-column footer.

## Strengths and trade-offs
- **Strengths:** confident type hierarchy on a visible 12-column grid; the instrument is genuinely
  distinctive and ties type + live signal together; one accent colour held throughout; the odometer and
  trace motion are smooth; both themes are fully finished; availability-first per the research.
- **Trade-offs:** the instrument is dense, so on very small screens the readout and trace shrink and the
  bottom row restacks to two columns; dynamic sections (plans, coverage, FAQ, contact) are built from the
  JS config object, so they require JS — the scroll reveal itself never hides content permanently.

## Representative captures
- `hero-light-1440.png`
- `hero-dark-1440.png`
- `hero-frame-7.5s.png` (kinetic word + settled odometer + flowing trace)
- `slice-light-1440-3.png` (plans price list)
- `hero-light-390.png` (mobile hero)

## Checks
- Console errors: 0 in all four configs (1440/390 × dark/light). Overflow: none
  (`scrollWidth == innerWidth`) at 1440, 390 and 320 in both themes.
- External references: 0. HTML size: ~98 KB (under the 140 KB cap).
