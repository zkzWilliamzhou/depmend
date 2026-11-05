import { describe, it, expect } from 'vitest';
import { generateMigrations } from '../src/migration-generator';

describe('generateMigrations', () => {
  it('returns an empty array when the change is not breaking', () => {
    const result = generateMigrations('some-pkg', '1.0.0', '1.0.1', false);
    expect(result).toEqual([]);
  });

  it('returns placeholder migration entries when the change is breaking', () => {
    const result = generateMigrations('some-pkg', '1.0.0', '2.0.0', true);
    expect(Array.isArray(result)).toBe(true);
    expect(result.length).toBeGreaterThan(0);

    for (const entry of result) {
      expect(entry).toMatchObject({
        file: expect.any(String),
        oldCode: expect.any(String),
        newCode: expect.any(String),
        description: expect.any(String),
      });
      expect(entry.file.length).toBeGreaterThan(0);
      expect(entry.oldCode.length).toBeGreaterThan(0);
      expect(entry.newCode.length).toBeGreaterThan(0);
      expect(entry.description.length).toBeGreaterThan(0);
    }
  });

  it('references the package and versions in the migration entries', () => {
    const result = generateMigrations('some-pkg', '1.0.0', '2.0.0', true);
    const joined = result.map((e) => [e.file, e.oldCode, e.newCode, e.description].join('\n')).join('\n');
    expect(joined).toContain('some-pkg');
    expect(joined).toContain('1.0.0');
    expect(joined).toContain('2.0.0');
  });
});
