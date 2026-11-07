import { statSync } from "node:fs";
import { join } from "node:path";
import { parsePackageJson } from "./parse-package-json";
import { parseLockfile } from "./parse-lockfile";
import { Dependency, ScanResult, Vulnerability } from "./types";
import { findVulnerabilities } from "./vulnerability-db";

/**
 * Scan a project root for npm dependencies.
 *
 * Locates `package.json` and `package-lock.json` in `projectRoot`, parses
 * both, and merges them into a `DependencyTree`. Missing files are handled
 * gracefully by the underlying parsers.
 *
 * @param projectRoot - Absolute path to the project root directory.
 * @returns A `ScanResult` with ecosystem `"npm"`.
 */
export async function scan(
  projectRoot: string,
): Promise<ScanResult> {
  // Verify projectRoot exists and is a directory before scanning. A file or
  // nonexistent path must fail loudly instead of silently returning an empty
  // dependency tree.
  try {
    const stats = statSync(projectRoot);
    if (!stats.isDirectory()) {
      throw new Error("Project root is not a directory: " + projectRoot);
    }
  } catch {
    throw new Error("Project root is not a directory: " + projectRoot);
  }

  const manifestPath = join(projectRoot, "package.json");
  const lockfilePath = join(projectRoot, "package-lock.json");

  const treeDependencies = buildDependencyTree(manifestPath, lockfilePath);
  const vulnerabilities = collectVulnerabilities(treeDependencies);

  return {
    tree: { root: projectRoot, dependencies: treeDependencies },
    ecosystem: "npm",
    scannedAt: new Date().toISOString(),
    vulnerabilities,
  };
}

/**
 * Build the merged dependency tree from the manifest and lockfile.
 *
 * Lockfile entries (direct + transitive) are seeded first, then manifest
 * entries override the `dev` flag (package.json is authoritative) while
 * preserving lockfile `version`/`resolved`/`integrity` when present.
 *
 * @param manifestPath - Absolute path to package.json.
 * @param lockfilePath - Absolute path to package-lock.json.
 * @returns Map of package name to `Dependency`.
 */
function buildDependencyTree(
  manifestPath: string,
  lockfilePath: string,
): Map<string, Dependency> {
  const { dependencies, devDependencies } = parsePackageJson(manifestPath);
  const lockInfo = parseLockfile(lockfilePath);

  const treeDependencies = new Map<string, Dependency>();

  // Add all lockfile entries (covers direct + transitive dependencies).
  for (const [name, info] of lockInfo) {
    treeDependencies.set(name, {
      name,
      version: info.version,
      resolved: info.resolved,
      integrity: info.integrity,
      isDevDependency: info.isDevDependency ?? false,
    });
  }

  /**
   * Register a manifest dependency. The package.json dev/classification is
   * authoritative for the `isDevDependency` flag; lockfile data (version/
   * resolved/integrity) is kept when present.
   */
  const addManifest = (
    name: string,
    version: string,
    isDevDependency: boolean,
  ): void => {
    const existing = treeDependencies.get(name);
    treeDependencies.set(name, {
      name,
      version: existing?.version ?? version,
      resolved: existing?.resolved,
      integrity: existing?.integrity,
      isDevDependency,
    });
  };

  for (const [name, version] of Object.entries(dependencies)) {
    addManifest(name, version, false);
  }
  for (const [name, version] of Object.entries(devDependencies)) {
    addManifest(name, version, true);
  }

  return treeDependencies;
}

/**
 * Cross-reference every dependency in the tree against the vulnerability
 * database and collect all matches.
 *
 * @param treeDependencies - Map of package name to `Dependency`.
 * @returns Array of matching `Vulnerability` entries.
 */
function collectVulnerabilities(
  treeDependencies: Map<string, Dependency>,
): Vulnerability[] {
  const vulnerabilities: Vulnerability[] = [];
  for (const [name, dep] of treeDependencies) {
    const matches = findVulnerabilities(name, dep.version);
    vulnerabilities.push(...matches);
  }
  return vulnerabilities;
}
