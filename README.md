# Tally website

The product, pricing, privacy and terms pages for the Tally app, built with
[Astro](https://astro.build) and [Tailwind CSS](https://tailwindcss.com), and served by GitHub Pages.

| Page | Address |
|---|---|
| Product, with a try-it demo | https://achinthadilesha.github.io/tally-site/ |
| Pricing | https://achinthadilesha.github.io/tally-site/pricing/ (`#free`, `#monthly`, `#yearly`, `#lifetime`, `#compare`) |
| Privacy | https://achinthadilesha.github.io/tally-site/privacy/ |
| Terms | https://achinthadilesha.github.io/tally-site/terms/ |

Published by Dilesha Studio. Support: achinthadev97@gmail.com.

## Working on it

```
npm install
npm run dev       # http://localhost:4321/tally-site/
npm run build     # into dist/
```

A push to `main` builds and publishes the site (`.github/workflows/deploy.yml`).

| Where | What |
|---|---|
| `src/data/site.ts` | Prices, plan limits, questions, contact details |
| `src/data/demo.ts` | The demo's categories and sample records |
| `src/pages` | The pages |
| `src/styles/global.css` | Colours (the same as the app's) and all the styling |
| `src/scripts` | Theme switching, appearing, pointer effects and the demo |
| `public/assets/img` | Screenshots rendered from the app, and social images |

Scroll effects use CSS scroll timelines; browsers without them show the finished
layout. Everything stays still for visitors who ask for reduced motion.
`?theme=light|dark` and `?accent=violet|blue|teal|pink|orange|graphite` open a page a certain way.

Fonts: Inter and Space Grotesk, under the SIL Open Font License (see `src/assets/fonts`).
