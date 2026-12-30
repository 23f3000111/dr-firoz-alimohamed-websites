# Dr. Firoz Alimohamed — website design

**Production (the client's site):** https://dr-firoz-alimohamed.vercel.app, until the
client's domain is connected.

**Previews of every version:** https://23f3000111.github.io/dr-firoz-alimohamed-websites/

Website design for Dr. Firoz Alimohamed, consultant gastroenterologist at The
Mombasa Hospital. Everything is a static site: open `index.html` in a browser,
or serve the folder (`python -m http.server`).

The client's amendments of 11 September 2026 are applied to Site One, which
came in two colours on the same layout. **The client chose the blue version**,
and only `site-one-blue/` has had the later work: the clinic's own photographs, a
cut out portrait in the hero, the clinic's email, forms that send, and the second
round of amendments (14 December 2026). The green version is kept as it was, for
comparison. Site Two is the earlier concept,
unchanged.

```
site-one/          "The Continuous Line", green: forest, jade and ochre
site-one-blue/     the client's chosen version, in blue: navy, ocean blue and amber
  index.html  about.html  services.html  conditions.html
  consultation.html  contact.html
  service-*.html     one page per service (5)
  condition-*.html   one page per common condition (5)
  css/style.css  css/theme.css  js/main.js  assets/img/

site-two/          "The Aperture", dark and instrument led, earlier concept

index.html         landing page that links to both colours
shared/            preview thumbnails used by the landing page
_previews/         full page screenshots, desktop and mobile
```

## The two colours

Every colour on the site is in `css/theme.css`. Until the client chose, the two
folders differed only in that file. Since the client chose blue, edit
`site-one-blue/` directly; `site-one/` is no longer kept in step, and can be
deleted once nobody needs the comparison.

## Production on Vercel (blue)

The Vercel project `dr-firoz-alimohamed` serves `site-one-blue/` only. To publish:

```
cd site-one-blue
npx vercel deploy --prod
```

Vercel runs `build.mjs`, which turns the plain pages into `dist/`: clean addresses
(`/about`), phone sized WebP photographs, sharing tags, structured data, the sitemap, and
only the files the pages use. It stops if a link, a picture or the footer credit is missing.
Keep editing the ordinary HTML pages; never edit `dist/`. `vercel.json` holds the
security headers and caching. A new outside service (a font, a video, a chat box) must
be added to its Content Security Policy or the browser will block it.

**Connecting the domain.** Vercel, project `dr-firoz-alimohamed`, Settings, Domains, add
the domain and copy the DNS records it shows to the registrar. Then publish once more:
the build reads the domain from Vercel and adds the canonical address and `sitemap.xml`.
(If the site should live on `www`, set the environment variable `SITE_URL` to that address.)
The `.vercel.app` address tells search engines not to list it, so only the domain is found.
Once the domain works, turn off or replace the GitHub Pages copy, so there is one site.

---

## Site One — "The Continuous Line"

**Idea.** The gut is one continuous passage from mouth to colon. A single drawn
line is the site's spine: on the homepage it runs through four stops (oesophagus,
stomach, small bowel, colon) and is inked in as you scroll, with a travelling
bead for the endoscope tip. The liver and bile ducts leave the line as an off
shoot. Service and condition pages carry a small copy of the same line, with the
part they concern lit up.

**Palette.**

| Role | Green (`site-one/`) | Blue (`site-one-blue/`) |
|---|---|---|
| Paper | `#F1F4F0` | `#F1F5F9` |
| Ink | `#0E211A` | `#0B1E33` |
| Brand | `#0E6B56` | `#0F5C9E` |
| Deep bands | `#062B23` | `#07233D` |
| Warm accent | `#C0761E` | `#C77A17` |

**Type.** Newsreader (editorial serif) for display, Instrument Sans for text.

**Hero (blue).** Dr. Firoz's portrait is a cut out with no frame or backdrop,
made from his headshot with a background removal model. Its edges are tightened
and cleaned of the old background's colour, so no pale halo shows around the
hair and ears. It sits at the top right of the hero, directly under the header,
and is always shown whole, never cropped: it scales to fit the hero and is never
taller than the screen, so the whole face is visible on a short laptop screen.
Only its lower edge fades into the page, and it drifts slightly sideways with
the pointer. The name tag hangs just below the chest, clear of the face at every
size. On phones the portrait comes first, above the heading.

