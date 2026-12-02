# SEO changes

All repository changes for tasks 1–4 are implemented on `seo-postojeca-stranica`.
Sanity edits remain manual under instruction 5. Cloudflare account changes remain manual under task 5.
No production deployment, commit, push, or pull request was made.
Existing local changes outside this task remain untouched.

The current build still contains Sanity's published titles and text.
The supplied replacements will appear after the listed Sanity edits are published and the website is rebuilt.
Sharing images remain omitted because their URLs were not supplied.

## Step 1: Titles, descriptions, and headings

Branch: `seo-postojeca-stranica`.

The following files add support for preserving previous headings:

- `src/content.ts`: accepts the optional `subheading` field.
- `studio/schema.ts`: exposes this field on About and Contact.
- `src/App.tsx`: renders About's subheading as H2 and Contact's subheading as a paragraph.
- `docs/adr.md`: records the content decision.

The new field is optional. Existing published content keeps its current appearance until the Sanity edits are published.

### Required Sanity edits

Deploy the updated Studio before editing the new `subheading` fields.
Publish all four documents after editing their fields.
Rebuild the website after publication to include the new values in its HTML.
These edits remain manual, as required by instruction 5 of the SEO document.

#### Naslovna: document `home`, type `homePage`

- `title`: `Fizioterapija u kući, Đakovo i Osijek | Neurozone`
- `description`: `Fizioterapeut dolazi u Vaš dom u Đakovu, Osijeku i okolici. Fizikalna terapija i neurološka rehabilitacija nakon moždanog udara, Bobath i PNF.`
- `heading`: `Fizioterapija i neurološka rehabilitacija u kući`
- `intro`: `Stručna procjena i individualno prilagođena rehabilitacija u udobnosti Vašeg doma u Đakovu, Osijeku i okolici`

#### O meni: document `about`, type `aboutPage`

- `title`: `Zvonimir Novoselić, fizioterapeut | Neurozone`
- `description`: `Zvonimir Novoselić, prvostupnik fizioterapije s Bobath i PNF edukacijom. Fizikalna terapija i neurološka rehabilitacija u kući u Đakovu i Osijeku.`
- `heading`: `Zvonimir Novoselić, fizioterapeut`
- `subheading`: `Kako je nastao Neurozone?`

Keep the existing `intro`, `sectionHeading`, and `body` fields.

#### Usluge: document `services`, type `servicesPage`

- `title`: `Usluge: neurološka rehabilitacija, Bobath i PNF | Neurozone`
- `description`: `Fizikalna terapija i neurološka rehabilitacija, Bobath i PNF terapija u Vašem domu, u Đakovu, Osijeku i okolici. Pogledajte usluge i pošaljite upit.`
- `heading`: `Usluge fizioterapije u kući`

Keep all service names, descriptions, and other page text.

#### Kontakt: document `contact`, type `contactPage`

- `title`: `Kontakt i naručivanje, Đakovo i Osijek | Neurozone`
- `description`: `Nazovite ili pošaljite poruku na WhatsApp 095 593 1871 i dogovorite dolazak fizioterapeuta u Đakovu, Osijeku ili okolici.`
- `heading`: `Kontakt i naručivanje`
- `subheading`: `Prvi korak prema rehabilitaciji počinje razgovorom.`

Keep the existing `intro` and other page text.

### Validation

- `npm run check`: passed.
- `npm test`: all 28 tests passed.
- `npm run build`: passed using published Sanity content.
- `npm run studio:build`: passed.
- `node --import tsx --test tests/build.check.ts`: all six build checks passed.
- Server rendering with supplied heading values preserved one H1, both previous headings, and existing introductory text.
- `git diff --check`: passed.

The first build attempt could not reach Sanity inside the sandbox. The approved network-enabled build passed.

New metadata cannot appear in the production build until the Sanity edits are published and the website is rebuilt.
No Sanity content, production deployment, or commit was made during this step.

## Task 2: Technical changes

