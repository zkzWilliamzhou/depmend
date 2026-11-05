import { describe, it, expect } from 'vitest';
import type { FixPlan, Migration, PrDiff, TestCase } from '../src/types';

describe('types', () => {
  it('defines the FixPlan/Migration/TestCase/PrDiff shape', () => {
    const migration: Migration = {
      file: 'src/x.ts',
      oldCode: 'a',
      newCode: 'b',
      description: 'd',
    };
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
