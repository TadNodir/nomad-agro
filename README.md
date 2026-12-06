# Nomad Agro — nomadagro.uz

The website of **Nomad Agro** ("NOMAD AGRO" LLC), a Tashkent-based exporter of dried fruits and nuts from Uzbekistan. It is a B2B site: wholesale buyers and importers browse the product range, check grades and packaging, and request a quote or a specification sheet.

**Live:** [nomadagro.uz](https://nomadagro.uz) · English at the root, Russian at [/ru](https://nomadagro.uz/ru), Uzbek at [/uz](https://nomadagro.uz/uz)

![Nomad Agro homepage](docs/images/homepage.png)

## What the site does

- **Shows the export range.** The catalog covers raisins, dried apricots, prunes, walnuts, peanuts and almonds. Each product group has its own page with grades, sizes and packaging.
- **Turns visitors into inquiries.** Every page leads to a quote request: a contact sheet with email, WhatsApp, Telegram and phone, and an inquiry form. Product cards have a "Request spec sheet" link that pre-fills the form with that product.
- **Shows no prices, on purpose.** Prices change daily with crop availability, so buyers are asked to get in touch for current rates.
- **Builds trust with documents.** The About page shows the ISO 22000:2018 certificate (with a PDF), HACCP, FDA registration and approval as an exporter to China. Partner reviews come from importers in Georgia, the UK, the Netherlands, Azerbaijan and China.
- **Helps first-time importers.** The Import Guide explains how buying from Uzbekistan works.
- **Speaks three languages.** All content is in English, Russian and Uzbek.

### Pages

| Path | Content |
|---|---|
| `/` | Scroll-driven homepage: hero, products, why us, about, reviews, contacts, plus a strip of key facts |
| `/catalog` | Full product range with grades and packaging, and a downloadable PDF catalog |
| `/catalog/<group>` | One page per product group: `raisins`, `dried-apricots`, `prunes`, `walnuts`, `peanuts`, `almonds` |
| `/about` | Company story, growing regions, process, certificates |
| `/reviews` | Partner reviews |
| `/import-guide` | Buyer's guide to importing from Uzbekistan |
| `/contacts` | Inquiry form, all contact channels, map, FAQ |
| `/privacy` | Privacy policy |

Russian and Uzbek versions live under `/ru/...` and `/uz/...`.

## Search results after the relaunch

The new site went live in early November 2026, replacing the old Russian site and the separate English site at en.nomadagro.uz. First month in Google Search Console:

![Google Search Console, first month after the relaunch](docs/images/search-console-first-month.png)

- **Impressions more than doubled:** from about 66 a day on the old site (25 Oct – 7 Nov) to about 155 a day in the last two weeks (22 Nov – 4 Dec).
- **Last 3 months in total:** 99 clicks, 4,170 impressions, average CTR 2.4%, average position 23.
- **Google's AI answers** (AI Overviews and AI Mode) showed the site 540 times and sent 21 clicks in the same period.

What made the difference:

- Every page is fully rendered on the server, so crawlers see the full text without running JavaScript.
- Separate, keyword-focused titles, descriptions, H1s and H2s per page and per language.
- `hreflang` alternates and a canonical URL on every page, plus an XML sitemap for all three languages.
- Structured data (JSON-LD): Organization with the ISO certificate, WebSite, BreadcrumbList, FAQPage and ItemList.
- Permanent redirects from every known URL of the old sites to the closest new page, so existing rankings carry over.
- IndexNow pings for Bing, Yandex and the AI search engines that use them.

## Tech stack

- [Next.js 15](https://nextjs.org) (App Router) with React 19 and TypeScript. Pages are pre-rendered at build time.
- [next-intl](https://next-intl.dev) for the three languages. English has no prefix (`localePrefix: 'as-needed'`).
- Tailwind CSS 3, Motion (Framer Motion) for animation, Lenis for smooth scrolling.
- [Web3Forms](https://web3forms.com) delivers the contact form to the company inbox.
- Hosted on [Vercel](https://vercel.com), with Vercel Web Analytics.

## Run it locally

Requirements: Node.js 18.18 or newer (developed on Node 22) and npm.

```bash
npm install
cp .env.example .env.local   # then fill in the key, see below
npm run dev                  # http://localhost:3000
```

To check the production build:

```bash
npm run build
npm run start
```

### Environment variables

| Variable | Needed for |
|---|---|
| `NEXT_PUBLIC_WEB3FORMS_ACCESS_KEY` | Sending the contact form. The site runs without it, but the form won't send. |

The key is public by design: Web3Forms requires the request to come from the browser and protects the key with its "Allowed Domains" setting. Details are in [.env.example](.env.example).

### Scripts

| Command | What it does |
|---|---|
| `npm run dev` | Development server |
| `npm run build` / `npm run start` | Production build and server |
| `npm run lint` | ESLint |
| `npm run indexnow` | After a deploy, tells Bing, Yandex and others which pages changed. Pass paths to send only those: `node scripts/indexnow.mjs /catalog /ru/catalog` |
| `node scripts/seo-baseline.mjs` | Builds the site, fetches every page's raw HTML without JavaScript and writes a crawlability report to `seo-baseline.md` |
| `node scripts/encode-hero-frames.mjs <src> <dst>` | Re-encodes the homepage animation frames as WebP. Needs `sharp` (`npm i -D sharp`). Write each new set to a new folder, because `/frames/*` is cached for a year. |

## Project structure

```
app/[locale]/        Pages (one folder per route); layout.tsx holds the navbar, footer and providers
app/sitemap.ts       XML sitemap with hreflang alternates
app/robots.ts        robots.txt
components/home/     Scroll-scrub homepage and the facts strip
components/layout/   Navbar, footer, language switcher
components/shared/   JSON-LD structured data
components/ui/       Buttons, sections, contact sheet
lib/site.ts          Site identity (name, address, URLs, languages): the one source for all SEO tags
lib/constants.ts     Company contacts, certificate details, navigation
lib/catalog.ts       Products, grades and packaging
lib/productPages.ts  The /catalog/<group> pages
messages/            Texts in en.json, ru.json, uz.json
public/frames/       Homepage animation frames (desktop and mobile sets)
public/images/       Product photos, certificates
next.config.ts       Security headers, caching, redirects from the old sites
```

## Editing content

- **Texts:** change the same key in `messages/en.json`, `ru.json` and `uz.json`. Every key must exist in all three files.
- **Products:** add or change items in `lib/catalog.ts`, add the product name to `catalog.items` in each messages file, and put the photo in `public/images/products/<id>.webp`. To replace an existing photo, save it as `<id>-v2.webp` (then v3, …) and set its version in `PHOTO_VERSION` in `lib/catalog.ts`, because browsers cache product images for 31 days.
- **Company details** (address, phones, emails, social profiles): `lib/site.ts` and `lib/constants.ts`. They feed the page footer, the contact page and the structured data at the same time.
- **Old URLs:** add a redirect in `next.config.ts` rather than deleting a page that has rankings.

## Deployment

The site is hosted on Vercel. Set `NEXT_PUBLIC_WEB3FORMS_ACCESS_KEY` in the Vercel project settings. After a deploy that changes content, run `npm run indexnow`.

---

Built by [IO Projects](https://ioprojects.ai).
