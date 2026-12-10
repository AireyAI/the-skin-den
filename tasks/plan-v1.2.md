# The Skin Den v1.2: Rachel's feedback (copy and layout tightening)

Status: **awaiting Kyle's approval.** No code has changed.
Date: 2026-11-05. Builds on the live v1.1 "Gold Spine" design (commit 37678e3). The palette, tokens, fonts, booking links, prices and policy wording are unchanged.

## Structural diff (studio.html)

| Section | Now | Change |
|---|---|---|
| Hero | H1 "Every appointment, tailored to you."; one paragraph; 4-item signature row | **H1 → "Advanced skincare. Personalised treatments. Healthier skin."** Paragraph cut to one line. Signature row removed. Eyebrow kept as "Private clinic · Carlisle". |
| Clinic + "Every skin is different" | Two statements saying the same thing | **Merged into one philosophy statement**, stated once (copy below). Clinic room photo alongside. |
| Meet Rachel | 8 paragraphs (~190 words); "Meet Rachel" appears 3×; "1:1" badge; 4 credentials; "Ready to get started?" block | Asymmetric split: portrait and ~75-word bio (−60%). One heading. 3 credentials ("Personalised Plans" dropped as repetition). One Book button. The duplicate "leave it up to Rachel" line is removed. |
| Treatments | 2 headings and 2 intros; descriptions of 2–4 sentences | One heading ("Treatments & prices"), no intro. **Each description cut to 1–2 sentences.** Prices stay high-contrast and right-aligned. Each tab leads with a real photo, and before/afters sit on the treatment they belong to (mapping below). Injectable and course notes stay word-for-word. |
| Real skin. Real results. | Standalone 8-photo gallery | **Deleted.** An `id="before-afters"` stays on the treatments section so old links still land. The lightbox is reused from treatment rows. |
| Booking | "Ready to start your skin journey?" + "Not sure where to begin? Leave it up to Rachel." + eyebrow + "Choose how to book" | One heading, "Book a consultation", and one line. The eyebrow is cut. Policy tiers and wording are unchanged. |
| Reviews | 3 quotes in small cards; **one was drafted by us, one has a placeholder name** | Becomes a focal band of large serif pull-quotes on the warm cream background. **Only real reviews** (below). Each is labelled with its treatment. No stars or "verified" badges: there is no rating source (Rachel's Facebook page shows "Not yet rated"). |
| JSON-LD | Long treatment descriptions | Synced to the new short descriptions. Names and prices unchanged. |
| Splash, OG/meta | "Every appointment, tailored to you." | **Unchanged by default** (see decision 3). |

## Proposed copy (all trimmed from Rachel's own wording; no new claims)

**Hero sub-line:** One-to-one skin treatments in Carlisle with acne specialist Rachel.

**Philosophy (stated once):** *Every treatment starts with your skin.* Each appointment begins with a thorough skin analysis in a calm, private one-to-one space. From there, Rachel builds a plan around what your skin needs.

**Meet Rachel (~75 words):**
> I’m Rachel, a VTCT-qualified, fully insured skincare practitioner and acne specialist based in Carlisle.
> I created The Skin Den for people who feel overwhelmed, confused or stuck with their skin. Whether it’s acne, congestion, dehydration, pigmentation or ageing, I take the time to understand your skin and what you want to achieve.
> My goal is simple: to help you understand your skin, feel confident in it and work towards healthier skin.

**Treatments** (names and prices unchanged):

*Facials*
- Skin Consultation & Advanced Facial £60: Your first appointment. An in-depth skin consultation and advanced facial, with a tailored home-care plan.
- Advanced Facial £50: A results-focused facial for dehydration, congestion, dullness, sensitivity and uneven texture.
- Advanced Facial & Dermaplaning £60: An advanced facial with dermaplaning to remove dead skin and peach fuzz, for smoother, brighter skin.
- Acne Consultation & Treatment £70: A specialist appointment for acne, breakouts or congestion, with a targeted treatment chosen for your skin.
- Leave It Up To Rachel (Treatment Dependent): Not sure what to book? Rachel assesses your skin on the day and chooses the right treatment.

*Advanced*
- Fusion Facial with Electroporation £60: Electroporation helps infuse targeted serums for hydration, radiance and overall skin health.
- Microneedling £80: Stimulates collagen to improve uneven texture, scarring, fine lines and overall skin quality.
- Microneedling × Polynucleotides £115: Microneedling paired with polynucleotides to support repair, especially for texture and scarring.
- Chemical Peel £65: A peel chosen for your skin to target acne, congestion, pigmentation, dullness or uneven texture.
- BioRePeel £70: A bio-stimulating peel that refreshes texture, tone and radiance.
- BioRePeel × Dermaplaning £80: Dermaplaning followed by BioRePeel for smoother, more luminous skin.
- Hydradermabrasion Facial £55: A deep-cleansing facial that exfoliates and hydrates, leaving skin clean, smooth and refreshed.

*Skin Boosters*
- Seventy Hyal £100: A hyaluronic acid booster for deep hydration, glow and suppleness.
- Revs Pro 32 £135: An advanced hyaluronic acid booster supporting hydration, elasticity and firmness.
- Ejal 40 £140: A bio-revitalising injectable for hydration, elasticity and firmer-looking skin.
- Profhilo £200: A bio-remodelling injectable that deeply hydrates and improves firmness and elasticity.

*Polynucleotides*
- Vitaran Eyes £120: A polynucleotide treatment for the delicate eye area, supporting regeneration, hydration and elasticity.

**Booking line:** Message Rachel on WhatsApp for the quickest reply, or check live availability online.

## Reviews (real sources only; words unchanged, punctuation tidied)
1. **Louise T.** · Advanced Facial (Facebook recommendation, already live): "Absolutely loved my facial. I felt so relaxed throughout, my skin was glowing afterwards…"
2. **Alex D.** · Chemical Peel (Facebook recommendation, `scrape/highlights/story_03.png`). **Replaces the drafted "Emma R." quote.** "Rachel explains everything that she is doing and discusses what your skin goals are… I have now done 2 chemical peels and my skin is the clearest it has been in years."
3. **BioRePeel & Dermaplaning client** (iMessage, `story_30.png`), replacing "Sarah M.". "Never usually get facials but my skin’s been quite dry and patchy lately… after my BioRePeel and dermaplaning my skin feels hydrated for the first time and I’m glowing!"

   The existing anonymous chemical-peel quote moves to an alternate.

## Photo → treatment mapping
Only clear matches are used. All source photos are ~414px Facebook thumbnails, so images display at ≤ 320px and never full-bleed.
- Facials tab lead: steamer/clinic photo (#21).
- Advanced Facial & Dermaplaning: dermaplaning in action (#53).
- Acne Consultation & Treatment: before/afters #91, #93 and #101 (lightbox).
- Advanced tab lead: peel application (#8), next to Chemical Peel.
- Skin Boosters and Polynucleotides: no image (nothing clearly matches), so text only.

## Decisions for Kyle
1. **Reviews:** use the three real reviews above, with first name + initial for public Facebook recommendations and treatment-only for private messages. *(default: yes; Rachel should confirm permission)*
2. **Photo mapping above:** *(default: yes; Rachel should confirm which treatment each before/after came from)*
3. **Splash page and social-share text:** keep "Every appointment, tailored to you." *(default)*, or switch to the new headline.
4. **Ship:** build locally, verify at 375/768/1280, then push live as with v1.1 *(default)*, or stop at the local preview.

## Verification
- Prices, names and policy wording are diffed against current; every `href` is preserved.
- No broken image paths, no orphaned CSS from the deleted section, no horizontal scroll, and CLS checked at 375/768/1280.
- Accessibility checks and keyboard checks of the tabs and lightbox.
