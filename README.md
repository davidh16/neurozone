# Neurozone

Croatian physiotherapy website with four statically rendered pages and a separate Sanity Studio. The website is hosted on Cloudflare Pages at https://neurozone.hr, with its editor at https://neurozone.sanity.studio/. Source is in the private `davidh16/neurozone` GitHub repository. Publishing a page in Sanity triggers a Pages rebuild. David confirmed the content and Zvone’s onboarding are complete. Contact-form delivery is enabled; search indexing remains unchanged. See [remaining work](docs/REMAINING-WORK.md).

External setup checklist: [deployment and handoff](docs/DEPLOYMENT.md). Owner instructions: [Upute za Zvonimira](docs/UPUTE-ZA-ZVONIMIRA.md).

## Local website

Requires Node 22.12 or newer.

```sh
npm install
npm run dev
```

The website runs with local placeholder content without external accounts. `npm run build` creates static pages in `dist`; `npm run preview` serves that build. `npm run check` checks TypeScript. `npm test` runs contact-handler and content regression tests with mocked external requests; it does not send real email.

`npm run test:build` also verifies generated HTML, preview isolation and the production launch guard. The development-only `tests/preview.html` fixture exercises real draft-preview components with normal, long and short content; see the deployment guide for its two local server ports.

Colors are centralized in `src/theme.css`. Content defaults are in `src/demo-content.ts`. Stock image sources and licenses are in `docs/image-sources.md`.

## CMS connection

Copy `.env.example` to `.env` and fill in a real Sanity project and dataset. Both `VITE_SANITY_PROJECT_ID` and `SANITY_STUDIO_PROJECT_ID` must identify the same project; the dataset values must also match. Use a public dataset for the free plan. Do not store inquiry messages in Sanity.

`npm run studio` starts the Croatian editing interface after configuration. The real project is `skz755h6`, public dataset `production`; the four page documents have been seeded. After `sanity login`, `npm run cms:seed:login` creates missing documents without overwriting existing pages. Alternatively, `npm run cms:seed` uses a temporary write-capable `SANITY_API_TOKEN`. Never prefix private credentials with `VITE_` or `SANITY_STUDIO_`.

The website build fetches published content only. Page documents contain their own editable content; services are embedded in the Usluge document. Published services also feed the home page's service summaries. Contact details and social links come from Kontakt and are reused across the website. Publishing these source pages intentionally updates their shared displays without publishing other pages' drafts.

Draft preview uses the real website components in an iframe. Only the configured Studio origin may send draft data. Use exactly matching origins: defaults are `http://localhost:3333` for Studio and `http://localhost:5173` for the website. Do not mix `localhost` and `127.0.0.1` in browser URLs. Authenticated local editing and desktop/mobile previews have been verified. The hosted Studio targets https://neurozone.hr and opens inside Sanity Dashboard. Redeploy it with `npm run studio:deploy`.

## Hosting and contact form

Cloudflare Pages is the sole website host. The build command is `npm run build`, output is `dist`, and the contact endpoint lives in `functions/api/contact.ts`. Pushes to `main` and published changes to the four Sanity pages trigger builds. Public build/runtime settings are in `wrangler.toml`; Pages reads this file instead of relying solely on dashboard variables. `www.neurozone.hr` redirects to the canonical apex domain through `functions/_middleware.ts`.

The Sanity webhook excludes drafts and release versions. Reconfigure it only when necessary with `npm run cms:publication -- --hook-file /path/to/private-hook-url.txt`; never commit the hook URL. A live publication test verified the new homepage revision reached the website while unrelated published pages and drafts remained unchanged.

The contact handler uses the configured Resend sender and Cloudflare Turnstile widget. Production runtime secrets/settings are:

- `RESEND_API_KEY`: transactional sending credential.
- `TURNSTILE_SECRET_KEY`: server verification secret.
- `CONTACT_TO`: actual receiving inbox.
- `CONTACT_FROM`: verified sending address, preferably a dedicated sending subdomain.
- `SITE_ORIGIN`: exact production origin, e.g. `https://neurozone.hr`.
- `CONTACT_ENABLED=true`: explicit server-side activation after privacy copy and delivery testing.

The public build needs `VITE_TURNSTILE_SITE_KEY`. `VITE_CONTACT_ENABLED=true` explicitly enables the public form even while content retains placeholder flags; Studio previews always disable submissions. The server also requires `CONTACT_ENABLED=true`. Both production switches were enabled at David’s request on 28 October 2026 after the privacy notice was published. Messages go to `info@neurozone.hr`, hosted by Infomaniak, through the verified Resend sender `web@mail.neurozone.hr`. David confirmed the content and Zvone’s onboarding are complete. Existing CMS placeholder flags and indexing settings remain unchanged by the form activation.

Before enabling search indexing, clear the remaining CMS placeholder flags and set `ALLOW_PLACEHOLDER_CONTENT=false`. Placeholder builds emit no-index directives. Content and owner onboarding were confirmed complete by David on 28 October 2026.
