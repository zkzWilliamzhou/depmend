# Remediation Generator v1 — Implementation Plan

> **For agentic workers:** Implement this plan task-by-task. Each task ends with an independently testable deliverable (failing test → minimal code → passing test → commit).

**Goal:** Build `packages/remediation` (@depmend/remediation) v1: version bumps, breaking-change migration placeholders, test generation, changelog entry, and PR-diff assembly for autonomous fix PRs.

**Architecture:** Pure TypeScript functions with no runtime side effects. `types.ts` defines the domain model; `version-bumper.ts`, `migration-generator.ts`, `test-generator.ts`, `changelog.ts` each produce one piece of a `FixPlan`; `pr-diff-generator.ts` assembles them into a `PrDiff` (file→content map + summary); `index.ts` re-exports the public API. All functions are deterministic and synchronous.

**Tech Stack:** TypeScript (strict, ES2022, CommonJS), vitest for unit tests. No production dependencies.

**Spec:** `docs/superpowers/specs/2026-11-05-depmend-design.md` (remediation section: version bumps + breaking-change migrations + tests + changelog → PR diff).

## Global Constraints

- Language: TypeScript / Node.js; npm ecosystem v1.
- Strict mode: `tsc --noEmit` must pass with zero errors in `packages/remediation`.
- Every exported function must have a JSDoc comment.
- TDD: write a failing test first, watch it fail, implement minimal code, watch it pass, commit. Delete any code written before tests.
- No faking: no fabricated test results or behavior.
- Placeholder migrations/tests only (v1); real migration rules come later.
- `PrDiff.files` is `Map<string, string>` (file path → file content).

## Review Focus (input classes / failure modes pinned by tests)

1. Invalid semver input to `bumpVersion` → returns graceful result with all bump flags false (no throw).
2. `bumpVersion` equal versions → all flags false (no-op).
3. `bumpVersion` downgrade (target < current) → all flags false.
4. `generateMigrations` with `breaking=false` → empty array.
5. `generateMigrations` with `breaking=true` → non-empty array; every entry has non-empty `file`, `oldCode`, `newCode`, `description`.
6. `generateTests` always returns at least one test case; each has non-empty `file` and `content`.
7. `generateChangelogEntry` output contains package name, fromVersion, toVersion; breaking flag reflected in text.
8. `generatePrDiff` assembles migrations, tests, and changelog into `files` map; `summary` mentions the package name.

---

### Task 1: types.ts + test

**Files:**
- Create: `packages/remediation/src/types.ts`
- Test: `packages/remediation/tests/types.test.ts`

**Interfaces:**
- Produces: `Migration`, `TestCase`, `FixPlan`, `PrDiff` (used by all later tasks).

- [ ] **Step 1: Write the failing test**

