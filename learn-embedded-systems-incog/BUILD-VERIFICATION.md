# INCOG Embedded Academy V9 — Build Verification

## Source and scope
- Base application: uploaded `INCOG-Embedded-Academy-Dark-Mode-v7(1).zip` (package version 7.0.0).
- Theme reference: uploaded `INCOG-Embedded-Academy-Themes-v8(1).zip` (package version 2.0.0).
- V7 remains the curriculum and application foundation. V8 contributes the six palette definitions and theme-selection design; its older curriculum/application is not used.

## Preserved V7 content
- 17 learning paths
- 124 modules
- 308 lessons
- Textbook lesson structure and lesson enrichment
- Diagrams and engineering illustrations
- Reference Desk (glossary and equations)
- Local lesson-progress storage
- Existing course, module, lesson, and reference navigation

## V9 theme integration
- Premium Ivory
- Midnight Blue
- Midnight Green
- Obsidian Gold
- Royal Plum
- Arctic Slate

The selected theme is stored in browser local storage. Existing V7 `light` preference migrates to Premium Ivory; the new six-theme preference uses a separate storage key. Theme loading is gated so the initial default does not overwrite a saved selection.

## Checks performed
- ZIP integrity for both uploaded source archives: passed.
- V9 TSX transpilation using the installed TypeScript compiler: passed with no syntax diagnostics.
- V9 CSS parsing using PostCSS: passed.
- Curriculum data evaluated from the V9 source: 17 paths, 124 modules, 308 lessons.
- Six theme IDs and labels present in the V9 academy component: passed.

## Not verified in this environment
- Full `next build` / `npm run build`: not completed because dependency installation timed out and the project dependencies were not available locally.
- Browser visual QA, mobile-device QA, and live Vercel deployment: not performed.

Run `npm install` and `npm run build` from this project directory before deployment.
