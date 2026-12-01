A-ONE-NET WEBSITE
=================

A complete five-page static website for A-One-Net: Home, Plans, Coverage,
Support and Contact. It needs no build step, no database and no server-side
code. Every graphic, icon, logo and font is built into the files (inline SVG,
CSS and the visitor's own system fonts), so nothing is loaded from the
internet and nothing can break after hosting.


FILES
-----
index.html        Home
plans.html        Broadband plans
coverage.html     Service areas and coverage map
support.html      FAQ accordion and ways to reach support
contact.html      Contact details and enquiry form
css/styles.css    All styling for all pages, including both colour themes
js/config.js      THE ONE PLACE TO EDIT DETAILS (see below)
js/app.js         Behaviour shared by all pages (theme, plans, comparison
                  table, speed-tier bars, speed gauge, coverage map and area
                  search, FAQ, Sign In pop-up, enquiry form, menu). You
                  normally never edit this.
README.txt        This file. You do not need to upload it.


HOW TO PUBLISH
--------------
1. Upload the five .html files, the css folder and the js folder to the
   public folder of your hosting (often public_html, www or htdocs).
2. Keep the folder structure exactly as delivered.
3. Open your site address in a browser. That is all.

To preview on your own computer, double-click index.html. It also works when
opened directly from disk (the theme choice may not be remembered between
pages on some browsers when using file:// addresses; it is remembered
normally once the site is on a web server).


HOW TO CHANGE DETAILS (ONE PLACE ONLY)
--------------------------------------
Open js/config.js in any text editor. Every line has a comment that explains
it. Change only the text between the quotes (or the numbers), then save and
upload js/config.js again. All five pages read this one file, so a change
shows up everywhere at once. Keep the commas, quotes and brackets as they are.

  loginUrl        Customer login page. It opens inside the Sign In pop-up.
                  Use a full https address, or a path on your own site such as
                  /login/ or login.php. Plain http addresses are not shown on
                  an https website (browsers block them and a password would
                  travel unprotected). Until you set it, the pop-up shows a
                  friendly message and the rest of the site works as usual.
  speedTestUrl    Speed test page (full https address or a path on your own
                  site). Every Speed Test button opens it in a new tab. Until
                  you set it, a short notice appears ONLY after a visitor
                  clicks a Speed Test button, never by default.
  supportPhone    Phone number shown on Home, Support, Contact and in the
                  footer. It becomes a tap-to-call link automatically once it
                  is a real number (an all-zero placeholder is shown as text).
  supportEmail    Email address. It becomes a mail link once it contains an @
                  sign. The placeholder has no @ sign, so no link is made.
  supportHours    Support timings shown next to the contact details.
  officeAddress   Office address. One line per entry; add or remove lines.
  plans           Broadband plans. Each plan has: name, speed (Mbps number),
                  data (text), validity (text), price (INR number, the rupee
                  symbol is added for you), popular (true or false) and
                  features (short bullet points). Add, remove or reorder plans
                  freely. Set popular to true on exactly one plan; it gets the
                  "Most Popular" badge. The Plans page lists all plans as cards
                  and in a comparison table, and shows them as speed-tier bars
                  in its header. The Home page shows up to three cards and
                  always includes the Most Popular one. The Contact form's plan
                  list and the "Clear pricing" receipt on the Home page are
                  built from the same plans. The Home hero speed card and the
                  speed gauge on the Home page both show the fastest plan: the
                  number, the needle position and the scale labels all come
                  from the plans list.
  coverageAreas   Area names. They appear as the numbered list on the Coverage
                  page, as numbered, labelled pins on the coverage map (the
                  first 12 areas are pinned; any further areas appear in the
                  list only), in the search box filter, and in the "service
                  areas" counts. Pin positions on the map are fixed spots, not
                  real geography.

All values currently in the file are obvious placeholders (for example
"PUT-YOUR-LOGIN-URL-HERE", "+00 00000 00000" and "Sample Area One"). The plan
names, speeds and prices are sample figures only. Replace all of them before
going live.

If js/config.js is missing or damaged, the pages still open, but the details
(plans, areas, contact values) will be empty and the Sign In pop-up will show
its "not set up yet" message.


BRAND, ICONS AND ILLUSTRATIONS
------------------------------
The logo is a custom mark: the letter "A" fused with a fibre line that runs
through it and ends in a small signal node, set in a rounded accent square and
paired with the "A-One-Net" wordmark (the hyphens are tinted in the accent
colour). The same mark is used as the browser tab icon (favicon) and in the
Sign In pop-up header. It is drawn in SVG, so it is crisp at every size and in
both themes.

Every icon on the site comes from one inline SVG set defined once at the top
of each page (a 24-pixel grid, 1.75-pixel round-cap strokes, drawn in the
current text colour). Feature icons use a "duotone" variant: the same outline
plus a soft accent-tinted fill, shown inside rounded accent-tinted tiles.

All illustrations are inline SVG that use only the theme colours, so they
switch with the theme:
  - Home hero: one connection-dashboard panel. A header strip (a router glyph,
    "Home network" and an online status pill) sits above a line-art scene (a
    fibre line feeding a router with signal rings over a faint dot grid), then
    the download-speed readout (its number is the fastest plan) with a progress
    bar, and a two-by-two connected-devices grid (TV, Laptop, Console, Phone).
    The single panel scales down cleanly on small screens.
  - Home "Why A-One-Net": a bento grid where every tile has its own small
    drawing (a connected-home network diagram with labelled device nodes and
    the router as the focal point, an unlimited-data usage meter that runs past
    a "typical cap" line, a latency chart, a book/install/online timeline, a row
    of uptime bars, and a chat snippet). The full-width "Clear pricing" tile
    lays a horizontal receipt, built from the cheapest plan, beside its text so
    every row of the grid is complete.
  - Home speed test: an instrument-style half-circle gauge whose readout sits
    below the dial (it never overlaps the needle); the scale and needle come
    from the fastest plan.
  - Plans header: speed-tier bars built from the plans, with the popular plan
    highlighted.
  - Coverage: in the header, a tower with range rings linked to two "covered
    home" cards whose labels are the first service areas from the settings;
    below, a clean coverage map (numbered pins kept inside the frame at every
    width, thin range rings, a dot-grid region, a legend, a north arrow and a
    scale note) beside a searchable area list that shows every area with no
    inner scroll (two columns on desktop, one on phones).
  - Support header: a help-desk motif (chat bubbles and a resolved-ticket
    card). Contact header: a phone / email / visit route motif.
The drawings are illustrative only; the gauge and bars reflect the configured
plan figures but are not live measurements.


DESIGN SYSTEM AND COLOUR THEMES (DARK AND LIGHT)
------------------------------------------------
The look is deliberately flat and restrained: solid surfaces, 1-pixel hairline
borders, soft short shadows, one accent colour (a cobalt blue) used for
primary buttons, key numbers, the active page marker and focus rings, neutral
greys for everything else, and a single green used only for the "online / ok"
status dots. The only gradients are functional and barely visible (a faint
wash behind the Home hero and soft edge-fades that mask the dot-grid patterns).
Text uses the visitor's system font stack (no font files are loaded). Corner
radii are 12px (controls, small cards) and 20px (large panels).

The whole site has two complete themes. All colours live in two blocks at the
top of css/styles.css, selected by data-theme="dark" or data-theme="light" on
the page's html element. Both blocks define exactly the same variable names,
so the illustrations and UI recolour cleanly. To change the accent colour,
edit the accent variables (--accent, --accent-hover, --accent-strong,
--accent-text, --accent-soft, --accent-line, --cta-bg and --ring) in both
blocks and re-check text contrast (the current pairs meet WCAG AA in both
themes).

  - A pill-shaped switch with a sun and a moon sits in the header on every
    page. The knob slides between them. It works with mouse, touch and
    keyboard (Tab to it, then Space or Enter) and is announced as a switch
    called "Dark mode".
  - Switching is instant, with a short (about 0.3 second) colour fade. The
    fade is skipped for visitors who ask their device to reduce motion.
  - The choice is saved in the browser (localStorage, key "a1n-theme") and is
    shared by all pages of the site.
  - On a first visit, or while no choice has been saved, the site follows the
    visitor's system setting (light or dark) and also follows it if it changes
    while the page is open. Once the visitor picks a theme, that choice wins.
  - A tiny script in the head of every page sets the theme before the page is
    painted, so there is no flash of the wrong theme.
  - If the browser blocks storage, the switch still works for the current page
    and the site falls back to the system setting on the next page.

MOTION: content fades and rises slightly as it scrolls into view; the Home
speed number counts up once; the uptime and speed-tier bars grow in once; a
slow dash flows along the hero fibre line and the signal rings pulse gently;
buttons nudge their arrow and cards lift 2px on hover; the theme knob slides
and the FAQ opens smoothly. Everything is switched off for visitors who ask
their device to reduce motion. All content is visible without JavaScript, in
print, and the page reveals anything still hidden shortly after load, so
nothing can stay invisible.


SIGN IN POP-UP (EMBEDDED LOGIN)
-------------------------------
Sign In (header, on every page) opens the customer login inside the same page,
in a pop-up with a close button. Visitors can also close it with the Esc key or
by clicking outside the panel. (Esc works while keyboard focus is outside the
login page; once someone clicks into the login form itself, the browser sends
key presses to that page, so they use the close button instead.) The pop-up
shows a loading indicator, and a fallback message with a link if the login page
has not loaded after 12 seconds. The login page is unloaded each time the
pop-up is closed, so a signed-in session is not left on screen for the next
visitor, and it loads again on the next Sign In. The pop-up itself follows the
active theme. The content of the login page is controlled by the login server
and is not changed by the site theme.

FRAMING NOTE FOR THE LOGIN SERVER: for the login page to appear inside the
pop-up, the login server must allow being embedded in a frame from your
website:
  - Do not send the header "X-Frame-Options: DENY" or "SAMEORIGIN" from the
    login page, and
  - if you use a Content-Security-Policy header, include your website's address
    in its frame-ancestors list.
If the login server blocks framing, browsers show an empty or error panel.
Browsers do not tell the website when a frame is blocked, so the pop-up cannot
detect this by itself. It always shows a "Blank page or an error message?" line
with an "Open it in a separate tab" link at the bottom, and it shows a fallback
message with a link if the page takes too long to load. For best results, host
the website and the login page on the same site or on sites you control, and
serve both over HTTPS.


ENQUIRY FORM
------------
The enquiry form on the Contact page only shows a confirmation on screen. It
does not send the details anywhere and stores nothing. When an enquiry is
submitted the form is replaced by a short confirmation with a "Send another
enquiry" button that brings the form back. The Choose Plan buttons open the
Contact page with that plan already selected. To receive enquiries by email
later, the form would need a mail service or a small server script added to it.


TEXT THAT IS NOT IN THE CONFIG FILE
-----------------------------------
These are written directly in the HTML files. Edit them in a text editor if
they do not match your service:

  - All headlines, intro text, button labels and section copy on every page.
  - Marketing statements that you should check are true for your service:
      "unlimited data" (hero text and ticks, the "Truly unlimited data" tile,
      the "Included with every plan" row on Plans, the FAQ "Is the data really
      unlimited?" and the footer line);
      "quick installation" and the FAQ "How long does installation take?" (it
      says "a few working days");
      "monitored and maintained", "low latency", "local support" and "clear
      pricing" (Home tiles and hero ticks);
      "Move to a faster plan any time" and "Ask us about installation and
      equipment" (reassurance row on Plans).
    If you change a plan's data value to a capped amount, update the
    "unlimited" sentences too. The plan cards and the comparison table always
    show the data value from config.js.
  - The eight FAQ questions and answers (support.html).
  - The four "Before you call" steps (support.html) and the four "Getting
    connected" steps (coverage.html).
  - The footer tagline and the "Fast. Reliable. Home internet." line.
  - Page titles and meta descriptions (in the head of each page).
  - The logo mark and favicon use fixed brand colours.


BROWSER NOTES
-------------
The site uses current CSS and JavaScript (CSS variables, grid, flexbox, the
:has() selector, backdrop blur and an IntersectionObserver for the fade-in on
scroll). In an older browser the content stays fully usable and only the polish
may be reduced. With JavaScript turned off, the pages and styling still load
and all static text is visible, but the details from config.js (plans,
comparison table, coverage list and map pins, contact values), the theme
switch, the FAQ and the Sign In pop-up need JavaScript.