**Motion.** Preloader with the logo; line by line masked headline reveal; the scroll drawn tract line and its off shoot;
word by word reveal on the passage sentence; counters; magnetic buttons; an
animated film grain over the whole page.

**Navigation.** Services and Conditions & care are dropdowns. Each label links to
its overview page and the arrow beside it opens the list, so both work by hover,
click, touch and keyboard (Escape closes). On phones they expand inside the full
screen menu.

## Site Two — "The Aperture"

**Idea.** The view down an endoscope. The homepage hero is a live `<canvas>`
light tunnel — concentric rings receding into the dark toward a glow, drifting
toward your cursor. Dark rooms are interleaved with clinical light rooms so the
reading sections stay easy on the eyes.

**Palette.** Abyss `#04161B`, deep teal `#072A33`, luminous mint `#6FE0C0`,
amber `#FFB45E`, clinical light `#F3F7F6`.

**Type.** Archivo (tight, engineered grotesque) for display, IBM Plex Sans for
text.

**Motion.** 0–100 counter preloader with an opening iris; canvas tunnel plus a
cursor tracked spotlight; a pinned four step procedure sequence where the image
cross fades as each step becomes active; text that decodes from scrambled
characters; tabbed procedures with a sliding underline; a drag scrollable rail
of work locations; ticker, counters, magnetic buttons, difference blend cursor.

---

## Content

Clinical and biographical copy comes from Dr. Firoz's own about page: education
(Istanbul University → University of Nairobi → University of the Witwatersrand),
practice since 2005, advanced diagnostic and therapeutic endoscopy, visits to all
major Mombasa hospitals, consultations at the Aga Khan Hospital, honorary lecturer
on the ECSACOP postgraduate programme, the three society memberships, the five
conditions, and the Suite 5 location. Consulting hours are from the amendments
document: Monday to Friday, 9:00am to 5:00pm, and Saturday, 9:00am to 12:30pm.

**Service pages.** The five service pages use the clinic's own copy, supplied as
Word documents on 3 November 2026: endoscopy and colonoscopy, capsule endoscopy,
oesophageal pH and impedance studies, FibroScan, and point of care ultrasound for
the liver. The wording is the client's, edited only for house style: hyphens and
dashes rewritten (non-invasive → noninvasive, point-of-care → point of care,
5–15 minutes → 5 to 15 minutes) and "Mombasa Hospital" written as The Mombasa
Hospital. The endoscopy document had three sections pasted after its closing
call to action; they sit back under the parts they belong to. Each page's
closing band uses the document's own call to action. Consultation is no longer
a service page: it is the booking page, under Consultation in the menu.

