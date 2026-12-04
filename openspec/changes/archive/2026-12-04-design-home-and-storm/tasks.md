## 1. Home
- [x] 1.1 Add the 7v2 RainyGirl SVG to `web/src/assets/landing/` and the new bolt to `web/public/landing/bolt.svg`; inline the art in `Landing.tsx`
- [x] 1.2 Match the hero size and bolt position to frame 770:5147; keep the rain-loop animation and reduced-motion rule
- [x] 1.3 How to use: heading + four `StepCard` links in step order; responsive grid
- [x] 1.4 Remove the old `rain-girl.svg` once nothing imports it

## 2. Storm
- [x] 2.1 One HUD bar bottom-left holding the Rain and Thunder pills (separate sliders kept); 7v2 pill styles
- [x] 2.2 Hint text "Press Esc or click the cloud to go back", bottom-right
- [x] 2.3 Escape goes back (or home), sound stops
- [x] 2.4 Breadcrumbs readable over the rain

## 3. Checks
- [x] 3.1 `npm run build`; tests pass
- [x] 3.2 Browser at 1440px vs frames 0.1 and 0.2; bolt → Storm → Esc → Home; cards link to their sections
