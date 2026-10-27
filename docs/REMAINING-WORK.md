# Remaining work

Status: local implementation accepted as a stopping point by the user. Do not resume implementation, create accounts, purchase services or deploy until requested.

## Latest handoff

The user intends to show Zvone a design-only demo using Cloudflare Pages Direct Upload. `npm run build` was run successfully after that request; upload only `/Users/davidhorvat/Projects/Neurozone/dist`. The assistant has not uploaded or deployed it, and deployment by the user has not been confirmed.

The user understands that this static upload does not include an operational CMS or contact-form delivery and explicitly deferred CMS setup until later. Sanity editor code exists, but no real project/account is connected. Do not mistake the dummy-project Studio build for a working integration.

Suggested next-session prompt: “Read docs/REMAINING-WORK.md and docs/IMPLEMENTATION-CHECKPOINT.md, then continue Neurozone from the handoff. The design-only demo is ready; live CMS and deployment automation are still pending.”

## Completed locally

- Four Croatian pages with placeholder content, responsive layouts and centrally configurable colors.
- Croatian Sanity schemas, service ordering and desktop/mobile draft-preview implementation.
- Static rendering, metadata, placeholder no-index handling and launch guards.
- Contact endpoint with validation, Turnstile and Resend integration code; delivery is not enabled.
- Representative Brave desktop/mobile checks, long/short content checks and draft-navigation checks.
- Ten unit tests and three build regression checks pass. TypeScript, website build and Studio build pass. Studio was built with a dummy project ID, not a connected account.

## 1. Connect the real CMS

- [ ] Create/select Zvonimir's Sanity project; he is the administrator.
- [ ] Configure matching website/Studio project IDs and dataset names.
- [ ] Choose the hosted Studio URL, configure trusted origins and Sanity CORS.
- [ ] Seed the four page documents with authorization; revoke the temporary seed token afterward.
- [ ] Verify real login, Croatian interface, photo uploads, clearing fields and service add/delete/reorder.
- [ ] Verify authenticated previews, including image updates, links and anchor scrolling.
- [ ] Confirm publishing one page leaves other drafts unpublished.
- [ ] Deploy the real Studio, replacing the dummy-project validation build.

## 2. Connect hosting and publication

- [ ] Initialize the Git repository and authorized remote; no repository or commits exist yet.
- [ ] Connect Cloudflare Pages and configure build variables.
- [ ] Set up the Sanity published-content webhook and Cloudflare deploy hook.
- [ ] Verify published revisions reach the website and the Studio deployment status updates.
- [ ] Test failed-build behavior and rollback.
- [ ] Connect `neurozone.hr`, HTTPS and canonical-host redirects, preserving existing email DNS.

## 3. Set up business email and contact delivery

- [ ] Verify current eligibility/terms for the selected Infomaniak free mailbox option; ask before any paid alternative.
- [ ] Set up `info@neurozone.hr` and verify incoming/outgoing mail.
- [ ] Configure Gmail mobile access and provider webmail for desktop.
- [ ] Connect Resend, preferably using a separate sending subdomain; preserve business mailbox records.
- [ ] Configure Turnstile and Cloudflare server-side secrets.
- [ ] Test actual form delivery, Reply-To, spam placement, CAPTCHA failures, provider failures and limits.
- [ ] Review abuse protection and quota monitoring.
- [ ] Enable the form only after real privacy information and delivery checks are complete.

## 4. Prepare actual content

Zvonimir supplies the content; do not invent treatment claims or credentials.

- [ ] Replace lorem ipsum on all four pages, including additional headings and footer text.
- [ ] Supply/approve real photographs, captions and alternative text.
- [ ] Complete phone, WhatsApp, email, address/hours where relevant, and social profile links.
- [ ] Supply the business's actual privacy notice.
- [ ] Review page titles and search descriptions.
- [ ] Clear placeholder flags and set `ALLOW_PLACEHOLDER_CONTENT=false` for launch.

## 5. Finish production validation and handoff

- [ ] Recheck dependency advisories. Last audit: **17 warnings (8 moderate, 9 high)** through Sanity tooling. Compatible fixes did not resolve them; do not blindly force the suggested major-version downgrade.
- [ ] Run `npm run check`, `npm test`, `npm run test:build` and the configured `npm run studio:build`.
- [ ] Test real devices/browsers, keyboard and enlarged-text use, plus long/short content across all layouts. Prior browser checks were representative, not exhaustive.
- [ ] Verify production routes, 404, metadata, sitemap, robots, security headers and preview access/origin behavior.
- [ ] Verify production CMS → build → website publication and end-to-end contact delivery.
- [ ] Confirm account ownership, MFA, domain renewal, backups/export and developer support arrangements.
- [ ] Walk Zvonimir through editing, previewing, publishing and checking his inbox.

## Resume here

Start with the real Sanity connection, not another requirements interview. Public website and CMS remain **Croatian-only**; the earlier bilingual plans were explicitly dropped.

Detailed setup: [DEPLOYMENT.md](DEPLOYMENT.md). Owner guide: [UPUTE-ZA-ZVONIMIRA.md](UPUTE-ZA-ZVONIMIRA.md). Technical history: [IMPLEMENTATION-CHECKPOINT.md](IMPLEMENTATION-CHECKPOINT.md).

Local preview can be restarted with `npm run build && npm run preview -- --port 4173`. The optional development test fixture uses port 3333, which must be freed before starting the actual Sanity Studio. Historical process/session IDs are not guarantees that servers are still running.
