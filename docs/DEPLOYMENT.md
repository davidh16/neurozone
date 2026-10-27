# Deployment and owner handoff

Current status is recorded in [ACCOUNTS-AND-SERVICES.md](ACCOUNTS-AND-SERVICES.md) and [SESSION-2026-10-27.md](SESSION-2026-10-27.md). The mailbox, real hosted Sanity Studio, Cloudflare Pages website and automatic publication are connected. Contact-form delivery and final content remain pending. The retained website host is Pages; do not create another Worker or migrate hosting without a user request. Do not expose API tokens in chat, source control or public build variables.

## 1. Ownership and CMS

- Zvonimir owns the Sanity project and is its administrator. Use the agreed free plan and a public `production` dataset. Public datasets must contain website content only, never visitor inquiries or private medical information.
- Set matching project IDs and dataset names in `.env`, using `.env.example`.
- Choose the Studio URL before building the public website. `VITE_STUDIO_ORIGIN` must be its exact origin without a trailing slash. `SANITY_STUDIO_PREVIEW_URL` is the website origin.
- Add the Studio's actual HTTPS origin to Sanity's permitted CORS origins with credentials enabled. For local editing, separately add `http://localhost:3333`; do not enable arbitrary wildcard origins.
- Preferred seeding: authorize `sanity login` with the admin Google account, then run `npm run cms:seed:login`. It uses the CLI session without copying a token into `.env`. Alternatively, create a temporary write-capable seed token locally, run `npm run cms:seed`, then revoke/remove that token. Both commands only create missing documents and do not overwrite existing content.
- Run `npm run studio`. Check all four singleton pages, Croatian interface, photo uploads and alternative text, service add/delete/reorder, desktop/mobile previews and individual-page publishing.
- Deploy Studio separately, either using Sanity's hosted Studio or a dedicated static host with output `studio-dist` and command `npm run studio:build`. Do not deploy the dummy-project Studio build used during local validation.

## 2. Public website on Cloudflare Pages

- Private repository: https://github.com/davidh16/neurozone. Cloudflare Pages project: `neurozone`, production branch `main`. The Pages origin is https://neurozone.pages.dev; the canonical website is https://neurozone.hr.
- Build command: `npm run build`. Output: `dist`. Runtime: Node 22.12 or newer, matching package engines. The root `functions` directory supplies `/api/contact`; static `vite preview` alone does not run this endpoint.
- Public production build/runtime variables are in `wrangler.toml`, which Pages reads as its configuration source. `.env` is for local development and remains ignored by Git. Never include the CMS seed token in hosted build variables.
- Begin with placeholders allowed and the contact server disabled. Preview content remains no-index, but **no-index is not access control**: use hosting access controls if a review deployment must remain private.
- Configure a Cloudflare deploy hook. Treat its URL as a secret. Configure a Sanity webhook for published changes to document IDs `home`, `about`, `services`, and `contact`, excluding IDs under `drafts.`. Do not rebuild on every draft keystroke.
- Test: modify one page, preview it, publish it, observe a successful Pages build, and confirm that `/build-status.json` contains the new published revision. Other pages' drafts must remain unpublished.
- Shared published content intentionally affects other pages: services feed homepage cards; the About photo feeds the homepage; contact/footer/social data are reused. This does not publish unrelated drafts.
- The current webhook is connected and a live publication test passed. If its target ever changes, use `npm run cms:publication -- --hook-file /path/to/private-hook-url.txt` after CLI login. The URL is a secret and is not stored in the repository.
- A failed build must leave the previous successful deployment available. Inspect build logs and retry after fixing the cause. Keep the previous successful deployment available for rollback.
- Before public launch, replace demo content and photos as needed, clear each page's placeholder flag, and set `ALLOW_PLACEHOLDER_CONTENT=false`. This makes the build reject obvious placeholder content or an absent CMS project.
- Add `neurozone.hr` through the host's domain setup. Choose the canonical hostname and redirect its alternate (`www` or apex) to it. Match `SITE_URL` and runtime `SITE_ORIGIN` to the canonical origin.

## 3. Business mailbox and DNS

- Confirm availability and eligibility of the agreed Infomaniak free mailbox offer during signup; no subscription or purchase has been authorized.
- Set up `info@neurozone.hr`. Confirm both incoming and outgoing mail with an external mailbox before displaying it as an active contact.
- Use provider-supplied settings for Gmail's mobile app. Desktop access is the provider's webmail; this is not a promise of external-inbox integration in Gmail's website.
- Record/export existing DNS records before nameserver or hosting changes. Preserve mail MX, SPF, DKIM, DMARC and verification records. Do not replace working mailbox records with transactional-sender records.
- Follow each provider's actual generated DNS values; never invent MX/DKIM values. Avoid multiple SPF records on one hostname.

## 4. Contact delivery

- Configure Resend and verify a dedicated sending subdomain, such as `mail.neurozone.hr`, without moving the business mailbox's MX records.
- Configure a Turnstile widget for the actual public hostname(s). Put only its public site key in `VITE_TURNSTILE_SITE_KEY`.
- Put `RESEND_API_KEY`, `TURNSTILE_SECRET_KEY`, `CONTACT_TO`, `CONTACT_FROM`, `SITE_ORIGIN` and `CONTACT_ENABLED` in Cloudflare's server-side environment. Keep preview deployments disabled unless deliberately configured for testing.
- Recipient is fixed by `CONTACT_TO`; visitors only control Reply-To, not From or destination. No inquiry database is created. Email providers still process and retain messages under their own settings and terms.
- Replace placeholder privacy text with the business's actual notice before enabling delivery. The form discourages medical records; do not treat it as a medical intake system.
- Activate only after a real round-trip delivery test, including Reply-To, spam-folder checks, CAPTCHA rejection, provider failure and quota exhaustion. Configure available host-level abuse protection and monitor delivery quotas; Turnstile is not an unlimited abuse guarantee.
- Test-only local mocks do not establish deliverability. `CONTACT_ENABLED=true` is the explicit production activation switch.

## 5. Verification and maintenance

- `npm run check`, `npm test`, `npm run test:build`, and configured `npm run studio:build`.
- For local layout/draft checks: run the public build on `localhost:4173`, run Vite on `localhost:3333`, and open `/tests/preview.html` on port 3333. The fixture is excluded from the production build. Stop the fixture server before starting the real Studio on the same port.
- Test actual phones as well as desktop browser emulation; check keyboard navigation, long titles, empty optional fields, slow/loading states and large text.
- The 27 October hosted install reported 13 advisories (10 moderate, 3 high); older local notes reported 17. Review current dependency advisories before launch and do not blindly force major-version downgrades.
- Keep secrets out of the repository, enable account MFA, retain domain-renewal ownership details and review provider limits before launch.

## Owner's routine

Open the Studio, select a page, edit its fields, inspect desktop/mobile previews, and publish that page. Publishing saves the public CMS version; the website changes after its subsequent deployment finishes. The preview panel distinguishes the CMS revision from the deployed revision.

If a deployment fails, do not repeatedly republish unrelated pages. Contact the developer with the page name and approximate publication time, without forwarding passwords or API tokens.
