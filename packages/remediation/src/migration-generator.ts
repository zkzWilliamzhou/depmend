import type { Migration } from './types';

/**
 * Generate placeholder breaking-change migration entries for a package
 * upgrade.
 *
 * This is a v1 placeholder: real, package-specific migration rules are
 * added later. When `breaking` is `false` no migrations are needed and an
 * empty array is returned. When `breaking` is `true`, one placeholder
 * entry per major-version step is generated, each suggesting a file path,
 * the old code pattern to replace, the suggested new code, and a
 * human-readable description referencing the package and versions.
 *
 * @param packageName - the package being upgraded
 * @param fromVersion - the current version
 * @param toVersion - the target version
 * @param breaking - whether the upgrade introduces breaking changes
 * @returns an array of `Migration` entries (empty when `breaking` is false)
 */
export function generateMigrations(
  packageName: string,
  fromVersion: string,
  toVersion: string,
  breaking: boolean,
): Migration[] {
  if (!breaking) {
    return [];
  }

  const fromMajor = Number(fromVersion.split('.')[0]) || 0;
  const toMajor = Number(toVersion.split('.')[0]) || 0;
  const steps = Math.max(toMajor - fromMajor, 1);

  const migrations: Migration[] = [];
  for (let i = 0; i < steps; i++) {
    migrations.push({
      file: `src/${packageName}.ts`,
      oldCode: `import { something } from '${packageName}@${fromVersion}';`,
      newCode: `import { somethingElse } from '${packageName}@${toVersion}';`,
      description: `Update ${packageName} usage from ${fromVersion} to ${toVersion} (migration step ${i + 1} of ${steps}).`,
    });
  }
  return migrations;
}
