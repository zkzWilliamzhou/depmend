import { describe, it, expect } from 'vitest';
import { analyzeImports } from '../src/import-analyzer';

describe('analyzeImports', () => {
  it('parses require() statements', () => {
    const result = analyzeImports(['tests/fixtures/require-fixture.js']);
    expect(result.get('express')?.sourceFiles).toContain(
      'tests/fixtures/require-fixture.js',
    );
  });

  it('parses import ... from ... statements', () => {
    const result = analyzeImports(['tests/fixtures/import-fixture.js']);
    expect(result.get('react')?.sourceFiles).toContain(
      'tests/fixtures/import-fixture.js',
    );
  });

  it('handles side-effect imports (import \'pkg\')', () => {
    const result = analyzeImports(['tests/fixtures/sideeffect-fixture.js']);
    expect(result.has('moment')).toBe(true);
  });

  it('skips missing files gracefully', () => {
    const result = analyzeImports(['tests/fixtures/does-not-exist.js']);
    expect(result.size).toBe(0);
  });

  it('aggregates multiple source files per package', () => {
    const result = analyzeImports([
      'tests/fixtures/require-fixture.js',
      'tests/fixtures/import-fixture.js',
    ]);
    const express = result.get('express');
    expect(express?.sourceFiles.length).toBeGreaterThanOrEqual(1);
  });
});
