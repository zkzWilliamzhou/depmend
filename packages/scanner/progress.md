# Progress — depmend scanner Round 7 fixes

## Status
COMPLETE. Both fixes implemented, tested, verified.

## Verification (actual output)
- `cd packages/scanner && npx tsc --noEmit` → exit 0 (no output).
- `npx vitest run packages/scanner/tests` → Test Files 4 passed (4), Tests 37 passed (37). Duration 312ms.

## Changes
1. `packages/scanner/src/vulnerability-db.ts`
   - Added exported `isValidVersion(version: string): boolean` with JSDoc: true iff the version has at least one numeric release segment (ignores `v` prefix, `+` build metadata, `-` pre-release).
   - `findVulnerabilities` now returns `[]` early when `!isValidVersion(version)`, eliminating empty-string/"abc"/undefined false positives. Behavior unchanged for valid versions.
2. `packages/scanner/src/scanner.ts`
   - `scan()` now verifies `projectRoot` exists and is a directory via `fs.statSync`, throwing `new Error("Project root is not a directory: " + projectRoot)` for file or nonexistent paths.
3. Tests (TDD, written first, RED→GREEN):
   - `tests/vulnerability-db.test.ts`: "" → [], undefined → [], "abc" → [], valid → normal; plus `isValidVersion` unit cases.
   - `tests/scanner.test.ts`: file path → throws, nonexistent → throws, valid directory → works.

## Notes
- Function freeze respected: valid-input behavior unchanged; only invalid inputs are now validated.
- Tests are excluded from `tsc --noEmit` (scanner tsconfig include = src only), so `undefined` runtime args in tests do not affect typecheck.
