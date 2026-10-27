# Neurozone — checklist for tomorrow

Prepared: 26 October 2026. Planned continuation: 27 October 2026.

27 October update: real Sanity CMS, hosted editor, private GitHub repository and automatic Cloudflare Pages publication are connected. The domain and www redirect are active. User chose Pages as the sole website host and the duplicate Worker was deleted. See [SESSION-2026-10-27.md](SESSION-2026-10-27.md) for current evidence; final content and contact delivery remain pending. Zvone handoff items were excluded from this continuation.

Account details and service links: [ACCOUNTS-AND-SERVICES.md](ACCOUNTS-AND-SERVICES.md).
Technical setup guide: [DEPLOYMENT.md](DEPLOYMENT.md).

## Current position

- Website branding updated to the supplied logo, purple/cream/lilac palette and Manrope typography.
- Duplicate navigation and introductory links removed; contact buttons say “Javite se”.
- Privacy link automatically opens its disclosure.
- Latest website build and TypeScript/build checks passed.
- info@neurozone.hr sends and receives email through Infomaniak.
- Gmail phone setup worked on the phone used during this session. Zvone's phone still needs configuring.
- Cloudflare is managed through the admin.neurozone@gmail.com Google account.
- Owner reports website hosting is on Cloudflare. Live deployment, active nameservers and automated publishing still need verification.
- Sanity editor code exists, but connection to a real project has not been confirmed.

## 1. Set up Zvone's email access

### Phone

- [ ] Decide whether Zvone will use Gmail or Infomaniak Mail.
- [ ] Confirm which Infomaniak login he will use and that it has access to info@neurozone.hr.
- [ ] If using Gmail, generate a separate mailbox device password for Zvone's phone through Infomaniak's email configuration wizard. Name it clearly, e.g. “Zvone iPhone Gmail”.
- [ ] In Gmail: add another account → Other (IMAP) → info@neurozone.hr.
- [ ] Enter the mailbox device password, not the Infomaniak account password or a general profile application password.
- [ ] Incoming: mail.infomaniak.com, port 993, SSL/TLS.
- [ ] Outgoing: mail.infomaniak.com, port 587, STARTTLS; authentication enabled with info@neurozone.hr and the same device password.
- [ ] If using Infomaniak Mail instead, sign in with his authorised Infomaniak account and select the business mailbox.
- [ ] Enable notifications as desired.
- [ ] Send a test email to the business address, read it on his phone and reply. Confirm the sender is info@neurozone.hr.

### Laptop

- [ ] Open https://ksuite.infomaniak.com/mail in his browser and bookmark it as “Neurozone mail”.
- [ ] Sign in with the Infomaniak account authorised to access info@neurozone.hr. The current administration login is admin.neurozone@gmail.com; verify access if using a separate account for Zvone.
- [ ] Select info@neurozone.hr and demonstrate inbox, compose, reply, sent mail and spam.
- [ ] Explain that Gmail in the browser does not automatically show the mailbox added to the Gmail phone app.
- [ ] Show that reading a message on the phone updates its read status in laptop webmail.
- [ ] Explain that the admin Gmail inbox and public Neurozone inbox are separate.

Suggested explanation for Zvone:

> Na mobitelu poslovnu poštu čitate u aplikaciji koju smo postavili. Na laptopu otvorite oznaku “Neurozone mail”, koja vodi na Infomaniak. U oba slučaja koristite isti sandučić info@neurozone.hr. Gmail stranica u pregledniku nije taj poslovni sandučić.

## 2. Configure and test the email signature

- [ ] Confirm the exact name, professional title, phone number and wording with Zvone.
- [ ] Configure the signature in Infomaniak webmail for new messages and replies.
- [ ] Check signature behaviour separately in the phone app. Do not assume webmail signatures automatically appear in Gmail mobile.
- [ ] Configure the mobile signature if needed, avoiding duplicate signatures.
- [ ] Send one test from the laptop and one from the phone. Check formatting and clickable contact links.

Draft to confirm before use (name, title and telephone are taken from the supplied strategy PDF):

Zvonimir Novoselić, bacc. physioth.
Neurozone | Fizioterapija u kući korisnika
095 5931 871
info@neurozone.hr
https://neurozone.hr

Check the website URL works before including it in the active signature. A plain-text signature is sufficient initially; the supplied logo can be added to webmail if desired.

## 3. Connect Sanity CMS

- [ ] Confirm whether a Sanity account/project was already created before creating another.
- [ ] Create/select project “Neurozone”, using the agreed Free plan and public production dataset.
- [ ] Confirm account ownership and administrator access for Zvone. Record the chosen sign-in method.
- [ ] Provide the project ID and dataset name to the assistant; keep API tokens out of chat.
- [ ] Connect the website and Studio configuration to that project.
- [ ] Seed the four page documents without overwriting existing content.
- [ ] Configure allowed origins and test real login, editing, photo uploads and desktop/mobile previews.
- [ ] Test adding, deleting and reordering services.
- [ ] Confirm publishing one page leaves other drafts unpublished.
- [ ] Deploy the real Studio and record its address.

## 4. Connect website publication to Cloudflare

- [ ] Check the existing Cloudflare Pages project and current deployment method.
- [ ] Verify the active nameservers and current DNS records; preserve the working Infomaniak email records.
- [ ] Set up the repository/build integration and Sanity publication trigger.
- [ ] Test publishing a page through Sanity and seeing the update on the website.
- [ ] Verify the custom domain, HTTPS and canonical redirects.
- [ ] Confirm failed builds leave the previous website available and document rollback.

## 5. Prepare final website content

- [ ] Replace placeholder text on all four pages with approved copy.
- [ ] Replace demo photographs with approved originals and descriptive alternative text.
- [ ] Confirm services, telephone, WhatsApp, social links and service area.
- [ ] Supply the real privacy notice; the current expandable section is only a UI feature, not confirmation that its content is final.
- [ ] Review page titles and search descriptions.
- [ ] Remove placeholder flags only when the content is ready; enable the production launch guard.

## 6. Enable and verify the contact form

- [ ] Configure the planned email delivery provider and verify its sending domain.
- [ ] Configure spam protection and server-side settings.
- [ ] Use info@neurozone.hr as the intended recipient after confirming this with Zvone.
- [ ] Test actual delivery, replies, spam placement and error handling.
- [ ] Enable the form only after delivery works and the privacy notice is ready.

The functioning business mailbox does not by itself activate website form delivery.

## 7. Final handoff

- [ ] Check the live website on phones and laptops, including navigation, forms and privacy links.
- [ ] Run the project checks and review outstanding dependency advisories before launch.
- [ ] Verify production indexing, metadata, sitemap, 404 and preview access.
- [ ] Walk Zvone through editing, previewing and publishing in the CMS.
- [ ] Confirm account recovery, MFA, domain renewal and backup/export arrangements.
- [ ] Update the account notes with final Studio and website links and completed setup status.

## Prompt to resume

“Read docs/TOMORROW-CHECKLIST.md and continue Neurozone. First help configure Zvone's phone and laptop email access and signature, then connect the real Sanity CMS and Cloudflare publishing. Email already works; preserve its DNS records.”
