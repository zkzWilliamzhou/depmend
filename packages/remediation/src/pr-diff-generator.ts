import type { FixPlan, PrDiff } from './types';

/**
 * Assemble a complete fix PR diff from a `FixPlan`.
 *
 * Each migration's `newCode` is written to `migration.file`, each test's
 * `content` is written to `test.file`, and the changelog entry is written
 * to `CHANGELOG.md`. The returned `summary` describes the package, the
 * from/to versions, and whether the change is breaking.
 *
 * @param fixPlan - the remediation plan to assemble into a PR diff
 * @returns a `PrDiff` with a file→content map and a summary string
 */
export function generatePrDiff(fixPlan: FixPlan): PrDiff {
  const files: Map<string, string> = new Map();

  for (const migration of fixPlan.migrations) {
    files.set(migration.file, migration.newCode);
  }

  for (const testCase of fixPlan.tests) {
    files.set(testCase.file, testCase.content);
  }

  files.set('CHANGELOG.md', fixPlan.changelogEntry);

  const summary = [
    `depmend fix PR: upgrade \`${fixPlan.packageName}\` from \`${fixPlan.fromVersion}\` to \`${fixPlan.toVersion}\``,
    `- breaking: ${fixPlan.breaking}`,
    `- migrations: ${fixPlan.migrations.length}`,
    `- tests: ${fixPlan.tests.length}`,
  ].join('\n');

  return { files, summary };
}