On the blue site each service page opens on a short summary, and a **Read more**
button below it shows the rest (the client's request, 25 December 2026). The
whole text is in the HTML, inside `<div class="more">`, and `js/main.js` closes
it when the page loads. To change what shows first, move that opening tag.

**Needs Dr. Firoz's approval before going live:** the five condition pages. They
are standard, non controversial patient information, written for this site
rather than supplied.

**Telephone.** 0719 669 425 and 0733 485 209, from the client's FibroScan
document, replace the old placeholder everywhere. The same document gives the
location as the Consultants Clinic, Suite 5, which the footer and contact page
now use.

**Email.** gastromombasa@gmail.com, on every page of the blue site.

**Photographs (blue).** The clinic's own photographs, supplied on 25 November
2026, are in `assets/img/` with descriptive names (`firoz-portrait.jpg`,
`endoscopy-team.jpg`, `theatre-greens.jpg` and so on); the hero uses
`firoz-cutout.webp`. The originals are kept in `Client photos/`, which git
ignores. The two original photographs of a member of the clinic team at the
FibroScan machine were removed at the client's request (28 November 2026) and
are not used.

A second set, supplied on 21 December 2026, is kept in `Images/`, which git
also ignores: one picture per service and two team photographs. The service
pictures (`service-*.jpg`) head the five service pages and their cards on the
services page; the endoscopy and liver ultrasound pictures also illustrate the
Therapeutic endoscopy and Liver assessment cards on the conditions page. Two
more, supplied on 24 December 2026, illustrate the Gastroscopy and Colonoscopy
cards there (`proc-gastroscopy.jpg`, `proc-colonoscopy.jpg`). The
FibroScan picture is a retouched version of one of the photographs removed in
November, supplied again for that page. The full team photograph
(`team-full.jpg`) opens the gallery on the About page in a row of its own, the
full width of the page and uncropped. Below it, the operating theatre and
Gastroenterology Society of Kenya photographs sit side by side at the same
size, above three square pictures. The core team
photograph (`team-core.jpg`) has not been used since 25 December 2026, when the
client asked for it to come off the homepage and the consultation page; the file
is still in `assets/img/`.

Every picture on the blue site is now one the client supplied. The generated
images made for the early drafts are no longer used; their files are still in
`assets/img/` and can be deleted. Tall photographs in wide frames are anchored
to the top with `object-position`, so heads are never cut off.

**Second amendments (blue, 14 December 2026).** The hero portrait is a little
smaller, with cleaner edges. The homepage symptoms section and the Common
conditions list have no pictures, and their text runs the full width; the
condition names are larger and bolder. The condition pages have no photograph:
the text takes the width, with the brochure slot in a slim column beside it
(below it on phones). "One continuous passage" on the homepage and "A plan you
leave with" on the consultation page were given new pictures in this round; on
25 December 2026 the client asked for both to come off, so their text now runs
the full width too. **Still to do:** the three photographs under "What the rooms
actually look like" on the consultation page are to be replaced with photographs
of the office, which the client is sending.

**Placeholders to replace:**

- The street address on the contact page, "off Mama Ngina Drive", comes from public
  directories and matches the map pin. Confirm it with the clinic.

**Brochures.** Each condition page has a dashed "Patient brochure" slot, ready for
the PDFs when they arrive. Put the file in `assets/brochures/` and replace the
`<div class="brochure">` on that page with:

```html
<a class="brochure" href="assets/brochures/peptic-ulcers.pdf" download>
  <svg viewBox="0 0 24 30" aria-hidden="true"><path d="M3 2.5h12l6 6v19H3z"/><path d="M15 2.5v6h6M8 15h8M8 20h8"/></svg>
  <div><b>Patient brochure</b><span>Download the PDF</span></div>
</a>
```

The solid border and hover state come from `a.brochure` in the stylesheet. If a
brochure will not exist for launch, delete the slot.

**Punctuation:** the visible copy contains no dashes of any kind. Em dashes, en
dashes and hyphens have all been rewritten out, so sentences use commas, colons
and full stops instead. Keep to this in new copy.

**Deliberately omitted:** patient testimonials and treatment statistics. Both
would have had to be invented, and invented patient reviews on a medical site
are a liability. Add real ones with consent when they exist.

## Notes for build-out

- **Forms (blue).** The consultation form and the contact page form send to
  gastromombasa@gmail.com through FormSubmit (formsubmit.co), a free form relay,
  so nothing runs on a server of ours. The first message sent from the live site
  makes FormSubmit email that inbox an "Activate Form" link; nothing is delivered
  until someone clicks it, and until then the page shows its "did not send"
  message. Patient names and telephone numbers pass through FormSubmit on the way.
  A hidden honeypot field turns away simple spam robots. The green version's form
  is still a demonstration that sends nothing.
  FormSubmit says it keeps messages sent before activation for 30 days and delivers them
  once the link is clicked. On 30 December 2026 it was unreachable several times, and once
  took 23 seconds to answer. The page waits 45 seconds, then says the message did not send
  and offers an email with the details already typed. The reason is in the browser console.
- **Without the script (blue).** `js/boot.js` marks the page as scripted before the first
  paint. If `main.js` fails or takes over four seconds, everything shows without animation.
- The contact page embeds a Google map, which loads from Google when the map
  scrolls into view. A plain link to Google Maps sits beside it.
- The sites respect `prefers-reduced-motion` and keep visible keyboard focus.
- Generated photography is cropped from the supplied image sheets into
  `assets/img/`. `site-two/assets/img/portrait-corridor.jpg` still shows a coat badge reading
  "DR. M. KHAN", which has been cropped out of Site One only.
