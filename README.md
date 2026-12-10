# My Synth Bud

An AI assistant that organizes your notes and helps you find a place for the things in your home, using image
analysis. Runs on web, iOS and Android. Built in the open: every working day is logged.

| Part | Path | Tech |
|---|---|---|
| App | `apps/app` | Expo + React Native (web, iOS, Android) |
| Portfolio site | `apps/portfolio` | Astro |
| Infrastructure | `infra/` (planned) | AWS CDK, Lambda, API Gateway, Bedrock |
| Build log | `devlog/daily/` | Markdown, published on the portfolio |
| Decisions | `docs/decisions/` | ADRs |

## Getting started

```bash
npm install
npm run app          # Expo dev server
npm run portfolio    # portfolio at http://localhost:4321
```

Requires Node 22+.

## How the build log works

Claude Code hooks (`.claude/settings.json`) record every prompt and reply into `devlog/raw/` (kept local). The
`/devlog` skill condenses a day into `devlog/daily/YYYY-MM-DD.md`, which the portfolio publishes.
