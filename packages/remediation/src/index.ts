/**
 * @depmend/remediation — version bumps, breaking-change migrations, test
 * generation, changelog, and PR-diff assembly.
 *
 * Public API for the remediation workstream. All functions are pure,
 * deterministic, and synchronous. v1 migrations and tests are placeholders;
 * real, package-specific migration rules come later.
 */

export type {
  Migration,
  TestCase,
  FixPlan,
  PrDiff,
} from './types';
export type { BumpResult } from './version-bumper';

/**
 * Compare two semver versions and return the bump type.
 */
export { bumpVersion } from './version-bumper';

/**
 * Generate placeholder breaking-change migration entries for a package
 * upgrade (empty when `breaking` is false).
 */
export { generateMigrations } from './migration-generator';

/**
 * Generate placeholder test cases that verify a package still works after
 * an upgrade.
 */
export { generateTests } from './test-generator';

/**
 * Generate a changelog markdown entry for a fix PR.
 */
export { generateChangelogEntry } from './changelog';

/**
 * Assemble a complete fix PR diff from a `FixPlan`.
 */
export { generatePrDiff } from './pr-diff-generator';
