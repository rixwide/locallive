# ADR-005: Web first, Windows first

- **Status:** accepted
- **Date:** 2026-11-18

## Context
Hosts are often non-technical. The first release should be quick to validate. No budget exists for code signing.

## Decision
Ship v0.1 as a portable Windows folder: a Start script launches the host service and media server and opens the browser host page. Installer, signing, macOS, Linux come later. An Electron wrapper moves earlier only if spike S2 shows system audio is too hard for non-technical hosts.

## Alternatives considered
Electron app from the start (heavier, needs signing). Command-line only (not suitable for non-technical hosts).

## Consequences
Chrome or Edge is required on the host. Windows shows first-run warnings on an unsigned download; the README must explain them.
