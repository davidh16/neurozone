# Dependency advisory remediation — 27 October 2026

The 13 affected package entries traced to four underlying libraries in Sanity's dependency tree. Root overrides now pin js-yaml 3.x to 3.15.2, smol-toml to 1.9.1, undici 7.x to 7.30.1, and typeid-js's uuid to 11.1.1. Other uuid major versions are untouched. These overrides compensate for upstream pinned/ranged versions; reconsider them when upstream packages adopt the fixes.

Full npm audit now reports zero vulnerabilities. TypeScript, all 15 unit tests, the CMS-backed production build and all three build checks passed. Studio build passed. A 1,000-case TypeID generation/UUID v7 smoke check passed for the scoped uuid override. No Sanity major-version change was made.
