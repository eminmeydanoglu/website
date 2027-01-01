# Website Project - Agent Instructions

Personal website for Emin Meydanoğlu (meydanoglu.com).

## Tech Stack

- **Framework:** Next.js 15.4 (App Router)
- **Styling:** Tailwind CSS 4
- **Content:** Contentlayer2 (MDX blog posts)
- **Package Manager:** Yarn 3.6.1
- **Deployment:** Vercel (auto-deploys `main` of `eminmeydanoglu/website`; meydanoglu.com DNS → Vercel). The `pages.yml` GitHub Pages workflow is vestigial — Actions have never run on this repo. `eminmeydanoglu/eminmeydanoglu.github.io` is a separate legacy-Pages repo used for one-off static pages (e.g. soru27-cozum), not the main site.

## Project Structure

```
app/                  # Next.js App Router pages
├── page.tsx          # Homepage (Main component with blog list)
├── blog/             # Blog listing and [slug] pages
├── cv/               # CV pages rendered from cv.pdf
├── tags/             # Tag-based filtering
├── layout.tsx        # Root layout with providers
└── Main.tsx          # Main homepage component

components/           # Reusable UI components
├── ui/               # Base UI primitives

data/
├── blog/             # MDX blog posts
├── authors/          # Author MDX profiles (en/tr)
├── siteMetadata.js   # Site config (title, social, analytics)
└── headerNavLinks.ts # Navigation links

layouts/              # Page layout templates
├── PostLayout.tsx    # Blog post layout
├── AuthorLayout.tsx  # Author page layout
└── ListLayout.tsx    # Blog list layouts

lib/                  # Utilities
├── i18n.ts           # Internationalization helpers
└── LanguageContext.tsx

css/
├── tailwind.css      # Tailwind entry
└── prism.css         # Code highlighting

public/static/        # Static assets
├── images/           # Blog images, avatar
├── favicons/         # Favicon set
└── cv.pdf            # Resume PDF
```

## Commands

```bash
yarn install          # Install dependencies
yarn dev              # Start dev server (localhost:3000)
yarn build            # Build for production
yarn serve            # Serve production build
yarn lint             # ESLint + Prettier
```

## Content Authoring

Blog posts go in `data/blog/` as MDX files with frontmatter:

```mdx
---
title: 'Post Title'
date: '2025-01-30'
tags: ['tag1', 'tag2']
draft: false
summary: 'Brief description'
---

Content here...
```

## Key Files to Modify

| Goal                    | File                          |
| ----------------------- | ----------------------------- |
| Site title/social links | `data/siteMetadata.js`        |
| Navigation              | `data/headerNavLinks.ts`      |
| Homepage layout         | `app/Main.tsx`                |
| Blog post appearance    | `layouts/PostLayout.tsx`      |
| Styling                 | `css/tailwind.css`            |
| Author bio              | `data/authors/default.en.mdx` |

## Environment Variables

Copy `.env.example` to `.env.local`. Optional integrations:

- Giscus comments (GitHub Discussions)
- Umami/Plausible analytics
- Newsletter (Buttondown)

## Notes for Agents

- Turkish content uses `.tr.mdx` suffix (e.g., `default.tr.mdx`)
- Images referenced in posts go to `public/static/images/`
- Contentlayer auto-generates types at build time
- Use `contentlayer.config.ts` to modify content schema

## Editorial Pastel Design System (2026-08 redesign)

Works in Progress-inspired redesign. Read `design-drafts/DESIGN.md` (tokens,
roles, Do/Don'ts) and `docs/EDITORIAL_REDESIGN_BRIEF.md` (owner requirements)
before touching visual code.

- **Theme:** `css/tailwind.css` `@theme` — paper/ink tokens, sage `primary`,
  5 curated panel pastels (`--color-tint-*`). Fonts: Playfair (display),
  Newsreader (prose), IBM Plex Mono (meta/nav), Inter (UI), all latin-ext.
- **Homepage:** writings-first — no author hero. Aligned grid in
  `components/GalleryGrid.tsx` (dense flow, every 5th card spans 2 cols,
  rows share top edges — no stagger; owner rejected the scattered look),
  cards are `components/EditorialCard.tsx` (artwork +
  tinted overlapping panel). About/CV moved to `app/about/` behind the
  header avatar.
- **Panel tints:** `lib/post-tints.ts` reads `data/post-tints.json`
  (slug → pastel hex), falling back to a slug hash. Never use raw-extracted
  colors — always snap to the curated set.
- **Cover art:** AI-generated classical-oil-painting covers live in
  `public/static/images/generated/<slug>.png`, referenced from each post's
  `thumbnail` frontmatter. Pipeline: `scripts/generate-covers.sh` (codex
  imagegen, one prompt per post) → `scripts/extract-tints.mjs` (dominant hue
  → nearest pastel, capped at 2 uses per tint). New posts need both.
- **OG images:** `scripts/generate-og-images.mjs` (runs at the start of
  `yarn build`) renders per-post social cards to `public/static/og/<slug>.png`
  — paper background, cover art in a full-height right column, Playfair
  title, Plex Mono meta, tint chip from `data/post-tints.json`. Brand fonts
  are checked into `scripts/fonts/` (OFL) and wired into sharp/libvips via
  a generated fontconfig file (SVG @font-face embedding does NOT work with
  the vendored librsvg — don't try). New posts just need a `thumbnail`.
- **CV:** `/cv` shows page images, never an embedded PDF (browsers without an
  inline viewer, e.g. Android Chrome, break). `scripts/generate-cv-pages.mjs`
  (runs in `yarn build` and `yarn dev`) renders `public/static/cv.pdf` to the
  git-ignored `public/static/cv/`. To update the CV just replace `cv.pdf`.
- **26 design skills** live in `.agents/skills/` (project scope) — use the
  critique-* and ui-design skills when iterating on visuals.
- Reference/baseline screenshots: `ref-*.jpeg`, `baseline-*.jpeg`,
  `redesign-v*.jpeg` in repo root.
