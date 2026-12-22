---
title: milehighcoder.com
subdir: Project
repo: https://github.com/mblackman/milehighcoder-site
description: My personal portfolio and tinkering hub built with Eleventy, Liquid, Tailwind CSS v4, and Cloudflare Pages Functions.
splash: /images/projects/mile-high-coder-splash.jpg
activeDevelopment: true
date: 2024-01-25
endDate:
type: personal-project
category: experiments
tech:
  - Eleventy
  - Liquid
  - Tailwind CSS v4
  - Cloudflare Pages
  - D1
---

`milehighcoder.com` is my personal portfolio, technical writing home, and low-bloat web playground. It pairs statically generated Eleventy pages with lightweight Cloudflare Pages Functions for interactive experiments like the `/dreams` constellation guestbook.

## Architecture & Highlights

- **Static-First Eleventy + Liquid:** Pre-renders pages, Atom RSS feeds, and sitemaps with zero client-side framework overhead.
- **Tailwind CSS v4 Design System:** Uses CSS-first `@theme inline` tokens, native `light-dark()` color schemes, self-hosted variable WOFF2 fonts, and a zero-FOUC system-reverting theme toggle.
- **Cloudflare Pages Functions + D1 (`/dreams`):** Powers a moderated visitor constellation guestbook backed by Cloudflare D1, KV rate-limiting, and Turnstile bot protection.
- **Automated Deployment:** Builds and deploys directly from GitHub on push to Cloudflare Pages.
