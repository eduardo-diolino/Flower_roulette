# Flower Coins Roulette – Project Guide

This project features an interactive roulette wheel with name selection, the AGNA doll as the spin trigger, balloons floating in the background (FLOWER COINS), and a grid of numbered balloons that reveal prizes after the spin.

## Project Commands
- Install dependencies: `npm install`
- Production build: `npm run build`
- Preview the build: `npm run preview` (serves the content from `dist/`)
- No linting or tests are configured in this template.

## High-Level Architecture
- Framework: React 18 + TypeScript + Vite 7
- Styles: Tailwind CSS + additional CSS rules in `src/index.css`
- Entry point: `src/main.tsx`
- Navigation and pages: React Router
  - `/` (WheelPage): wheel of fortune flow (spinning video → golden name → balloons)
  - `/config` (ConfigPage): configuration of names, numbering, and prizes by number
- Global state: Zustand in `src/store/useWheelStore.ts` (syncs `names`, `numbers`, and `prizeByNumber`)
- Assets: `public/assets/` (in production, reference using absolute paths `/assets/...`)
- Build output: `dist/`

### Main Flow
1. Configuration (in `/config`)
   - Names (separated by commas or line breaks)
   - Number of balloons and numbering (automatic or manual)
   - Prizes by number (one by one)
2. Drawing (in `/`)
   - Clicking the “Spin” button (or AGNA) starts `showVideo` and plays `/assets/spin.mp4`
   - At the end of the video, displays an overlay with the drawn name (floating in gold)
   - Opens a modal with a grid of numbered balloons to reveal the prize
3. Balloon selection
   - Balloon “pops” and reveals `prizeByNumber[n]`
   - The drawn name is removed from the list for the next round

## Important Guidelines
- Asset paths in production MUST be absolute: `/assets/...`
- After any code changes, run `npm run build` and check for TypeScript errors
- UI text in Portuguese; code (variables, comments) in English
- There is no backend; number→prize mapping occurs in memory per round

## UI/Styling
- “Spin” button with premium look (gold gradient, shine, and microinteractions):
  - Styling in `src/pages/WheelPage.tsx` (`spin-btn`, `spinner`, `btn-shine` classes)
  - Styles in `src/index.css` in the “Premium Spin Button styles” section (`.spin-btn`, `.spinner`, `spin360` and `sheenSweep` animations)
- Overlays and celebration:
  - Floating gold name: `prize-hero` and `float-gold` classes
  - Confetti: `confetti-layer` and `confetti-piece`
  - Modal balloons: `balloon` class with `--bg`

## Suggested Improvements
- Persist settings in the browser (localStorage)
- Spin/burst sound
- Simple protection for `/config`
