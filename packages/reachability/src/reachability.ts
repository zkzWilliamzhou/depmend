import { ImportResult, ReachabilityResult, Vulnerability } from './types';

/**
 * Check whether a vulnerability is reachable from the user's own source code.
 *
 * A vulnerability is considered reachable when its package is imported anywhere
 * in the analyzed source files.
 *
 * - reachable = true when the package is imported; evidence lists the importing
 *   files; confidence = 'high'.
 * - reachable = false when the package is not imported; evidence is empty;
 *   confidence = 'low'.
 *
 * @param vuln - the vulnerability to evaluate
 * @param importResults - map of package name -> { importedNames, sourceFiles }
 * @returns a ReachabilityResult with the verdict, evidence, and confidence
 */
export function checkReachability(
  vuln: Vulnerability,
  importResults: Map<string, ImportResult>,
): ReachabilityResult {
  const info = importResults.get(vuln.packageName);

  if (info && info.sourceFiles.length > 0) {
    return {
      packageName: vuln.packageName,
      version: vuln.version,
      reachable: true,
      evidence: [...info.sourceFiles],
      confidence: 'high',
    };
  }

  return {
    packageName: vuln.packageName,
    version: vuln.version,
    reachable: false,
    evidence: [],
    confidence: 'low',
  };
}
