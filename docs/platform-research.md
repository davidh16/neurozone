# Platform research

Checked 2026-10-19 against first-party documentation. This is a candidate comparison, not an approved architecture or implementation. Prices exclude domain costs, taxes and currency conversion unless stated. No accounts were created or checkout prices confirmed.

## Recommendation to evaluate

Use a statically generated frontend on Cloudflare, Sanity Studio with Croatian content forms, and a small server-side contact endpoint delivering through Resend. Sanity and Cloudflare are accepted foundations. Infomaniak kSuite Pro Free is the accepted first-choice mailbox, subject to confirming eligibility and setup. Resend remains a proposal; Zoho Mail Lite is a possible paid fallback, not an approved purchase. The user removed the English website and all associated translation functionality; no translation provider is needed.

The small public website can plausibly have zero recurring infrastructure cost within quotas. Content forms, Croatian interface labels, actual-layout previews, and publication feedback still require integration work.

## Verified capabilities and constraints

| Component | Verified facts | Fit and limitations |
| --- | --- | --- |
| Cloudflare Pages | Free plan: 500 builds/month, one concurrent build. Static requests are free and unlimited; Functions share Workers Free's 100,000 daily request allowance. | Suitable for a small static website plus a contact-form endpoint. Draft previews require additional integration. [Build limits](https://developers.cloudflare.com/pages/platform/limits/), [request pricing](https://developers.cloudflare.com/pages/functions/pricing/). |
| Custom domain | A Pages apex domain requires Cloudflare nameservers; subdomains can use an external DNS CNAME. | Confirm control of neurozone.hr DNS and preserve mailbox DNS records when configuring it. Domain registration need not move. [Domain configuration](https://developers.cloudflare.com/pages/configuration/custom-domains/). |
| Sanity Free | $0; 20 seats; public datasets only; 10,000 documents; 250,000 API and 1 million CDN requests/month; 100 GB assets and monthly bandwidth. Studio hosting, live previews and visual editing included. Only Administrator and Viewer roles; Growth is $15/seat/month and includes Editor. | Enough capacity for this site, but Zvonimir must be an administrator to edit on Free. A simplified interface is not a restricted permission role. Published content should contain no private internal data. [Pricing](https://www.sanity.io/pricing). |
| Sanity quotas | Free quotas have hard caps; affected features can be blocked until reset or upgrade. | Static production pages can remain available while editing or builds are affected; this is an architectural inference, not a service guarantee. [Quota behavior](https://www.sanity.io/docs/platform-management/plans-and-payments). |
| Croatian CMS interface | Sanity has UI localization APIs and a Croatian locale package. Core UI localization does not automatically cover schema labels or custom interfaces. | Configure Croatian resources and fixed Croatian schema labels, validation, and publication messages. Do not assume every plugin is localized. [UI localization](https://www.sanity.io/docs/studio/localizing-studio-ui), [Croatian locale](https://github.com/sanity-io/locales), [custom plugin localization](https://www.sanity.io/docs/studio/internationalizing-plugins-ui). |
| Actual-layout previews | Sanity Presentation embeds a configured frontend URL and supports draft-mode endpoints and trusted origins. | Reuse production page components in an authenticated preview with viewport controls. This needs development; embedding the existing published site alone does not preview drafts. [Presentation configuration](https://www.sanity.io/docs/visual-editing/configuring-the-presentation-tool). |
| Contact delivery | Resend Free allows 3,000 emails/month, 100/day, three domains and 30-day data retention. | A small endpoint can send to info@neurozone.hr without a CMS inbox. Provider retention still exists. Resend is transactional delivery, not Zvonimir's mailbox. [Pricing](https://resend.com/pricing). |

### Commercial-use check

The reviewed [Cloudflare self-serve agreement](https://www.cloudflare.com/terms/) and [Sanity terms](https://www.sanity.io/legal/tos) do not state a noncommercial-only restriction for these free services. Their free offerings are quota-limited, not presented as exclusively noncommercial in the reviewed terms. This supports using them as candidates for a business website; it is not a contractual guarantee that free plans or limits remain unchanged. Recheck the applicable plan terms at account setup.

## Mailbox choices

Subsequent confirmed requirement: Gmail mobile access plus provider webmail on a computer is acceptable. The selected mailbox must support IMAP and outgoing mail in the Gmail app. This excludes the documented Zoho Free plan because it lacks IMAP; its earlier conditional $0 estimate below no longer satisfies the agreed mailbox workflow.

- **Infomaniak kSuite Pro Free (new preferred candidate):** Its current comparison lists one email address, 20 GB mail storage, 200 outgoing emails per 24 hours and no mail restoration history on Free. It says existing domains can be connected, and its suite documentation identifies custom-domain mail on the Pro Free tier. Infomaniak explicitly documents both receiving and sending through the Gmail mobile app using IMAP/SMTP, as well as browser webmail. This supports a free mailbox candidate without abandoning Gmail mobile. Account eligibility and actual neurozone.hr setup have not been tested; no account or DNS changes have been made. Distinguish this from generic-address my kSuite and the older domain-registration-bundled Mail Starter offer. [Plan comparison](https://www.infomaniak.com/en/ksuite/ksuite-pro/prices), [suite distinctions](https://www.infomaniak.com/en/support/faq/2497/discover-the-different-infomaniak-suites-ksuite-pro-my-ksuite), [Gmail mobile configuration](https://www.infomaniak.com/en/support/faq/1208/configure-gmail-iosandroid-app-using-imap-email), [webmail and client access](https://www.infomaniak.com/en/support/faq/2427/sync-your-emails-across-all-your-devices).
- **CubbyPost (not preferred):** Advertises free custom domains, 5 GB and IMAP/SMTP, but describes itself as a personal project and says webmail is still being built. It therefore does not meet the agreed desktop webmail workflow as advertised. [Provider information](https://www.cubbypost.com/).

- **Zoho Free, conditional:** Official pages advertise one custom domain, up to five users and 5 GB/user, with availability limited to selected data centers. IMAP/POP/ActiveSync are excluded. Confirm Croatian account eligibility and the intended mail-app workflow before selecting it. A free mailbox must actually be available in signup, not inferred from a global marketing page. [Custom-domain plan](https://www.zoho.com/mail/custom-domain-email.html), [plan comparison](https://www.zoho.com/mail/zohomail-pricing.html).
- **Zoho Mail Lite:** The regional pricing page inspected in Brave on 2026-10-19 displays €0.90/user/month billed annually for 5 GB, equivalent to €10.80/year before applicable taxes, with no monthly plan. The page explicitly says local taxes are additional. This is an observed advertised price, not a completed checkout quote. [Pricing](https://www.zoho.com/mail/zohomail-pricing.html).
- **Migadu Micro:** $19/year, 5 GB, 200 incoming and 20 outgoing emails/day across the account. Intended for sole proprietors and similarly small users; no monthly purchase. Attractive if correspondence stays below the low sending limit. [Pricing and limits](https://www.migadu.com/pricing/).

An estimated low-volume total could be zero recurring service fees with an eligible Infomaniak Free mailbox, or €10.80/year before tax using Zoho Mail Lite at the observed price, excluding the domain and assuming all other services stay within free quotas. This is conditional, not a guaranteed project price.

## Alternatives considered

### Gmail access clarification

Google confirms that external mailboxes can be read and used to send mail in the Gmail mobile app using IMAP, so this requires a compatible mailbox plan. Gmail on the web is different: external POP fetching is being retired, and Google states that third-party "Send as" support ends in January 2027. Forwarding can deliver incoming mail to personal Gmail but is not a complete long-term send/receive solution for the business address. Google Workspace provides Google's own custom-domain Gmail service; no Workspace subscription has been selected. [External-account changes](https://support.google.com/mail/answer/16604719?hl=en), [Send as changes](https://support.google.com/mail/answer/22370?hl=en), [Workspace Gmail](https://workspace.google.com/products/gmail/).

- **Decap CMS + static hosting:** A possible low-subscription-cost alternative with custom widgets. Authentication and actual-page draft previews would need a feasibility check. Sanity remains the accepted choice. [Widgets](https://decapcms.org/docs/custom-widgets/).
- **Managed WordPress:** WordPress.com currently permits plugins on paid plans, so old claims that Business is always required are outdated. Plugin selection and current local pricing would need evaluation if revisiting the CMS decision. [Plan comparison](https://wordpress.com/pricing/).
- **Hosted form service:** Formspree Free currently advertises 50 submissions/month, 30-day archives and a testing/development positioning. Its paid Professional tier is $20/month billed annually. Do not assume the free tier is an unrestricted production business recommendation; the custom endpoint plus transactional delivery is the more promising cost fit. [Plans](https://formspree.io/plans).

## Custom work and unresolved decisions

1. Model Croatian page content and editable, reorderable services without multilingual fields or translation metadata.
2. Publish applies to the current page, leaving other pages' drafts unpublished. Shared content and services stored in separate documents still require careful publication modeling. Production builds should use a consistent published snapshot and report deployment success/failure.
3. Prove actual-layout previews at desktop and mobile viewport sizes, draft access protection, and Croatian editing controls in a small implementation spike before committing to implementation details.
4. Resolved after research: Zvonimir is the administrator, and administrator access is acceptable. A restricted Editor role is not required, so this Free-plan limitation does not disqualify Sanity. Keep his everyday interface focused on the agreed content workflow.
5. Confirm mailbox eligibility, DNS ownership, provider retention and exact billing terms during setup. The form should validate server-side, limit abuse, send from a verified domain and place the visitor address in Reply-To. No form messages belong in the public CMS dataset.

Remaining planning work concerns contact-form delivery, shared-content publication behavior, and launch requirements. The CMS permission tradeoff is resolved, and translation functionality is out of scope.