- Shared JSON-LD now describes Physiotherapy and WebSite. About also includes Person.
- Existing logo path verified: `/images/neurozone-logo.svg`.
- Titles, descriptions, canonical URLs, OG tags, and JSON-LD appear in generated HTML.
- OG title and description use each page's published title and description.
- OG URL matches canonical. OG type is `website`; locale is `hr_HR`.
- The sitemap uses the public routes and published blog posts, including Impressum.
- Every sitemap entry includes `lastmod` from the latest published content or source change.
- `robots.txt` contains the exact requested exclusions and sitemap URL.
- Local photographs have WebP variants at 480, 800, and 1200 pixels. The hero also has an 1800-pixel variant.
- Sanity photographs request `w`, `auto=format`, and `fit=max`.
- Photographs include dimensions, responsive sources, and sizes. The first large image has high fetch priority and eager loading.
- Later photographs use lazy loading. Existing photo descriptions remain in Sanity.
- Fixed phone and WhatsApp buttons appear on every page, including mobile.
- The footer contains the supplied service area, telephone line, and Impressum link.
- Bobath and PNF links use `?usluga=bobath` and `?usluga=pnf`.
- Contact prefill recognizes both identifiers and still accepts older service-name values.
- Service names and descriptions remain unchanged.
- The obsolete public form notice was removed. Submission restrictions remain unchanged.
- The 404 title is `Stranica nije pronađena — Neurozone`; noindex remains.
- Public pages receive `X-Frame-Options: SAMEORIGIN` through generated headers.
- `/preview/*` removes that header so Sanity previews remain usable under their existing CSP restrictions.

## Task 3: Impressum

`/impressum/` contains the supplied title, description, H1, business details, and privacy link.
It appears in the footer and sitemap. It does not appear in the main menu.
Direct loads and client navigation both support the route.

## Task 4: Tag Manager and cookies

- Every HTML template includes default denied consent before Tag Manager `GTM-WZMZQQDC`.
- A valid saved analytics choice is restored immediately after default consent, before Tag Manager.
- The banner uses the supplied text and equally prominent accept and reject buttons.
- Choices persist in local storage as `neurozone.analytics-consent`.
- Footer settings reopen the banner. Rejection updates analytics consent to `denied`.
- Inline scripts use generated SHA-256 CSP hashes. Script permissions no longer use `unsafe-inline`.
- CSP permits the specified Google script, image, and connection origins.
- Existing Cloudflare Turnstile permissions remain.

### Required privacy edit in Sanity

Document: `contact`, type `contactPage`. Field: `privacy`.
The client must confirm the proposed paragraph, as stated in the SEO document.
After confirmation, add this exact paragraph to the existing privacy text:

> Kolačići. Uz Vašu privolu stranica koristi Google Analytics 4 tvrtke Google Ireland Limited za statistiku posjeta. Kolačići `_ga` i `_ga_[ID]` razlikuju posjetitelje i čuvaju se do dvije godine. Bez privole se ne postavljaju. Privolu možete povući u svakom trenutku preko poveznice „Postavke kolačića“ u podnožju.

Publish the document and rebuild the website after this edit.

## Omitted values

Instruction 8 requires omission of every `[UPISATI]` value.

- Practice `image`: sharing-image URL missing.
- Practice `sameAs`: Instagram, Facebook, and Google profile URLs marked for later input.
- Person `image`: approved photograph URL marked for later input.
- `og:image`: Swipe must supply the 1200 × 630 image and URL.
- Schema `streetAddress`: public Google profile address has not been confirmed.

No placeholder markers appear in built HTML or JSON-LD.
No links were added to the three future therapy routes.

## Changed files