```ts
import { describe, it, expect } from 'vitest';
import type { FixPlan, Migration, PrDiff, TestCase } from '../src/types';

describe('types', () => {
  it('defines the FixPlan/Migration/TestCase/PrDiff shape', () => {
    const migration: Migration = { file: 'src/x.ts', oldCode: 'a', newCode: 'b', description: 'd' };
    const testCase: TestCase = { file: 't.ts', content: 'c' };
    const plan: FixPlan = {
      packageName: 'pkg',
      fromVersion: '1.0.0',
      toVersion: '2.0.0',
      breaking: true,
      migrations: [migration],
      tests: [testCase],
      changelogEntry: 'changelog',
    };
    const diff: PrDiff = { files: new Map([['f.ts', 'c']]), summary: 's' };
    expect(plan.packageName).toBe('pkg');
    expect(plan.breaking).toBe(true);
    expect(diff.files.get('f.ts')).toBe('c');
    expect(diff.summary).toBe('s');
  });
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `npx vitest run tests/types.test.ts` from `packages/remediation`
Expected: FAIL (module `../src/types` does not exist)

- [ ] **Step 3: Implement `types.ts`**

Define the four interfaces exactly as in the spec, with JSDoc on each exported interface.

- [ ] **Step 4: Run test to verify it passes**

Run: `npx vitest run tests/types.test.ts`
Expected: PASS

- [ ] **Step 5: Commit**

---

### Task 2: version-bumper.ts + test

**Files:**
- Create: `packages/remediation/src/version-bumper.ts`
- Test: `packages/remediation/tests/version-bumper.test.ts`

**Interfaces:**
- Consumes: none.
- Produces: `bumpVersion(current: string, target: string): { from: string, to: string, major: boolean, minor: boolean, patch: boolean }`.

- [ ] **Step 1: Write the failing test** (patch/minor/major/equal/downgrade/invalid/v-prefix)

- [ ] **Step 2: Run test to verify it fails**

Run: `npx vitest run tests/version-bumper.test.ts`
Expected: FAIL (module does not exist)

- [ ] **Step 3: Implement `bumpVersion`**

Parse `major.minor.patch` (optional leading `v`). Compare; set exactly one of major/minor/patch true only when target is a strict increase at that level. Invalid input or non-increase → all flags false. JSDoc on the function.

- [ ] **Step 4: Run test to verify it passes**

Run: `npx vitest run tests/version-bumper.test.ts`
Expected: PASS

- [ ] **Step 5: Commit**

---

### Task 3: migration-generator.ts + test

**Files:**
- Create: `packages/remediation/src/migration-generator.ts`
- Test: `packages/remediation/tests/migration-generator.test.ts`

**Interfaces:**
- Consumes: `Migration` type from `types.ts` (Task 1).
- Produces: `generateMigrations(packageName, fromVersion, toVersion, breaking): Migration[]`.

- [ ] **Step 1: Write the failing test** (breaking=false → []; breaking=true → non-empty, well-shaped entries)

- [ ] **Step 2: Run test to verify it fails**

Run: `npx vitest run tests/migration-generator.test.ts`
Expected: FAIL

- [ ] **Step 3: Implement `generateMigrations`**

If `breaking=false` return `[]`. If `breaking=true` return placeholder migration entries (file paths, oldCode → newCode suggestions) referencing the package and versions. JSDoc on the function.

- [ ] **Step 4: Run test to verify it passes**

Run: `npx vitest run tests/migration-generator.test.ts`
Expected: PASS

- [ ] **Step 5: Commit**

---

### Task 4: test-generator.ts + test

**Files:**
- Create: `packages/remediation/src/test-generator.ts`
- Test: `packages/remediation/tests/test-generator.test.ts`

**Interfaces:**
- Consumes: `TestCase` type from `types.ts` (Task 1).
- Produces: `generateTests(packageName, fromVersion, toVersion): TestCase[]`.

- [ ] **Step 1: Write the failing test** (at least one case; non-empty file and content; references package/versions)

- [ ] **Step 2: Run test to verify it fails**

Run: `npx vitest run tests/test-generator.test.ts`
Expected: FAIL

- [ ] **Step 3: Implement `generateTests`**

Return placeholder test cases verifying the package still works after upgrade. JSDoc on the function.

- [ ] **Step 4: Run test to verify it passes**

Run: `npx vitest run tests/test-generator.test.ts`
Expected: PASS

- [ ] **Step 5: Commit**

---

### Task 5: changelog.ts + test

**Files:**
- Create: `packages/remediation/src/changelog.ts`
- Test: `packages/remediation/tests/changelog.test.ts`

**Interfaces:**
- Consumes: none.
- Produces: `generateChangelogEntry(packageName, fromVersion, toVersion, breaking): string`.

- [ ] **Step 1: Write the failing test** (output contains package name, versions; breaking flag reflected)

- [ ] **Step 2: Run test to verify it fails**

Run: `npx vitest run tests/changelog.test.ts`
Expected: FAIL

- [ ] **Step 3: Implement `generateChangelogEntry`**

Return a markdown changelog entry for the fix PR. JSDoc on the function.

- [ ] **Step 4: Run test to verify it passes**

Run: `npx vitest run tests/changelog.test.ts`
Expected: PASS

- [ ] **Step 5: Commit**

---

### Task 6: pr-diff-generator.ts + test

**Files:**
- Create: `packages/remediation/src/pr-diff-generator.ts`
- Test: `packages/remediation/tests/pr-diff-generator.test.ts`

**Interfaces:**
- Consumes: `FixPlan` and `PrDiff` from `types.ts` (Task 1); migration/test/changelog outputs from Tasks 2–5.
- Produces: `generatePrDiff(fixPlan: FixPlan): PrDiff`.

- [ ] **Step 1: Write the failing test** (assembles migrations, tests, changelog into `files` map; `summary` mentions package name)

- [ ] **Step 2: Run test to verify it fails**

Run: `npx vitest run tests/pr-diff-generator.test.ts`
Expected: FAIL

- [ ] **Step 3: Implement `generatePrDiff`**

Put each migration's `newCode` at `migration.file`, each test's `content` at `test.file`, and the changelog entry at `CHANGELOG.md`. Build a summary mentioning the package name and versions. JSDoc on the function.

- [ ] **Step 4: Run test to verify it passes**

Run: `npx vitest run tests/pr-diff-generator.test.ts`
Expected: PASS

- [ ] **Step 5: Commit**

---

### Task 7: index.ts + test

**Files:**
- Modify: `packages/remediation/src/index.ts` (replace stub with spec exports)
- Test: `packages/remediation/tests/index.test.ts`

**Interfaces:**
- Consumes: all modules above.
- Produces: re-export of all public types and functions.

- [ ] **Step 1: Write the failing test** (import every public export from `../src/index` and confirm they are defined)

- [ ] **Step 2: Run test to verify it fails**

Run: `npx vitest run tests/index.test.ts`
Expected: FAIL

- [ ] **Step 3: Implement `index.ts`**

Re-export all types and functions from the six modules. JSDoc on the module/exports.

- [ ] **Step 4: Run test to verify it passes**

Run: `npx vitest run tests/index.test.ts`
Expected: PASS

- [ ] **Step 5: Commit**

---

### Task 8: Full verification (compile + all tests)

**Files:** none new.

- [ ] **Step 1: Typecheck**

Run: `npx -p typescript@5.4.5 tsc --noEmit` from `packages/remediation`
Expected: exit 0, no errors

- [ ] **Step 2: Run full test suite**

Run: `npx vitest run` from `packages/remediation`
Expected: all test files pass

- [ ] **Step 3: Commit**

---

## Self-Review (against spec)

- Spec coverage: `FixPlan`/`Migration`/`TestCase`/`PrDiff` types ✓; `bumpVersion` ✓; `generateMigrations` placeholder (breaking=false → [], breaking=true → entries) ✓; `generateTests` placeholder ✓; `generateChangelogEntry` ✓; `generatePrDiff` assembly ✓; `index.ts` exports ✓; tests for each ✓; `tsc --noEmit` clean ✓; JSDoc on all exports ✓; strict mode ✓.

- No function changes pending: all signatures match the spec exactly.

- Cross-package note: `@depmend/core` imports `generateFixPlan` from `@depmend/remediation`; the spec's replacement index.ts does not export `generateFixPlan`. Reconciling core's `remediate()` with the new remediation API is a cross-workstream integration task outside this workstream's scope (per spec, the stub is replaced by the real implementation).

---

**Execution method:** Native (implement every task myself in this session). Tasks depend linearly on `types.ts` (Task 1), so a single-session native implementation is fastest and keeps the interfaces consistent.
