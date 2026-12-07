# Decision record

Earlier decisions remain in `docs/adr/`.

## ADR-004: Preserve page text during SEO heading changes

- Date: 2026-12-02
- Status: accepted
- Scope: `src/content.ts`, `src/App.tsx`, `studio/schema.ts`.
- Decision: Sanity stores an optional `subheading` for About and Contact.
- Why: The SEO instructions require new H1 headings while preserving the previous headings and existing text.
- Effect: About renders the subheading as H2. Contact renders it as an introductory paragraph. Existing fields remain unchanged.

Search titles, descriptions, and page text remain in Sanity, as required by the SEO instructions.

## ADR-005: Generate SEO data and Impressum with public HTML

- Date: 2026-12-02
- Status: accepted
- Scope: `scripts/content.ts`, `scripts/prerender.tsx`, `src/seo.ts`, `src/content.ts`, `src/SiteNavigation.tsx`.
- Decision: Generate structured data and metadata during the build. Add Impressum as a static public route outside Sanity's page documents.
- Why: The SEO instructions require metadata before JavaScript runs. They also supply fixed Impressum text and exclude it from the menu.
- Effect: The generated sitemap uses the public routes. Client navigation updates metadata and the About person entry.

Omit schema properties marked `[UPISATI]` because their values have not been supplied.
Omit `streetAddress` because the instructions require confirmation of the public Google profile address.
Use the supplied business details and the existing logo path.

Each page embeds the complete published content snapshot and shares the header and footer.
Its modification date uses the latest Sanity update or website source change.
Clean builds use the latest source commit date. Uncommitted source changes use the build date.
Git must be available during the build to read these dates.

## ADR-006: Request responsive image variants without changing image content

- Date: 2026-12-02
- Status: accepted
- Scope: `src/content.ts`, `src/App.tsx`, `src/blog.ts`, `scripts/content.ts`, `public/images/`.
- Decision: Use Sanity image dimensions and format parameters. Supply local WebP variants at 480, 800, 1200, and 1800 pixels where available.
- Why: The SEO instructions require image dimensions, responsive formats, and priority loading for the first large photograph.
- Effect: The first large photograph loads eagerly. Later photographs load lazily. Existing crops, captions, and alt text remain.

Widths cover mobile and desktop image slots without enlarging local originals.
The 1800-pixel variant applies only to the 1800-pixel hero original.
Sanity variants stop at the original width or 1800 pixels.
Local dimensions come from the existing image files.
Missing or inaccurate alt text must be corrected in Sanity's `photo.alt` field.

## ADR-007: Restore saved analytics consent before Tag Manager

- Date: 2026-12-02
- Status: accepted
- Scope: `index.html`, `src/CookieConsent.tsx`, `src/App.tsx`, `scripts/prerender.tsx`, `src/styles.css`.
- Decision: Deny all supplied consent categories by default. Restore the saved analytics choice before loading the supplied Tag Manager container.
- Why: The SEO instructions require opt-in analytics, remembered choices, and controls for withdrawing consent.
- Effect: Local storage holds `neurozone.analytics-consent` as `granted` or `denied`. Footer settings reopen equally prominent accept and reject controls.

The storage key identifies this website's analytics choice. Invalid or unavailable storage leaves default consent denied and shows the banner.
The instructions specify no expiry for the saved choice.
Container `GTM-WZMZQQDC` comes from the SEO instructions.
Other consent categories remain denied after acceptance.

Hash executable inline scripts during the build instead of permitting all inline scripts.
Allow the supplied Google and existing Cloudflare script, image, and connection origins.
Check the 2000-character header line limit required by Cloudflare Pages.
Apply `X-Frame-Options: SAMEORIGIN` to public pages.
Remove that header from `/preview/*` so the existing Sanity preview can remain embedded.
The existing CSP ancestor restrictions continue to protect previews.

Cloudflare documents header removal and line limits in its [Pages headers reference](https://developers.cloudflare.com/pages/configuration/headers/).

## ADR-008: Keep direct contact available on every page

- Date: 2026-12-02
- Status: accepted
- Scope: `src/App.tsx`, `src/ContactForm.tsx`, `src/styles.css`.
- Decision: Add fixed phone and WhatsApp buttons using the supplied number. Use `bobath` and `pnf` for service query values.
- Why: The SEO instructions require visible mobile contact buttons and stable service links without changing service text.
- Effect: Contact prefill recognizes both identifiers and still accepts existing service names. The footer includes the supplied area and telephone line.

The consent banner sits above mobile contact buttons so both controls remain reachable.
Remove the supplied obsolete form notice. Keep the existing submission and preview restrictions.

## ADR-009: Store the nine SEO pages in Sanity

- Date: 2026-12-07
- Status: accepted
- Scope: `studio/`, `src/landing-pages.ts`, `scripts/seo-round-two.ts`, `scripts/import-seo-round-two.ts`.
- Decision: Give each landing page a fixed URL and a fixed Sanity document ID. Store the copy as editable Portable Text.
- Why: Editors must be able to update the copy. Existing links and page addresses must stay valid.
- Effect: The import script converts the approved copy. It backs up the affected documents and checks revisions before it applies changes.

Store the coverage block on Kontakt. Naslovna and the city service metadata use the same place names.
Keep the original plain text for documents that predate the rich text fields.

## ADR-010: Build landing page HTML and metadata together

- Date: 2026-12-07
- Status: accepted
- Scope: `src/LandingPage.tsx`, `src/SiteNavigation.tsx`, `src/seo.ts`, `scripts/content.ts`, `scripts/prerender.tsx`.
- Decision: Generate navigation, breadcrumbs, search metadata, and sitemap entries from the same page definitions.
- Why: The first HTML response must contain the page and its links. Visible breadcrumbs must match structured data.
- Effect: A published build requires all nine Sanity documents. The author byline and page metadata use the same content date.

Use `usluga=neuroloska` to fill the contact message for neurological rehabilitation.

## ADR-011: Use native controls for the third SEO round

- Date: 2026-12-07
- Status: accepted
- Scope: `src/App.tsx`, `src/LandingPage.tsx`, `src/landing-pages.ts`, `src/styles.css`.
- Decision: Keep button state in the header. Enable pointer hover on desktop with a fine pointer.
- Decision: Use native details for questions. Enable them in the route definition for Česta pitanja.
- Decision: Put one link in each service card heading. Extend its click area over the card.
- Why: The controls must work with a mouse, keyboard, and touch. The build must include every answer and link.
- Effect: The footer uses one column on mobile, two on tablets, and five on desktop.

## ADR-012: Split About paragraphs and keep the release sitemap

- Date: 2026-12-07
- Status: accepted
- Scope: `scripts/update-about-paragraphs.ts`, `scripts/split-about-paragraphs.ts`, `scripts/prerender.tsx`, `scripts/sitemap-release.json`.
- Decision: Back up the published About document and any draft before applying the paragraph split.
- Decision: Keep the live sitemap date for the approved release content and source commit.
- Why: The release changes layout and paragraph breaks. The brief requires the sitemap to stay identical.
- Effect: Later source commits or different content restore the normal date calculation.
