# Remaining work

Status as of 27 October 2026: the user authorized service setup. Sanity and the sole Cloudflare Pages website are deployed, with GitHub and CMS publication connected. Final content and contact delivery remain unfinished. No paid purchase is authorized.

## Current position

Website: https://neurozone.hr. Editor: https://neurozone.sanity.studio/. Private source: https://github.com/davidh16/neurozone (`main`). User explicitly chose to retain Pages and remove the duplicate standalone Worker. Preserve this single-host setup.

Sanity project `skz755h6` and public dataset `production` are connected. Publishing a page triggers a Pages build. A real homepage revision reached the deployed site without publishing unrelated drafts. The working Infomaniak mailbox does not activate contact-form delivery.

Current technical evidence and remaining validation: [SESSION-2026-10-27.md](SESSION-2026-10-27.md).

## Completed locally

- Four Croatian pages with placeholder content, responsive layouts and centrally configurable colors.
- Croatian Sanity schemas, service ordering and desktop/mobile draft-preview implementation.
- Static rendering, metadata, placeholder no-index handling and launch guards.
- Contact endpoint with validation, Turnstile and Resend integration code; delivery is not enabled.
- Representative Brave desktop/mobile checks, long/short content checks and draft-navigation checks.
- Twelve unit tests and three build regression checks pass. TypeScript, the real CMS-backed website build and configured Studio build pass.

## 1. Connect the real CMS

- [x] Select the real Sanity project, using the Neurozone admin Google account.
- [x] Configure matching website/Studio project IDs and dataset names.
- [x] Choose the hosted Studio URL, configure trusted origins and Sanity CORS.
- [x] Seed the four page documents through the authorized CLI session; no separate seed token was required.
- [ ] Verify real login, Croatian interface, photo uploads, clearing fields and service add/delete/reorder.
- [ ] Verify authenticated previews, including image updates, links and anchor scrolling.
- [x] Confirm a real published-page revision leaves unrelated published pages and drafts unchanged.
- [x] Deploy the real Studio, replacing the dummy-project validation build.

## 2. Connect hosting and publication

- [x] Initialize Git and push to the authorized private `davidh16/neurozone` repository.
- [x] Connect Cloudflare Pages and configure build variables.
- [x] Set up the Sanity published-content webhook and Cloudflare deploy hook.
- [x] Verify a CMS publication reaches the deployed website's revision status.
- [ ] Finish hosted Studio interaction checks, including its deployment-status display.
- [ ] Test failed-build behavior and rollback.
- [x] Connect `neurozone.hr`, HTTPS and the www redirect, preserving existing email DNS.

## 3. Set up business email and contact delivery

- [x] Set up the selected Infomaniak mailbox; no paid alternative was purchased.
- [x] Verify incoming/outgoing mail for `info@neurozone.hr`.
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

- [ ] Review dependency advisories before launch. The 27 October Cloudflare install reported **13 warnings (10 moderate, 3 high)**; earlier local notes reported 17. Do not blindly apply force downgrades.
- [ ] Run `npm run check`, `npm test`, `npm run test:build` and the configured `npm run studio:build`.
- [ ] Test real devices/browsers, keyboard and enlarged-text use, plus long/short content across all layouts. Prior browser checks were representative, not exhaustive.
- [ ] Verify production routes, 404, metadata, sitemap, robots, security headers and preview access/origin behavior.
- [x] Verify production CMS → build → website publication.
- [ ] Verify end-to-end contact delivery after configuring the sender and spam protection.
- [ ] Confirm account ownership, MFA, domain renewal, backups/export and developer support arrangements.
- [ ] Walk Zvonimir through editing, previewing, publishing and checking his inbox.

## Resume here

Continue with final content, remaining hosted editor interaction checks and contact delivery. Keep the existing Pages project and domain connection; the user explicitly rejected duplicate hosting. Public website and CMS remain **Croatian-only**.

Detailed setup: [DEPLOYMENT.md](DEPLOYMENT.md). Owner guide: [UPUTE-ZA-ZVONIMIRA.md](UPUTE-ZA-ZVONIMIRA.md). Technical history: [IMPLEMENTATION-CHECKPOINT.md](IMPLEMENTATION-CHECKPOINT.md).

Local preview can be restarted with `npm run build && npm run preview -- --port 4173`. The optional development test fixture uses port 3333, which must be freed before starting the actual Sanity Studio. Historical process/session IDs are not guarantees that servers are still running.
