import { describe, it, expect } from 'vitest';
import { generateTests } from '../src/test-generator';

describe('generateTests', () => {
  it('always returns at least one test case', () => {
    const result = generateTests('some-pkg', '1.0.0', '2.0.0');
    expect(Array.isArray(result)).toBe(true);
    expect(result.length).toBeGreaterThan(0);
  });

  it('returns well-shaped test cases referencing the package and versions', () => {
    const result = generateTests('some-pkg', '1.0.0', '2.0.0');
    for (const testCase of result) {
      expect(testCase.file.length).toBeGreaterThan(0);
      expect(testCase.content.length).toBeGreaterThan(0);
      const joined = `${testCase.file}\n${testCase.content}`;
      expect(joined).toContain('some-pkg');
    }
  });
});
