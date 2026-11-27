# Contributing to LocalLive

Thank you for helping. LocalLive is deliberately small and simple: offline, local, and easy for non-technical hosts.

## Setup
1. Install Node.js 22 or newer.
2. `npm install`
3. `npm run lint && npm run typecheck && npm test`

## Workflow
1. Open or find an issue. For anything that changes the API, network needs or dependencies, discuss it first and write an ADR (`docs/adr/000-template.md`).
2. Branch from `main`. Keep pull requests small and focused.
3. Write tests first for the host service and API.
4. Run lint, typecheck and tests. If you changed media or audio code, try it on a real phone.
5. Update the docs in the same pull request. API changes update `docs/API.md`.
6. Add a line to `CHANGELOG.md` under "Unreleased".
7. Sign off your commits (`git commit -s`). This certifies the Developer Certificate of Origin (https://developercertificate.org).

## Standards
- Strict TypeScript. Small modules. No global state outside the start-up file.
- Conventional commit messages: `feat:`, `fix:`, `docs:`, `chore:`, `test:`.
- Dependencies are pinned through the lockfile. The media server version is pinned in `scripts/`.
- `main` stays releasable. CI must pass and one review is required.

## What we will not merge
Audience microphone, chat, in-app raise hand, accounts, cloud services, or anything that needs the internet at run time. See `docs/ROADMAP.md`.

## Reporting bugs
Use the bug template and attach the diagnostics bundle. Tell us the router or access point and the number of viewers.

Be kind. See `CODE_OF_CONDUCT.md`. Report security problems privately (see `SECURITY.md`).
