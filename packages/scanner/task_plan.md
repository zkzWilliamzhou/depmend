# depmend scanner — Round 7 edge-case fixes

## Goal
Fix 2 MEDIUM edge cases in `packages/scanner` per boss directives, TDD-style:
1. `findVulnerabilities` must return `[]` for empty/undefined/unparseable versions (no false positives).
2. `scan()` must throw when `projectRoot` is not a directory (file / nonexistent).

## Tasks
- [x] Write failing tests for Fix 1 (vulnerability-db.test.ts): "" → [], undefined → [], "abc" → [], "1.0.0" → normal.
- [x] Write failing tests for Fix 2 (scanner.test.ts): file path → throws, nonexistent → throws, valid dir → works.
- [x] Run vitest to confirm RED (new tests fail).
- [x] Implement `isValidVersion` + guard in vulnerability-db.ts.
- [x] Implement directory verification in scanner.ts `scan()`.
- [x] Run `tsc --noEmit` (exit 0).
- [x] Run `vitest run` (all pass).
- [x] Commit.

## Constraints
- TDD: tests first, then implementation.
- JSDoc on all exports/helpers; TypeScript strict mode.
- Function freeze: behavior unchanged for valid inputs.
- No faking; tests must actually pass.
