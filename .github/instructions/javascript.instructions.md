---
applyTo: '**/*.{html,css,js}'
description: 'JavaScript (with HTML and CSS) layering, forbidden patterns and check commands.'
---

# JavaScript (with HTML and CSS)

## Layering

| Path | Contains | Dependencies |
| --- | --- | --- |
| `index.html` | Semantic controls and local entry point | `style.css`, `data.js`, `script.js` via relative links |
| `style.css` | TV layout, focus, reduced-motion and fallback styling | No external assets |
| `data.js` | Quiz records and relative media mappings | No DOM, network, or playback code |
| `script.js` | Navigation, reveal, timing, media recovery and playback coordination | Quiz records and browser APIs |

## Forbidden

No runtime `fetch`, ES modules, CDN assets, absolute or machine-specific URLs, server routes, or build-generated runtime files. Do not depend on autoplay, a successful media load before rendering navigation, or unhandled `play()` promises.

## Checks

`SHELL-01` establishes the development-only test harness and records its exact validation commands. No automated test, type-check, lint, or format commands exist at kickoff. Do not add a build requirement to launch the quiz.
