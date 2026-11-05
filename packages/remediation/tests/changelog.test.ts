import { describe, it, expect } from 'vitest';
import { generateChangelogEntry } from '../src/changelog';

describe('generateChangelogEntry', () => {
  it('returns a markdown entry containing the package and versions', () => {
    const entry = generateChangelogEntry('some-pkg', '1.0.0', '2.0.0', true);
    expect(typeof entry).toBe('string');
    expect(entry.length).toBeGreaterThan(0);
    expect(entry).toContain('some-pkg');
    expect(entry).toContain('1.0.0');
    expect(entry).toContain('2.0.0');
  });

  it('reflects the breaking flag in the entry text', () => {
    const breaking = generateChangelogEntry('some-pkg', '1.0.0', '2.0.0', true);
    const nonBreaking = generateChangelogEntry('some-pkg', '1.0.0', '1.0.1', false);
    expect(breaking).toContain('breaking');
    expect(nonBreaking).not.toContain('breaking');
    expect(breaking).not.toEqual(nonBreaking);
  });
});
