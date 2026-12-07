# Neurozone SEO round two

The review build adds nine Sanity pages and updates Naslovna, Usluge, O meni, and Kontakt.
The build includes the approved copy, navigation, breadcrumbs, metadata, structured data, and sitemap entries.

## Verification

- TypeScript, unit tests, build tests, and the Studio build passed.
- The build checks compare all nine pages with the approved text and links.
- All 14 public pages are listed in the sitemap. Internal links and anchors resolve.
- Browser checks covered all nine pages at 390 and 1440 pixels.
- The menus worked with mouse, touch, and keyboard. The new inquiry link filled the contact form.

## Mobile Lighthouse

The audit used the local review build with gzip compression and simulated mobile throttling.

| Page | LCP | CLS | TBT |
|---|---:|---:|---:|
| Naslovna | 3,678 ms | 0.000009 | 0 ms |
| Fizioterapija u kući u Osijeku | 3,677 ms | 0.000060 | 0 ms |
| Rehabilitacija nakon moždanog udara | 3,676 ms | 0.000157 | 0 ms |

The two new pages had nearly the same LCP as Naslovna. Lighthouse linked the small breadcrumb shifts to font loading.

## Publication

The Sanity import needs approval because changes to the existing pages trigger a Cloudflare Pages build.
Coordinate the import with the website and Studio release. Update the webhook to include the nine new pages.
The import script backs up affected documents before each run. Sanity accepted the import transaction in dry-run mode.

After release, compare production HTML with the build. Check the Bobath page with Rich Results Test and Schema Markup Validator.
Crawl the site for broken links, duplicate titles, and pages without incoming links.
Ask Swipe to resubmit the sitemap in Search Console and request indexing for the nine pages.
