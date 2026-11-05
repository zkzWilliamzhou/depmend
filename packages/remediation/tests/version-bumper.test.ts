import { describe, it, expect } from 'vitest';
import { bumpVersion } from '../src/version-bumper';

describe('bumpVersion', () => {
  it('reports a patch bump', () => {
    expect(bumpVersion('1.2.3', '1.2.4')).toEqual({
      from: '1.2.3',
      to: '1.2.4',
      major: false,
      minor: false,
      patch: true,
    });
  });

  it('reports a minor bump', () => {
    expect(bumpVersion('1.2.3', '1.3.0')).toEqual({
      from: '1.2.3',
      to: '1.3.0',
      major: false,
      minor: true,
      patch: false,
    });
  });

  it('reports a major bump', () => {
    expect(bumpVersion('1.2.3', '2.0.0')).toEqual({
      from: '1.2.3',
      to: '2.0.0',
      major: true,
      minor: false,
      patch: false,
    });
  });

  it('reports no bump when versions are equal', () => {
    expect(bumpVersion('1.2.3', '1.2.3')).toEqual({
      from: '1.2.3',
      to: '1.2.3',
      major: false,
      minor: false,
      patch: false,
    });
  });

  it('reports no bump for a downgrade', () => {
    expect(bumpVersion('1.2.3', '1.2.2')).toEqual({
      from: '1.2.3',
      to: '1.2.2',
      major: false,
      minor: false,
      patch: false,
    });
  });

  it('handles an invalid version gracefully without throwing', () => {
    expect(bumpVersion('not-a-version', '1.2.4')).toEqual({
      from: 'not-a-version',
      to: '1.2.4',
      major: false,
      minor: false,
      patch: false,
    });
    expect(bumpVersion('1.2.3', 'also-invalid')).toEqual({
      from: '1.2.3',
      to: 'also-invalid',
      major: false,
      minor: false,
      patch: false,
    });
  });

  it('accepts an optional leading v prefix', () => {
    expect(bumpVersion('v1.2.3', 'v1.2.4')).toEqual({
      from: 'v1.2.3',
      to: 'v1.2.4',
      major: false,
      minor: false,
      patch: true,
    });
  });
});
