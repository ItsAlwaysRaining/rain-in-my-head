# Design

## Context
Home (`Landing.tsx`) inlines the old Rain Girl SVG so CSS can light the rain lines in turn, with the bolt as a separate link on top. Storm (`Storm.tsx`) has two `SoundControl` pills and a hint pill. Both already follow the earlier Figma; 7v2 changes art, layout and one behaviour.

## Decisions
1. **Art:** the 7v2 "RainyGirl" SVG is inlined the same way (`?raw`), so the existing rain-loop CSS keeps working; its rain path ids match the old export's ("Line …"), checked at implementation. The new bolt replaces `public/landing/bolt.svg` at its Figma size (134×155) and position on the cloud. The wordmark is outlined paths in the SVG, so no "Playwrite US Modern" font load is needed; the SVG gets `role="img"` and the h1 stays for screen readers.
2. **Step cards:** a small `StepCard` in `Landing.tsx` built on the 7v2 HUD window style (title bar with name + mono "STEP N", body with title, description, Rain "Go to … →"). Figma's fixed 94px/145px text widths are a Figma auto-layout slip; text fills the card. Card 4's copy is generic ("Remove what you don't want, then send it to Spotify") instead of Figma's sample "62 songs from 3 sources". Grid: 4 columns ≥1100px, 2 columns 640–1099px, 1 below.
3. **Storm Escape:** `keydown` listener on window; ignores Escape when focus is in an `input[type=range]`? No: range inputs don't use Escape, so it always leaves. Goes `navigate(-1)` when `location.key !== "default"`, else `navigate("/")`. Closing audio is already handled on unmount.
4. **Separate volumes kept** (owner decision): each pill keeps its slider; the HUD bar holds both pills.

## Risks / Trade-offs
- New SVG is ~38 KB vs the old; fine for a hero.
- Escape conflicts: none on this page today.
