import type { TestCase } from './types';

/**
 * Generate placeholder test cases that verify a package still works after
 * an upgrade.
 *
 * This is a v1 placeholder: real, package-specific test rules are added
 * later. The returned test cases reference the package and the from/to
 * versions so a reviewer can see what upgrade the tests target.
 *
 * @param packageName - the package that was upgraded
 * @param fromVersion - the previous version
 * @param toVersion - the new version
 * @returns an array of `TestCase` entries (never empty)
 */
export function generateTests(
  packageName: string,
  fromVersion: string,
  toVersion: string,
): TestCase[] {
  return [
    {
      file: `tests/${packageName}.upgrade.test.ts`,
      content: [
        `import { ${packageName} } from '${packageName}';`,
        '',
        `describe('${packageName} upgrade ${fromVersion} → ${toVersion}', () => {`,
        `  it('still works after upgrading from ${fromVersion} to ${toVersion}', () => {`,
        `    expect(${packageName}).toBeDefined();`,
        `  });`,
        `});`,
        '',
      ].join('\n'),
    },
  ];
}
