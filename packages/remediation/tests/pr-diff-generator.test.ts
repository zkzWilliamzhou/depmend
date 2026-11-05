import { describe, it, expect } from 'vitest';
import { generatePrDiff } from '../src/pr-diff-generator';
import type { FixPlan, Migration, TestCase } from '../src/types';

describe('generatePrDiff', () => {
  const basePlan: FixPlan = {
    packageName: 'some-pkg',
    fromVersion: '1.0.0',
    toVersion: '2.0.0',
    breaking: true,
    migrations: [
      {
        file: 'src/some-pkg.ts',
        oldCode: "import { x } from 'some-pkg@1.0.0';",
        newCode: "import { y } from 'some-pkg@2.0.0';",
        description: 'update import',
      } as Migration,
    ],
    tests: [
      {
        file: 'tests/some-pkg.upgrade.test.ts',
        content: "expect(somePkg).toBeDefined();",
      } as TestCase,
    ],
    changelogEntry: '### depmend: upgrade `some-pkg`',
  };

  it('assembles migrations, tests, and changelog into the files map', () => {
    const diff = generatePrDiff(basePlan);
    expect(diff.files.get('src/some-pkg.ts')).toBe("import { y } from 'some-pkg@2.0.0';");
    expect(diff.files.get('tests/some-pkg.upgrade.test.ts')).toBe(
      "expect(somePkg).toBeDefined();",
    );
    expect(diff.files.get('CHANGELOG.md')).toBe('### depmend: upgrade `some-pkg`');
  });

  it('produces a summary mentioning the package name', () => {
    const diff = generatePrDiff(basePlan);
    expect(diff.summary).toContain('some-pkg');
    expect(diff.summary).toContain('1.0.0');
    expect(diff.summary).toContain('2.0.0');
  });

  it('omits migration files when the change is not breaking', () => {
    const nonBreaking: FixPlan = { ...basePlan, breaking: false, migrations: [] };
    const diff = generatePrDiff(nonBreaking);
    expect(diff.files.has('src/some-pkg.ts')).toBe(false);
    expect(diff.files.get('CHANGELOG.md')).toBeDefined();
  });
});
