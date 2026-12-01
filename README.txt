A-ONE-NET WEBSITE
=================

A complete five-page static website for A-One-Net: Home, Plans, Coverage,
Support and Contact. It needs no build step, no database and no server-side
code. Every graphic, icon and font is built into the files (inline SVG, CSS
and the visitor's system fonts), so nothing is loaded from the internet and
nothing can break after hosting.


FILES
-----
index.html        Home
plans.html        Broadband plans
coverage.html     Service areas, coverage map
support.html      FAQ accordion and ways to reach support
contact.html      Contact details and enquiry form
css/styles.css    All styling for all pages, including both colour themes
js/config.js      THE ONE PLACE TO EDIT DETAILS (see below)
js/app.js         Behaviour shared by all pages (theme, plans, comparison
                  table, gauge, map and area search, FAQ, Sign In pop-up,
                  form, menu). You normally never edit this.
README.txt        This file. You do not need to upload it.


HOW TO PUBLISH
--------------
1. Upload the five .html files, the css folder and the js folder to the
   public folder of your hosting (often public_html, www or htdocs).
2. Keep the folder structure exactly as delivered.
3. Open your site address in a browser. That is all.

To preview on your own computer, double-click index.html. It also works
when opened directly from disk (the visitor's theme choice may not be
remembered between pages on some browsers when using file:// addresses; it
is remembered normally once the site is on a web server).


HOW TO CHANGE DETAILS (ONE PLACE ONLY)
--------------------------------------
Open js/config.js in any text editor. Every line has a comment that explains
it. Change only the text between the quotes (or the numbers), then save and
upload js/config.js again. All five pages read this one file, so a change
shows up everywhere at once. Keep the commas, quotes and brackets as they are.

  loginUrl        Customer login page. It opens inside the Sign In pop-up.
                  Use a full https address, or a path on your own site such
                  as /login/ or login.php. Plain http addresses are not
                  shown on an https website (browsers block them and a
                  password would travel unprotected). Until you set it, the
                  pop-up shows a friendly message and the rest of the site
                  works as usual.
  speedTestUrl    Speed test page (full https address or a path on your own
                  site). Every Speed Test button opens it in a new tab. Until
                  you set it, a short notice is shown instead.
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
                  "Most Popular" badge. The Plans page lists all plans as
                  cards and in a comparison table. The Home page shows up to
                  three and always includes the Most Popular one. The Contact
                  form's plan list is built from the same plans. The speed
                  dial in the Home hero shows the fastest plan: its number,
                  its needle position and its scale labels all come from the
                  plans list.
  coverageAreas   Area names. They appear as the numbered list on the Coverage
                  page, as numbered, labelled pins on the coverage map (the
                  first 12 areas are pinned; any further areas appear in the
                  list only), in the search box filter on the Coverage page,
                  and in the "service areas" counts. Pin positions on the map
                  are fixed spots, not real geography.

All values currently in the file are obvious placeholders (for example
"PUT-YOUR-LOGIN-URL-HERE", "+00 00000 00000" and "Sample Area One"). The plan
names, speeds and prices are sample figures only. Replace all of them before
going live.

If js/config.js is missing or damaged, the pages still open, but the details
(plans, areas, contact values) will be empty and the Sign In pop-up will show
its "not set up yet" message.


DESIGN SYSTEM AND COLOUR THEMES (DARK AND LIGHT)
------------------------------------------------
The look is deliberately flat and restrained: solid surfaces, 1 pixel hairline
borders, very soft short shadows, one accent colour (a cobalt blue) used for
primary buttons, key numbers, the active page marker and focus rings, and
neutral greys for everything else. The only gradient on the site is one
faint, large wash behind the Home hero. Text uses the visitor's system font
(no font files are loaded). Corner radii are 12 px (controls, small cards)
and 20 px (large panels). Icons are one inline SVG set (24 px grid, 1.5 px
round-cap stroke) defined once at the top of each page.

The whole site has two complete themes. All colours live in two blocks at the
top of css/styles.css, selected by data-theme="dark" or data-theme="light" on
the page's html element. Both blocks define exactly the same variable names.
The illustrations (speed dial, home network scene, coverage map, speed chart)
are inline SVG that use only these variables, so they change with the theme.
To change the accent colour, edit --accent, --accent-hover, --accent-text,
--accent-soft, --accent-line and --ring in both blocks (check text contrast
afterwards; the current pairs meet WCAG AA).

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

MOTION: content fades and rises slightly as it scrolls into view, the Home
speed dial sweeps once and counts up on load, and cards lift 2 px on hover.
The only repeating motion is a slow soft pulse on the signal arcs of the
router drawing. Everything is switched off for visitors who ask their device
to reduce motion. Content is visible without JavaScript, in print, and the
page reveals anything still hidden after 3 seconds without scrolling, so
nothing can stay invisible.


SIGN IN POP-UP (EMBEDDED LOGIN)
-------------------------------
Sign In (header, on every page) opens the customer login inside the same page,
in a pop-up with a close button. Visitors can also close it with the Esc key or
by clicking outside the panel. (Esc works while the keyboard focus is outside
the login page; once someone clicks into the login form itself, the browser
sends key presses to that page, so they use the close button instead.) The
pop-up shows a loading indicator, and a fallback message with a link if the
login page has not loaded after 12 seconds. The login page is unloaded each
time the pop-up is closed, so a signed-in session is not left on screen for the
next visitor, and it loads again on the next Sign In. The pop-up itself follows
the active theme. The content of the login page is controlled by the login
server and is not changed by the site theme.

FRAMING NOTE FOR THE LOGIN SERVER: for the login page to appear inside the
pop-up, the login server must allow being embedded in a frame from your
website:
  - Do not send the header "X-Frame-Options: DENY" or "SAMEORIGIN" from the
    login page, and
  - if you use a Content-Security-Policy header, include your website's
    address in its frame-ancestors list.
If the login server blocks framing, browsers show an empty or error panel.
Browsers do not tell the website when a frame is blocked, so the pop-up cannot
detect this by itself. It always shows a "Blank page or an error message?"
line with an "Open it in a separate tab" link at the bottom, and it shows a
fallback message with a link if the page takes too long to load.

For best results, host the website and the login page on the same site or on
sites you control, and serve both over HTTPS.


ENQUIRY FORM
------------
The enquiry form on the Contact page only shows a "submitted" message on
screen. It does not send the details anywhere and stores nothing. The Choose
Plan buttons open the Contact page with that plan already selected. To receive
enquiries by email later, the form would need a mail service or a small server
script added to it.


TEXT THAT IS NOT IN THE CONFIG FILE
-----------------------------------
These are written directly in the HTML files. Edit them in a text editor if
they do not match your service:

  - All headlines, intro text, button labels and section copy on every page.
  - Marketing statements that you should check are true for your service:
      "unlimited data" (hero text and checklist, the "Truly unlimited data"
      tile, the "Unlimited data" note under the dial, the "Included with every
      plan" row on Plans, the FAQ "Is the data really unlimited?" and the
      footer line);
      "quick installation" and the FAQ "How long does installation take?"
      (it says "a few working days");
      "monitored and maintained", "low latency", "support that picks up",
      "friendly local support" and "clear, honest pricing" (Home tiles and
      hero points);
      "Move to a faster plan any time" and "Ask us about installation and
      equipment" (reassurance row on Plans).
    If you change a plan's data value to a capped amount, update the "unlimited"
    sentences too. The plan cards and the comparison table always show the
    data value from config.js.
  - The eight FAQ questions and answers (support.html).
  - The four "Before you call" steps (support.html) and the four "Four easy
    steps" (coverage.html).
  - The footer tagline and the "Fast. Reliable. Home internet." line.
  - Page titles and meta descriptions (in the head of each page).
  - The illustrations are drawings only and are labelled "Illustration" or
    "Illustrative scale": the speed dial (its number and scale come from the
    plans, but it is not a live measurement), the home network scene, the
    sample speed chart (a generic curve, not real results) and the coverage
    map (a stylised drawing, not a geographic map).
  - The favicon (a small inline picture in the head of each page) uses fixed
    brand colours.


BROWSER NOTES
-------------
The site uses current CSS and JavaScript (CSS variables, grid, flexbox, the
:has() selector, backdrop blur and an IntersectionObserver for the fade-in on
scroll). In an older browser the content stays fully usable and only the
polish may be reduced. With JavaScript turned off, the pages and styling still
load and all static text is visible, but the details from config.js (plans,
comparison table, coverage list and map pins, contact values), the theme
switch, the FAQ and the Sign In pop-up need JavaScript.
