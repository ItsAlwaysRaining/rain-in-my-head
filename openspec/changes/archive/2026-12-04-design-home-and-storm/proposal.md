# Proposal

## Why

Chunk 2 of 8 for the Figma **7v2 prototype_product** redesign. The home page and Storm are the first things a visitor sees; 7v2 gives Home new hero art with the neon wordmark and a "How to use" row that explains the four steps in the new top bar, and moves Storm's controls into one HUD bar.

## What Changes

- **Home** (frame 0.1, node 770:5145): replace the Rain Girl art with the 7v2 "RainyGirl" export (arched neon wordmark, cloud, figure, rain) and the new lightning bolt, which still opens Storm. The rain loop keeps animating as today.
- **Home, How to use** (node 770:5206): a heading and four step cards (Browse, Recipes, Dig Deep, Generate Playlist). Each card is a link to its section, with the step number, a one-line title and a short description. On narrow screens the cards stack.
- **Storm** (frame 0.2, node 770:5149): Rain and Thunder controls sit in one HUD bar bottom-left, styled as 7v2 pills; the hint reads "Press Esc or click the cloud to go back". **Escape now returns to the previous page** (home if there is none). Breadcrumbs show over the rain.
- **Kept on purpose:** separate Rain and Thunder volume sliders (issue #39), although the Figma frame shows one shared Volume. Owner decision 2026-12-04; Figma to be updated to match.

## Capabilities

### New Capabilities
- `home-page`: the hero, the bolt to Storm, and the How to use step cards.

### Modified Capabilities
- `storm-page`: Escape leaves Storm.

## Impact

- Code: `web/src/pages/Landing.tsx` + `.module.css`, `web/src/assets/landing/` (new SVG), `web/public/landing/bolt.svg`, `web/src/pages/Storm.tsx` + `.module.css`.
- No API, data or access changes.
