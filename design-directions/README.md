# A-One-Net design directions (preview only)

These are four home-page demos to choose from. They are previews, not the final site. Once a direction is chosen, the full five-page site will be rebuilt in that style, with the dark/light themes, the Sign In login pop-up and the single config file.

## How to view
1. Download this branch: **Code → Download ZIP**.
2. Unzip it, open the `design-directions` folder, then open any `index.html` below in Chrome, Edge, Safari or Firefox.
3. Use the sun/moon switch in the header to see both themes.

All four demos read the same `config.js` in this folder, so plans, prices, areas and contact details match across them.

| Folder | Direction | Leads with | Signature visual |
|---|---|---|---|
| `a-lightpath/` | **A · Lightpath** | Dark | Fibre-optic strands with pulses of light travelling along them |
| `b-signal/` | **B · Signal** | Light | Editorial type plus a live "speed instrument": plan picker, rolling speed digits and a moving signal trace |
| `c-gridcity/` | **C · Grid City** | Dark | A 3D dotted map of the service region, with light arcs to each area. Checking an area flies the camera to it |
| `d-waveform/` | **D · Waveform** | Light | A calm generative wave surface, with the plan picker overlapping the bottom of the hero |

Each folder has a `NOTES.md` with the technical details and honest trade-offs.

## Shared by all four
- **Availability first.** The "check your area" box is in or right under the hero, before plans.
- **"Find your speed" helper.** It turns household size and usage into a plan suggestion, using public rules of thumb (about 25 Mbps per 4K stream).
- **No literal illustrations.** There are no drawn routers, houses, gauges or bar charts. Every visual is generated in the browser (Canvas 2D, SVG, CSS) with no images, fonts or libraries loaded from the internet.
- **Motion.** It pauses when off-screen or in a background tab. Visitors who have reduced motion set see a still frame.
