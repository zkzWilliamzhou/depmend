/**
 * Compare two semver versions and report the kind of bump from `current`
 * to `target`.
 *
 * Only `major.minor.patch` (with an optional leading `v`) is understood.
 * Anything that does not parse as a clean semver triple is treated as
 * invalid and yields a graceful result with every bump flag set to
 * `false` — it never throws.
 *
 * Exactly one of `major`, `minor`, `patch` is `true`, and only when
 * `target` is a strict increase over `current` at that level. Equal
 * versions and downgrades yield all flags `false`.
 */
export interface BumpResult {
  /** The input `current` value, echoed back. */
  from: string;
  /** The input `target` value, echoed back. */
  to: string;
  /** `true` when the major version increased. */
  major: boolean;
  /** `true` when the minor version increased (major unchanged). */
  minor: boolean;
  /** `true` when the patch version increased (major and minor unchanged). */
  patch: boolean;
}

const SEMVER_RE = /^v?(\d+)\.(\d+)\.(\d+)$/;

function parseVersion(version: string): { major: number; minor: number; patch: number } | null {
  const match = SEMVER_RE.exec(version);
  if (!match) {
    return null;
  }
  return {
    major: Number(match[1]),
    minor: Number(match[2]),
    patch: Number(match[3]),
  };
}

/**
 * Compare two semver versions and return the bump type.
 *
 * @param current - the current (installed) version
 * @param target - the target version to upgrade to
 * @returns `{ from, to, major, minor, patch }`. Invalid versions or
 *   non-increases produce all flags `false`; no error is thrown.
 */
export function bumpVersion(
  current: string,
  target: string,
): BumpResult {
  const from = current;
  const to = target;
  const currentParsed = parseVersion(current);
  const targetParsed = parseVersion(target);

  if (!currentParsed || !targetParsed) {
    return { from, to, major: false, minor: false, patch: false };
  }

  if (targetParsed.major > currentParsed.major) {
    return { from, to, major: true, minor: false, patch: false };
  }
  if (targetParsed.major === currentParsed.major && targetParsed.minor > currentParsed.minor) {
    return { from, to, major: false, minor: true, patch: false };
  }
  if (
    targetParsed.major === currentParsed.major &&
    targetParsed.minor === currentParsed.minor &&
    targetParsed.patch > currentParsed.patch
  ) {
    return { from, to, major: false, minor: false, patch: true };
  }

  return { from, to, major: false, minor: false, patch: false };
}