- `index.html`: default consent, stored choice restoration, and Tag Manager.
- `scripts/content.ts`: image dimensions and Sanity modification dates.
- `scripts/prerender.tsx`: metadata, JSON-LD, Impressum build, sitemap, robots, 404 title, and security headers.
- `src/App.tsx`: preserved headings, responsive photographs, Impressum, footer, and direct contact controls.
- `src/CookieConsent.tsx`: consent banner and stored choice controls.
- `src/ContactForm.tsx`: service identifier recognition and obsolete notice removal.
- `src/SiteNavigation.tsx`: Impressum navigation, metadata, structured data, and 404 title.
- `src/blog.ts`: image dimension queries and update timestamp type.
- `src/main.tsx`: Impressum routing inside the existing Studio preview.
- `src/content.ts`: static Impressum route, optional subheadings, image URLs, and dimensions.
- `src/seo.ts`: shared structured data.
- `src/styles.css`: Impressum, consent banner, footer settings, and fixed contact controls.
- `studio/schema.ts`: optional subheading fields.
- `tests/seo.test.ts`: headings, Impressum, service links, image variants, consent order, consent controls, and form prefill checks.
- `tests/build.check.ts`: generated metadata, schema, image, header, sitemap, robots, and 404 checks.
- `tests/navigation.test.ts`: expected OG type updated to the requested `website` value.
- `tests/content.test.ts`: route test name updated for the expanded public routes.
- `public/images/*-{480,800,1200,1800}.webp`: ten variants of the three existing local photographs.
- `docs/adr.md`: records the decisions required by the coding skill.
- `docs/SEO-REPORT.md`: this report and manual handoff.

Generated output in `dist/` and `src/generated/` remains ignored by git.

## Browser checks

Local browser checks used the actual built HTML and its generated CSP header.
Tracking requests were blocked during checks. Live Google collection was not tested.

- Desktop: 1440 × 1000. Mobile: 390 × 844.
- No horizontal overflow or overlapping consent and contact controls.
- Consent defaults to denied, persists after acceptance, restores before Tag Manager, and returns to denied after rejection.
- Both service identifiers prefill the contact form correctly.
- No JavaScript exceptions or CSP violations occurred.
- Screenshots were inspected at both sizes.

Evidence: `output/seo-2026-12-02/browser-checks.json` and `impressum-{390,1440}.png` in the same directory.

## Original project checklist

- [x] Website build passes.
- [ ] Supplied titles, descriptions, and headings on the four existing pages: pending the manual Sanity edits above.
- [x] All five requested routes have one H1 and generated metadata from their current content.
- [ ] New homepage introduction: pending the manual Sanity edit above.
- [x] JSON-LD parses as JSON and contains no placeholder markers.
- [x] Sitemap includes Impressum and modification dates; robots contains the requested text.
- [x] Default consent precedes restoration and Tag Manager in each generated head.
- [x] No future therapy links were added; service descriptions remain unchanged.
- [x] The obsolete contact form notice is absent from the component and generated HTML.

OG sharing images remain pending Swipe's missing image URL, as required by instruction 8.

## Task 5: Cloudflare account changes

The developer must make these account changes manually, as assigned by the SEO document:

1. Disable Email Address Obfuscation under Security → Settings. Keep the existing mailto links.
2. Confirm AI bot blocking is disabled.
3. Enable Crawler Hints.
4. Set HSTS under SSL/TLS → Edge Certificates to six months without preload.
5. Add the Search Console DNS TXT value when Swipe supplies it.

The code generates the requested CSP and X-Frame-Options headers. Account settings were not changed.
Cloudflare documents header removal and line limits in its [Pages headers reference](https://developers.cloudflare.com/pages/configuration/headers/).

## Checks after publication

The developer and Swipe must complete the original post-publication checklist:

- Compare production page source with the final build after Sanity edits.
- Run Rich Results Test and Schema Markup Validator.
- Verify the live container and consent transitions with Tag Assistant.
- Test phone and WhatsApp links on a real phone and reach Impressum from the footer.
- Confirm mobile LCP is no worse than the supplied 2.8-second baseline.
- Check for 4xx responses and duplicate titles with Screaming Frog.
- Confirm existing design and text remain correct.
