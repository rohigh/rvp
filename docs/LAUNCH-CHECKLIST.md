# RVP launch checklist — 30 November 2026

Production: https://rvprefinery.com
Reusable prompt: [WEBSITE-LAUNCH-PROMPT.md](WEBSITE-LAUNCH-PROMPT.md)

| # | Item | Implementation / verification |
|---|---|---|
| 1 | Server-side rendering | Vite SSR with React hydration, including live Sanity articles. Actual initial HTML checked for all 34 bilingual public routes. |
| 2 | robots.txt | Public crawl rules, Studio/API exclusion, production sitemap reference. |
| 3 | sitemap.xml | Live XML from canonical public pages/products and published, dated bilingual Sanity posts. 34 current URLs; English/Kannada alternates. |
| 4 | Unique titles | All 34 rendered titles checked for uniqueness. |
| 5 | Meta descriptions | All 34 descriptions checked for uniqueness and presence. |
| 6 | One H1 | Exactly one rendered H1 checked on all pages and error cases. |
| 7 | Canonicals | Absolute production URLs, excluding query parameters; English/Kannada/x-default alternates. |
| 8 | Open Graph | OG/Twitter title, description, URL and image; 1200×630 branded JPEG fallback and CMS cover images. |
| 9 | Custom 404 | Unknown pages, products and articles return 404 with noindex. Four invalid route cases tested. |
| 10 | 301 redirects | Root/index and www alias redirects, with /en and /kn as canonical home URLs. Trailing-slash home aliases redirect to those successful pages. Old hash links migrate client-side because fragments never reach the server. |
| 11 | Alt text | Every rendered image has alt; meaningful images described and decorative images empty. |
| 12 | WebP | Remaining stock JPEG photo references converted to WebP. PNG retained for transparent branding; JPEG retained for social sharing. Sanity image URLs request automatic optimized formats. |
| 13 | Lazy loading | Below-fold photos lazy-loaded; above-fold page covers kept eager. Existing responsive refinery srcset retained. |
| 14 | Organization schema | Confirmed company/contact/address, plus BlogPosting on guides. JSON parsed in automated checks. |
| 15 | Breadcrumbs | Interior visible breadcrumbs and matching BreadcrumbList data checked. |
| 16 | Internal links | Clean crawlable bilingual links, language switches, product links, guide contents and related guides. All rendered internal destinations checked. |
| 17 | Google Analytics | GTM-W9N2MVZ4 installed with data layer initialized first and noscript iframe. Its published container already contains G-5ZWPWXLM4H; no second GA4 loader added. No form personal data is pushed to Analytics. Advertising storage, ad user data, ad personalization and Google signals are denied/disabled by default. Studio uses its own HTML and has no marketing tag. |
| 18 | Search Console | Ownership verified under rerolrefinery@gmail.com using the permanent HTML tag. Sitemap submitted successfully and resubmitted after validating public HTTP 200/XML with 34 URLs. Google currently reports “Couldn’t fetch”; successful Google processing/indexing is not claimed. This external fetch status remains open. |
| 19 | Privacy policy | English and Kannada pages linked sitewide and at form review. Covers hosting, Sanity, Google measurement, private Google Sheets enquiry storage, email and photos. |
| 20 | Working contact form | Google Apps Script saves enquiries to a private Google Sheet owned by rerolrefinery@gmail.com and emails that inbox. Validation, review, photo limits, honeypot, timeout, formula escaping and retry references are retained. Storage, duplicate retry and email receipt including a PNG attachment verified on 2 December 2026. |

## Validation

- `npm run build`: TypeScript, browser bundle, SSR bundle and Studio.
- `node scripts/check-launch.mjs`: 34 routes, metadata, canonicals, language alternates, schema, assets, internal destinations, sitemap/robots and real 404s.
- Browser: contact validation and review, no hydration errors; mobile homepage; Kannada guide language/canonical and no horizontal overflow.
- Production: English/Kannada SSR, canonical URLs, homepage aliases, real 404, robots, valid sitemap XML and old hash-link migration checked successfully. Search Console ownership verified; Google sitemap processing remains unresolved as above.
- Google forms delivery: clearly marked contact and pickup tests recorded in the private sheet; notifications arrived in rerolrefinery@gmail.com, including the test image. Duplicate reference returned success without adding a row or sending another email.

## Maintenance

Public blog content and sitemap read Sanity with short caching; new published articles do not need a Vercel rebuild. Keep the verification meta tag. Check the live sitemap after changing page/product routes. Keep GA4 managed in the supplied GTM container to prevent duplicate page views. Monitor the private enquiry sheet’s Email status column. A Pending row is saved but its notification needs a retry; do not delete or reorder the header fields. Google MailApp consumer-account email quotas apply. Do not send visitor names, phones, emails, messages or photos to Analytics.
