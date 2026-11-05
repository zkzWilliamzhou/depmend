# Reachability Engine — Implementation Plan

Package: `@depmend/reachability` (v1 — static import/call-graph reachability analysis)
Root design doc: `docs/superpowers/specs/2026-11-05-depmend-design.md` (APPROVED)

## Method

TDD red-green-refactor. Every function:
1. Write a failing test in `packages/reachability/tests/` → run `npx vitest run` → observe failure (RED).
2. Write minimal source code in `packages/reachability/src/` → run tests → pass (GREEN).
3. Refactor (keep behavior identical), re-run tests.
4. Commit.

Verification for every file:
- `npx tsc --noEmit` compiles with no errors (TypeScript strict, src only).
- `npx vitest run` passes all tests.
- Every exported function has a JSDoc comment.

## Deliverables (all complete)

- `packages/reachability/src/types.ts` — `ReachabilityResult`, `CallGraphNode`, `Vulnerability`, `ImportResult`, `CallGraphEdge`, `CallGraph`
- `packages/reachability/src/import-analyzer.ts` — `analyzeImports(sourceFiles)`
- `packages/reachability/src/call-graph.ts` — `buildCallGraph(importResults)`
- `packages/reachability/src/reachability.ts` — `checkReachability(vuln, importResults)`
- `packages/reachability/src/index.ts` — public exports
- `packages/reachability/tests/` — vitest tests + `tests/fixtures/` source fixtures
- `packages/reachability/PLAN.md` (this file)

## Verification (last run)

- `tsc --noEmit`: exit 0, no errors
- `vitest run`: 11 tests passed across 3 test files
- All exported functions have JSDoc comments
- TypeScript strict mode
