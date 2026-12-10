# 0001 - Monorepo with Expo for the app and Astro for the portfolio

- **Date:** 2026-12-10
- **Status:** accepted
- **Jira:** -

## Context
Two deliverables: an AI assistant app that must run on web, iOS and Android, and a portfolio site that explains
the project and publishes its build log. Solo developer, so one language and one repo keep the overhead low. The
backend is planned as AWS serverless with Amazon Bedrock.

## Decision
- **One repo, npm workspaces** (`apps/app`, `apps/portfolio`, later `infra/` and shared `packages/`).
- **App: Expo (SDK 58) with Expo Router.** React Native for iOS/Android, react-native-web for the browser, file-based
  routing shared across all three. Web export is `static` so it can be hosted on S3 + CloudFront like the portfolio.
- **Portfolio: Astro, static output.** Content-first, ships almost no JavaScript, and its content collections read
  the daily build-log Markdown straight from `devlog/daily/`, so the log is published by just committing it.
- **Infra (planned): AWS CDK in TypeScript**, so the whole stack is one language.

## Alternatives considered
- **Flutter** - strong cross-platform story, but Dart splits the codebase from a TypeScript backend/infra and its
  web output is weaker for a public-facing demo.
- **Separate web app (Next.js) + React Native app** - two UIs to build and keep in sync for no portfolio gain.
- **Next.js for the portfolio** - fine, but heavier than a mostly static content site needs.
- **pnpm / Turborepo** - nicer at scale; npm workspaces are enough for two apps and avoid extra tooling. Revisit if
  build times or shared packages grow.
- **SST / Serverless Framework / Terraform** for infra - CDK chosen as AWS-native and TypeScript; to be confirmed in
  its own ADR when the backend starts.

## Consequences
- Expo APIs change every SDK; `apps/app/AGENTS.md` tells agents to check versioned docs instead of memory.
- Native builds and store submission will go through EAS (account and credentials still to set up).

## Open questions
- Hosting for the portfolio and web app: S3 + CloudFront via CDK (fits the AWS showcase) vs. a managed host.
- CI/CD: GitHub Actions for lint/typecheck, portfolio deploy, EAS builds.
- Auth for the app (Cognito?) and where notes/items are stored (DynamoDB + S3 for images?).
- Domain name.
