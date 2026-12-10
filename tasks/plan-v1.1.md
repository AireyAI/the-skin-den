# The Skin Den v1.1 visual refresh: plan

Status: **awaiting Kyle's approval.** Nothing in the public site has changed yet.
Date: 2026-11-04

## Goal
Make the public site cleaner, more current and more professional without changing what it is. Content, sections, anchors, prices, policy wording, real photography, palette, fonts and the WhatsApp → Clockwork booking path all stay. Work stays local; nothing is committed, pushed or deployed until Kyle approves it.

Out of scope: `account/`, `admin/`, `platform-api/`, payments, Apple sign-in, DNS and deployment.

## Evidence
- Baseline screenshots: `temporary screenshots/baseline-2026-11-04/` (375 / 768 / 1280).
- Mockup and screenshots: `temporary screenshots/refresh-mockup/` (`studio-refresh.html`, `mock-*.png`).
- Designer audit (P1):
  - Both videos are Kling AI clips, confirmed from their metadata, but the page labels them as Rachel's own room.
  - Animations ignore reduced motion.
  - The cookie card covers the hero headline and buttons.
  - The focus ring fails contrast (2.3:1).
  - The mobile drawer doesn't move or trap focus.
  - Italic text is faked by the browser, because the font request has no italic axis.
  - "Leave It Up To Rachel" wraps onto four lines at 375.
- Research: a calm-luxury reference (Aman) and two UK clinics, inspected first viewport only. Aesop was blocked. It informs the direction below; no content or branding is copied.

## Direction: "Gold Spine"
The direction is taken from Rachel's own Instagram price list: a gold spine down the side of a plain sheet.
- **Type:** one five-step scale. Fraunces 400 for headings, Inter 17–18px for body, and one uppercase label style. The italic accent appears in the hero only.
- **Rhythm and colour:** one section unit (64 → 112px). Ivory and cream bands alternate, and no two charcoal sections sit back to back. The grain overlay goes.
- **Components:**
  - Charcoal primary pill, outline secondary, underlined text link.
  - Treatments as a price-list sheet with tabbed categories.
  - Mobile bottom bar holding "Book a consultation" and WhatsApp, replacing the two floating buttons.
  - Slim cookie bar.
- **Motion:** CSS only. GSAP, parallax, tilt, magnetic buttons, split text, the page fade and scroll reveals all go. Transitions run 150–320ms, and reduced motion is respected. The one signature moment is the splash plaque entrance.
- **Accessibility:** #6F5938 focus ring, real italic font, 44px targets, drawer focus trap, full ARIA for the tabs, captions visible without hover.

## Slices
Each slice leaves the site working and gets `node preview-safe.mjs` plus 375/1280 screenshots.
0. **CSS delivery.** Default: keep CSS inline per page. A shared `site.css` would only appear in `preview-safe` once tracked by git.
1. **Fonts and tokens.** Add the italic axis and trim font weights on all public pages. Add tokens to `tokens.css` (additions only). Global `:focus-visible` fix.
2. **Remove the motion layer.**
   - In `studio.html`: the GSAP CDN tags, `animations.js` include, body fade, grain overlay and scroll-progress bar.
   - In `index.html`: the prefetch line.
3. **Nav, drawer and shared components.**
   - Shared nav, drawer, footer and button/label/link components; keep the `#burger` and `#mobile-drawer` ids.
   - Drawer focus fix.
   - Mobile bottom bar replaces `.mobile-book-fab` and the mobile WhatsApp button.
4. **Hero.**
   - Two-column layout with the real `fb_cover` crop (WebP), per decision D1.
   - Restyle the cookie bar, keeping `#cookie` and the `tsd-cookie-consent` key.
5. **Clinic and About.** Clinic and paths share one band. About gets a sticky portrait with the badge inside the frame and a credentials list.
6. **Treatments.** Price-list sheet and ARIA tabs. Keep `#treatment-menu`; remove the forced `<br>`s in treatment names. Names and prices stay exactly as they are.
7. **Before & afters.** Even grid with captions always visible. Lightbox focus handling. Keep `#gallery`, `#lightbox` and the image arrays.
8. **Booking, reviews and footer.**
   - WhatsApp primary, Clockwork secondary, account and call as text links.
   - Keep the booking ids and the real `wa.me`, Clockwork, `tel:` and `/account/` links.
   - Reviews become three serif quotes.
9. **Other pages.** `faq.html`, `policy.html` and `404.html` get the shared nav (with Book) and footer; policy reuses the booking tier component.
10. **Splash (`index.html`).**
    - Media per D1; 500ms plaque entrance with Enter visible within 600ms.
    - Skip intro stays.
    - No global key hijack, no blur on exit, sound toggle per D6.
11. **Clean-up and checks.**
    - Remove dead CSS; delete files only per D8.
    - Check 375/768/1280, keyboard, reduced motion, contrast and horizontal scroll.
    - Run Lighthouse locally; report LCP/CLS/TBT rather than assume them.
    - Show before/after screenshots.

## Decisions for Kyle
The default is used if you don't change it.
1. **AI videos (hero + splash):** replace with the real photo *(default)*, or keep them with a pause button and an honest label.
2. **Cookie bar:** slim bar *(default)*, or remove it, since no analytics script loads on any page.
3. **Clinic photo:** drop it, since it repeats the hero *(default)*, or keep a second crop.
4. **Visual-only changes:**
   - The nav plaque moves to the footer.
   - Review initial avatars are dropped.
   - Decorative arrows come off buttons.
   - Tab labels go from all caps to title case.
   - "View treatments" becomes a text link.
   - Account moves to the bottom of the drawer.

   *(default: yes)*
5. **Copy cuts.** "Meet Rachel" appears three times, the hero signature row repeats the eyebrow, "Carlisle" stands alone, and Treatments has two intros. *(default: keep all copy unchanged)*
6. **Splash sound toggle:** remove it, since neither video has audio *(default: remove)*.
7. **Desktop floating WhatsApp button:** keep *(default)* or drop.
8. **Delete dead files** `consent.js` and `quickbook.js` (not loaded; template leftovers), and `animations.js` after slice 2 *(default: yes)*.
9. **Ask Rachel** for an original clinic photo and full-resolution before/afters. The hero source is a 942px phone screenshot.

## Not verified yet
- The splash, FAQ, policy and 404 pages are specified but not mocked.
- The lightbox and the hero video variant are not mocked.
- iOS Safari, and Lighthouse scores.
