import { describe, it, expect } from 'vitest';
import {
  bumpVersion,
  generateMigrations,
  generateTests,
  generateChangelogEntry,
  generatePrDiff,
} from '../src/index';
import type { FixPlan, Migration, PrDiff, TestCase } from '../src/index';

describe('index', () => {
  it('exports every public function', () => {
    expect(typeof bumpVersion).toBe('function');
    expect(typeof generateMigrations).toBe('function');
    expect(typeof generateTests).toBe('function');
    expect(typeof generateChangelogEntry).toBe('function');
    expect(typeof generatePrDiff).toBe('function');
  });

  it('exports the public types (compile-time shape check)', () => {
    const plan: FixPlan = {
      packageName: 'pkg',
      fromVersion: '1.0.0',
      toVersion: '2.0.0',
      breaking: false,
      migrations: [],
      tests: [],
      changelogEntry: 'entry',
    };
    const migration: Migration = {
      file: 'f.ts',
      oldCode: 'old',
      newCode: 'new',
      description: 'd',
    };
    const testCase: TestCase = { file: 't.ts', content: 'c' };
    const diff: PrDiff = { files: new Map(), summary: 's' };
    expect(plan.packageName).toBe('pkg');
    expect(migration.file).toBe('f.ts');
    expect(testCase.file).toBe('t.ts');
    expect(diff.summary).toBe('s');
  });
});
