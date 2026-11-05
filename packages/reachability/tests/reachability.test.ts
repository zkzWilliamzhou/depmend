import { describe, it, expect } from 'vitest';
import { checkReachability } from '../src/reachability';
import type { ImportResult, Vulnerability } from '../src/types';

function vuln(overrides: Partial<Vulnerability> = {}): Vulnerability {
  return {
    id: 'GHSA-0000-0000-0000',
    packageName: 'express',
    version: '4.18.0',
    severity: 'high',
    advisory: 'Remote code execution in express',
    ...overrides,
  };
}

describe('checkReachability', () => {
  it('reachable: high confidence with evidence when package is imported', () => {
    const importResults = new Map<string, ImportResult>([
      ['express', { importedNames: [], sourceFiles: ['app.js', 'routes.js'] }],
    ]);
    const result = checkReachability(vuln(), importResults);
    expect(result.reachable).toBe(true);
    expect(result.confidence).toBe('high');
    expect(result.evidence).toEqual(['app.js', 'routes.js']);
    expect(result.packageName).toBe('express');
    expect(result.version).toBe('4.18.0');
  });

  it('not reachable: low confidence and empty evidence when package not imported', () => {
    const importResults = new Map<string, ImportResult>([
      ['lodash', { importedNames: [], sourceFiles: ['app.js'] }],
    ]);
    const result = checkReachability(vuln({ packageName: 'express' }), importResults);
    expect(result.reachable).toBe(false);
    expect(result.confidence).toBe('low');
    expect(result.evidence).toEqual([]);
  });

  it('not reachable when importResults is empty', () => {
    const result = checkReachability(vuln(), new Map<string, ImportResult>());
    expect(result.reachable).toBe(false);
    expect(result.confidence).toBe('low');
  });
});
