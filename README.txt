A-ONE-NET WEBSITE
=================

A complete static website for A-One-Net. It needs no build step, no
database and no server-side code. Everything (graphics, icons, fonts,
scripts) is inside these files, so it works offline and on any basic
web hosting.


FILES
-----
index.html        The whole page, including the settings block at the top.
css/styles.css    All styling.
js/app.js         Page behaviour (plans, FAQ, Sign In pop-up, form, menu).
README.txt        This file. You do not need to upload it.


HOW TO PUBLISH
--------------
1. Upload index.html, the css folder and the js folder to the public
   folder of your hosting (often called public_html, www or htdocs).
2. Keep the folder structure exactly as delivered.
3. Open your site address in a browser. That is all.

To preview on your own computer, double-click index.html. It also works
when opened directly from disk.


HOW TO CHANGE DETAILS (ONE PLACE ONLY)
--------------------------------------
Open index.html in any text editor. At the very top, inside the <head>,
find the block titled "A-ONE-NET SITE SETTINGS". Every line has a comment
that explains it. Change only the text between the quotes (or the numbers),
then save and re-upload index.html.

  loginUrl        Customer login page. It opens inside the Sign In pop-up.
                  Use a full https address, or a path on your own site such
                  as /login/ or login.php. Plain http addresses are not
                  shown on an https website (browsers block them and a
                  password would travel unprotected). Until you set it, the
                  pop-up shows a friendly message and the rest of the site
                  works as usual.
  speedTestUrl    Speed test page (full https address or a path on your own
                  site). The Test Your Speed button opens it in a new tab. Until you set it, a short notice is shown instead.
  supportPhone    Phone number shown in Support, Contact and the footer.
                  It becomes a tap-to-call link automatically.
  supportEmail    Email address. It becomes a clickable link once it
                  contains an @ sign.
  supportHours    Support timings shown next to the contact details.
  officeAddress   Office address. One line per entry; add or remove lines.
  plans           Broadband plans. Each plan has: name, speed (Mbps number),
                  data, validity, price (INR number), popular (true or false)
                  and features (short bullet points). Add, remove or reorder
                  plans freely. Set popular to true on exactly one plan; it
                  gets the "Most Popular" badge.
  coverageAreas   Area names listed in the Coverage section.

The values currently in the block are placeholders (for example
"PUT-YOUR-LOGIN-URL-HERE" and "+91 00000 00000"). Replace all of them
before going live.


SIGN IN POP-UP (EMBEDDED LOGIN)
-------------------------------
Sign In opens the customer login inside the same page, in a pop-up with
a close button. Visitors can also close it with the Esc key or by clicking
outside the panel. (Esc works while the keyboard focus is outside the login
page; once someone clicks into the login form itself, the browser sends key
presses to that page, so they use the close button instead.) The login page
is unloaded each time the pop-up is closed, so a signed-in session is not left
on screen for the next visitor, and it loads again on the next Sign In.

For the login page to appear inside the pop-up, the login server must
allow being embedded in a frame from your website:
  - Do not send the header "X-Frame-Options: DENY" or "SAMEORIGIN" from
    the login page, and
  - if you use a Content-Security-Policy header, include your website's
    address in its frame-ancestors list.
If the login server blocks framing, browsers show an empty or error panel.
Browsers do not tell the website when a frame is blocked, so the pop-up
cannot detect this by itself. It always shows a "Blank page or an error
message?" line with an "Open it in a separate tab" link at the bottom, and it
shows a fallback message with a link if the page takes too long to load.

For best results, host the website and the login page on the same site or
on sites you control, and serve both over HTTPS.


ENQUIRY FORM
------------
The enquiry form in the Contact section only shows a "submitted" message
on screen. It does not send the details anywhere and stores nothing. To
receive enquiries by email later, the form would need a mail service or a
small server script added to it.


OTHER TEXT YOU MAY WANT TO EDIT
-------------------------------
Headlines, the hero highlights (uptime, ping, installation time) and the
FAQ answers are written directly in index.html. Check that the claims
(for example "48 hrs" typical installation and the 99.9% uptime goal) match
what your service really delivers, and edit the text if needed.

The wording about unlimited data (hero text, the "Truly unlimited data"
feature card, the FAQ "Is the data really unlimited?" and the footer line)
is also written directly in index.html. If you change a plan's data value to
a capped amount, update those sentences too. The Plans section itself shows
whatever "data" value each plan has in the settings block.
