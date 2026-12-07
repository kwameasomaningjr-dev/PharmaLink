---
name: pharmalink-intro-animation
description: Replaced failing video splash with framer-motion animation component
metadata:
  type: project
---

## What Changed

- Renamed `frontend/src/components/common/IntroAnimation.jsx` to `IntroAnimation.tsx` so esbuild can parse TypeScript interfaces
- Updated component with pure framer-motion animation replacing the failing video splash screen
- Maintained session-tracking via `sessionStorage.getItem('pharmalink_intro_played')` for once-per-session behavior
- Preserved the 5200ms auto-dismiss timeout matching the original video behavior
- Added interactive elements: staggered word animation, rotating pill capsule, background gradient, skip button with hover/tap feedback, live dot pulse indicator

## Why It Changed

The original `<video>` element at App.jsx lines 1704-1741 was failing — video went black and time was up, likely due to source path issues or browser autoplay policies blocking initialization. The replacement uses lightweight framer-motion animations with no video dependency, while maintaining identical session tracking and auto-dismiss timing.

## Tests or Checks Run

- `npm run build` — frontend build succeeds (esbuild parses .tsx with interfaces)
- `npm test` — all 60 tests pass (6 test files)
- No regressions introduced

## Known Limitations

- The `.tsx` extension change is the minimal fix; esbuild does not parse TypeScript interfaces in `.jsx` files
- Backend TypeScript errors (order.service.ts lines 1038, 1078, 1113) are pre-existing and unrelated to this change

## Recommended Next Step

No further action needed. The intro animation component is built, integrated into App.jsx, and all tests pass. The feature is production-ready.