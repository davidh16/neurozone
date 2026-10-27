# Neurozone

Croatian physiotherapy website with four statically rendered pages and a separate Sanity Studio. Local implementation is accepted as a stopping point; it is not deployed or connected to live services. See [remaining work](docs/REMAINING-WORK.md) before resuming.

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

`npm run studio` starts the Croatian editing interface after configuration. `npm run cms:seed` uses a write-capable `SANITY_API_TOKEN` to create missing placeholder documents without overwriting existing pages. This writes to the external CMS and has not been run. Remove the seed token when setup is complete; never prefix private credentials with `VITE_` or `SANITY_STUDIO_`.

The website build fetches published content only. Page documents contain their own editable content; services are embedded in the Usluge document. Published services also feed the home page's service summaries. Contact details and social links come from Kontakt and are reused across the website. Publishing these source pages intentionally updates their shared displays without publishing other pages' drafts.

Draft preview uses the real website components in an iframe. Only the configured Studio origin may send draft data. Use exactly matching origins: defaults are `http://localhost:3333` for Studio and `http://localhost:5173` for the website. Do not mix `localhost` and `127.0.0.1` in browser URLs. Set hosted origins before deployment. Studio bundling has passed with a dummy project ID; actual authenticated editing, preview and publication still need validation.

## Hosting and contact form

Cloudflare Pages is the chosen host. The build command is `npm run build`, output is `dist`, and the contact endpoint lives in `functions/api/contact.ts`. A Git repository/remote, Cloudflare project, and a Sanity publication webhook to a Cloudflare deploy hook still need configuring. No deployment has been made.

The contact handler is implemented for Resend and Cloudflare Turnstile. No accounts, keys, or email sending have been connected. Configure these as Cloudflare runtime secrets/settings before activation:

- `RESEND_API_KEY`: transactional sending credential.
- `TURNSTILE_SECRET_KEY`: server verification secret.
- `CONTACT_TO`: actual receiving inbox.
- `CONTACT_FROM`: verified sending address, preferably a dedicated sending subdomain.
- `SITE_ORIGIN`: exact production origin, e.g. `https://neurozone.hr`.
- `CONTACT_ENABLED=true`: explicit server-side activation after privacy copy and delivery testing.

The public build needs `VITE_TURNSTILE_SITE_KEY`. Keep the form disabled until the real privacy notice, account setup, and delivery checks are complete. The contact document's placeholder flag also disables the form. Resend is a proposed sending service; Infomaniak kSuite Pro Free is the selected first-choice business mailbox, subject to eligibility checks.

Before launch, replace placeholders, review photography, complete contact/privacy details, and set `ALLOW_PLACEHOLDER_CONTENT=false`. Placeholder builds emit no-index directives. Production launch and account setup remain unfinished.
