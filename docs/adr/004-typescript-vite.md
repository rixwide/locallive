# ADR-004: TypeScript with Vite and npm workspaces

- **Status:** accepted
- **Date:** 2026-11-18

## Context
The media client library must be bundled to work offline. Open-source contributors benefit from types.

## Decision
Use strict TypeScript, Vite for the web app, npm workspaces for apps and packages, Vitest for tests.

## Alternatives considered
Plain JavaScript with no build step (cannot bundle the client library offline without tooling).

## Consequences
A build step. Slightly higher setup cost for contributors, offset by type safety.
