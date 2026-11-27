# Release checklist

1. All CI checks green on `main` (Windows, macOS, Linux).
2. Run the manual test matrix in `docs/TESTING.md`; write `docs/TEST_REPORT_vX.Y.md`.
3. Run the load test (S3 commands) at 100 simulated viewers; record the numbers.
4. Confirm the media server version pin and update `THIRD_PARTY_NOTICES.md`.
5. Make sure no development keys or test secrets are in the build.
6. Update `CHANGELOG.md` (move "Unreleased" to the new version with the date).
7. Bump the version, commit, tag `vX.Y.Z`.
8. Build the Windows portable zip in CI. Generate SHA-256 checksums.
9. Test the zip on a clean Windows 10 or 11 machine using only the README.
10. Publish a GitHub release with the zip, checksums and notes.
11. Update `PROJECT_CONTEXT.md`, `docs/RISKS.md` and `docs/ROADMAP.md`.
12. When signing is available, sign the Windows executables before step 10.
