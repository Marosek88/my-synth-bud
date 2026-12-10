# CLAUDE.md - My Synth Bud

> Auto-loaded by Claude Code. Keep it short and current; history goes in the devlog, decisions in ADRs.

## What this is

**My Synth Bud** is a portfolio project with two deliverables:

1. **The app** (`apps/app`) - an AI assistant that (a) takes and organizes notes and (b) helps organize physical
   items at home, using image analysis to work out what goes where. One codebase for **web, iOS and Android**.
2. **The portfolio site** (`apps/portfolio`) - premise, architecture/implementation details, the public build log,
   and links (live app, GitHub, LinkedIn).

The project is shown off two ways at once: as a working product, and as a transparent record of how it was built.
That makes the build log a deliverable, not an afterthought.

## Stack (see `docs/decisions/` for the why)

| Area | Choice |
|---|---|
| App | Expo SDK 58 + Expo Router (React Native 0.88, React 19, TypeScript), web via react-native-web |
| Portfolio | Astro 7, static output, content collections read `devlog/daily/*.md` |
| Backend (planned) | AWS serverless: API Gateway + Lambda, infra as code with AWS CDK (TypeScript) in `infra/` |
| AI (planned) | Amazon Bedrock |
| Repo | npm workspaces monorepo, GitHub `Marosek88/my-synth-bud` |
| Tracking | Jira project `MSB`, Confluence space `MSB` (site sweettownstudios.atlassian.net) |

## Layout

```
apps/app/          Expo app (routes in src/app/) - read apps/app/AGENTS.md before touching Expo APIs
apps/portfolio/    Astro site
infra/             AWS CDK (not yet scaffolded)
devlog/raw/        auto-captured prompts/responses, one JSONL per day (gitignored)
devlog/daily/      condensed daily entries, published on the portfolio
docs/decisions/    ADRs, numbered: 0001-short-title.md
.claude/           hooks (logging) and skills (/devlog)
```

## Working rules

- **Expo changes every SDK.** Do not trust memory for Expo/RN APIs: follow `apps/app/AGENTS.md`, use
  `npx expo install <pkg>` (never plain `npm install`) inside `apps/app`.
- **Jira first.** Each piece of work has an `MSB-<n>` ticket. Branch `MSB-<n>-short-slug`, and put the key at the
  start of each commit subject: `MSB-12: add notes list screen`.
- **Decisions get an ADR.** Any choice a reviewer might ask "why?" about (a library, a service, a trade-off) gets
  a short file in `docs/decisions/` using `docs/decisions/0000-template.md`. Then mirror the one-line outcome on the
  Confluence page **Architecture & Decisions** (id `5767169`).
- **Logging is automatic; condensing is not.** Hooks record every prompt and final reply to `devlog/raw/`.
  At the end of a work day, run **`/devlog`** to write `devlog/daily/YYYY-MM-DD.md`. If you notice a day with raw
  logs but no daily entry, mention it.
- **Secrets never enter the repo or the logs.** Config via env vars / AWS SSM; `.env*` is gitignored. Do not paste
  keys into prompts - the hook redacts common formats but is a safety net, not a guarantee.
- **Done means verified.** Typecheck + lint before calling app work done (`npm run check`). Say plainly what was
  and was not run.
- **Writing:** no em dashes, use " - ". Public-facing text (portfolio, daily logs) is for recruiters and engineers:
  specific, plain, no hype.
- Commit often; never run destructive git commands (reset --hard, checkout of files, force push) without asking.

## Commands (from the repo root)

```bash
npm install                 # all workspaces
npm run app                 # Expo dev server (press w / i / a)
npm run app:web             # app in the browser
npm run portfolio           # portfolio dev server
npm run build:portfolio     # static build to apps/portfolio/dist
npm run check               # typecheck app + portfolio
```

## Status

Skeleton only (2026-12-10): default Expo template, minimal Astro site with Home / Build log pages, logging hooks,
`/devlog` skill. Nothing deployed. Next: see `docs/decisions/0001-monorepo-and-stack.md` "Open questions".
