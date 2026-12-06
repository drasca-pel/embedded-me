# Learn Embedded Systems with INCOG

A public, account-free embedded systems learning academy built with Next.js, TypeScript and local browser storage.

## Run locally
1. Install Node.js 20.9+.
2. Extract this project.
3. Run `npm install`.
4. Run `npm run dev`.
5. Open http://localhost:3000.

## Deploy to GitHub and Vercel
1. Create a GitHub repository, for example `learn-embedded-incog`.
2. Upload/push the contents of this folder to the repository root.
3. In Vercel, choose **Add New → Project**, import the repository, and keep the detected Next.js settings.
4. Deploy. No environment variables are required for the current account-free edition.

## Architecture
- `lib/curriculum.ts`: course catalogue and lesson content. Add modules and board tracks here.
- `components/academy.tsx`: responsive dashboard, navigation, search, progress and lesson reader.
- `app/globals.css`: visual system and responsive layout.
- Progress is stored in browser `localStorage` per device/browser. There is no login, server-side profile or cross-device sync.

## Content and engineering accuracy
The curriculum is a structured foundation and starter lesson library, not a claim that every topic is already a complete professional textbook. Extend each lesson with derivations, board-specific examples, lab procedures, assessment rubrics and references before selling it as a finished certification product. Verify hardware details against the exact MCU reference manual and datasheet.

## Adding content
Add a `Course` in `lib/curriculum.ts`, with unique IDs and lesson objects. For board-specific tracks, set `type: "board"` and a `board` label. The UI builds navigation and progress from the data.

## Images
The hero artwork is in `public/images/embedded-hero.png`. Replace it with properly licensed or original images as the platform grows.

## Appearance themes
The academy includes six independently scoped colour palettes: Premium Ivory, Midnight Blue, Midnight Green, Obsidian Gold, Royal Plum and Arctic Slate. Choose a palette from the theme selector in the top bar. The selection is saved locally in the browser. Theme tokens are scoped to `.app-shell[data-theme]` so palette changes do not alter the curriculum layout or unrelated page styles.
