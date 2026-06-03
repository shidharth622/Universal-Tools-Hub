# Build Report

Generated: 2026-05-26

This file records the final command pass for the 2026-05-26 audit.

## Commands

| Command | Status | Notes |
|---|---|---|
| `git status --short --branch` | Passed | Repo already had many existing modified/untracked files; no checkpoint commit was created. |
| `npm install` | Passed | Dependencies were already up to date. npm reported 11 audit advisories. |
| `npm audit --audit-level=moderate` | Failed with advisories | 10 moderate and 1 high advisory, mainly `firebase` transitive `undici` plus `qs`. Do not auto-fix blindly; update dependencies in a controlled pass. |
| `npm run audit:tools` | Passed | Generated tool validation report for 544 tools. |
| `npm run typecheck` | Passed | `tsc --noEmit` completed successfully. |
| `npm run build` | Passed | Vite build completed successfully. Warning: large chunks remain (`pdf` and main index bundle). |
| `npm test` | Passed | Formula checks passed. |
| `npm run lint` | Not available | No lint script exists in `package.json`; npm returned `Missing script: "lint"`. |
| Browser sanity check | Passed | `http://localhost:5173/trending?category=travel-tools` loaded 35 travel tools and did not show the false empty state. |

## Remaining Notes

- Build passed with a Vite warning about chunks larger than 500 kB.
- That warning is not a build failure, but code splitting/lazy loading is recommended later.
- Dependency advisories should be handled with a planned dependency update, especially Firebase SDK/transitive `undici`.
