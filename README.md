# Science in Entertainment

A blog built with [Astro](https://astro.build). Posts are Markdown files.

## Write a post

Make a folder in `src/content/posts/`. Its name becomes the address, so `science-of-warp-drive` is served at `/posts/science-of-warp-drive/`. Put `index.md` and the post's images in it.

```markdown
---
title: Could a warp drive actually work?
description: One or two sentences, up to 170 characters. Shown on cards and in search results.
date: 2026-12-31
show: Star Trek
topics: [Physics, Space travel]
cover: ./cover.jpg
coverAlt: What the picture shows
draft: true
---

Text, with a [link](https://example.com).

![What the picture shows](./diagram.png)
*An optional caption, on the line right after the image.*
```

- Shows and topics get their own pages automatically. Spell them the same way each time.
- Covers look best at 1200 × 630 pixels. JPG, PNG, WebP and SVG all work.
- Posts with `draft: true` never appear on the live site. Remove the line to publish.

For the style of the blog, see the [writing guide](WRITING.md).

## Hosting

Cloudflare Workers builds the site from this repository (`wrangler.jsonc`). Pushing to `main` updates the live site. Any other branch gets a preview link that includes drafts.

## Commands

| Command | What it does |
| --- | --- |
| `npm install` | Installs everything, once |
| `npm run dev` | Runs the site locally, with drafts |
| `npm run build` | Builds the live site into `dist/`, without drafts |
| `SHOW_DRAFTS=true npm run build` | Builds the site with drafts, for a preview host |
| `npm run preview:page` | Packs the whole site, with drafts, into `.preview/index.html` |
| `node scripts/art.mjs` | Redraws the posts' figures |
| `node scripts/covers-3d.mjs weapons` | Redraws a post's 3D cover, `weapons`, `warp` or `shields` (needs Playwright) |
| `npm run check` | Checks the code for type errors |

The blog's name, address and description are in `src/site.ts`.
