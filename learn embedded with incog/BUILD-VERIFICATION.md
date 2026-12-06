# V6 verification record

## Source and content checks completed

- TypeScript/TSX syntax transpilation check: passed for the application source files.
- Strict TypeScript check against temporary ambient declarations for unavailable framework packages: passed. This checks the project's own source types, but is not a replacement for checking against the installed Next.js/React package declarations.
- CSS parsed successfully with PostCSS.
- Curriculum integrity check: 17 learning paths, 124 modules and 308 lessons.
- No duplicate course-module IDs or lesson IDs.
- No incomplete lesson records in the required curriculum fields.
- Every lesson has assumptions, reasoning guidance, common pitfalls, practice prompts and a practical investigation.
- 44 high-priority lessons have additional topic-specific equation, derivation, boundary and worked-practice enrichment.
- Reference Desk data: 40 glossary entries and 19 equation references.

## Not verified in this environment

A full Next.js production build was not completed. Installing the project dependencies from the package registry repeatedly timed out in the build environment, and the project does not include `node_modules` in the archive. After extracting the project on a machine with npm registry access, run:

```bash
npm install
npm run typecheck
npm run build
```

Resolve any environment-specific build errors before deploying. Do not treat the static checks above as proof that a production deployment has succeeded.
