/**
 * Domain model for the depmend remediation generator.
 *
 * A `FixPlan` describes a single dependency fix: which package to bump,
 * from which version to which version, whether the change is breaking,
 * and the generated migrations, tests, and changelog entry that make up
 * the fix PR. A `PrDiff` is the assembled output: a mapping of file path
 * to file content, plus a human-readable summary.
 */

/**
 * A single code migration: replace `oldCode` with `newCode` in `file`.
 */
export interface Migration {
  /** File path (relative to project root) to apply the migration in. */
  file: string;
  /** The code to replace. */
  oldCode: string;
  /** The replacement code. */
  newCode: string;
  /** Human-readable description of what the migration does. */
  description: string;
}

/**
 * A generated test case: file path and file content.
 */
export interface TestCase {
  /** File path (relative to project root) for the test file. */
  file: string;
  /** File content (test source). */
  content: string;
}

/**
 * A complete remediation plan for one package upgrade.
 */
export interface FixPlan {
  /** Name of the package to upgrade. */
  packageName: string;
  /** Current (vulnerable/outdated) version. */
  fromVersion: string;
  /** Target (fixed) version. */
  toVersion: string;
  /** Whether the upgrade introduces breaking changes. */
  breaking: boolean;
  /** Generated breaking-change code migrations (empty when not breaking). */
  migrations: Migration[];
  /** Generated test cases verifying the package still works after upgrade. */
  tests: TestCase[];
  /** Changelog markdown entry for the fix PR. */
  changelogEntry: string;
}

/**
 * Assembled fix PR diff: a mapping of file path to file content, plus a
 * human-readable summary of the change.
 */
export interface PrDiff {
  /** File path → file content for every file in the PR. */
  files: Map<string, string>;
  /** Human-readable summary of the fix PR. */
  summary: string;
}
