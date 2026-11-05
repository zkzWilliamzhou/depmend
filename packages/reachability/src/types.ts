/**
 * Shared types for the @depmend/reachability package.
 *
 * Defines the domain model used by the static import/call-graph reachability
 * analysis: reachability verdicts, call-graph nodes/edges, vulnerabilities,
 * and import-analysis results.
 */

/**
 * Result of a reachability check for a single vulnerability.
 */
export interface ReachabilityResult {
  /** Name of the (potentially vulnerable) package. */
  packageName: string;
  /** Version of the package being checked. */
  version: string;
  /** True if the package is imported/reachable from user source. */
  reachable: boolean;
  /** Files that import the package (evidence for the verdict). */
  evidence: string[];
  /**
   * Confidence in the verdict: 'high' if directly imported, 'low' if not found.
   * ('medium' reserved for future indirect/call-graph-based inferences.)
   */
  confidence: 'high' | 'medium' | 'low';
}

/**
 * A node in the call graph: one source file/module.
 */
export interface CallGraphNode {
  /** Absolute or relative path of the source file. */
  file: string;
  /** Export names declared by the file (empty in v1 static parser). */
  exports: string[];
  /** Package names imported by the file. */
  imports: string[];
}

/**
 * A vulnerability being evaluated for reachability.
 */
export interface Vulnerability {
  /** Vulnerability advisory identifier (e.g. GHSA-xxxx). */
  id: string;
  /** Name of the vulnerable package. */
  packageName: string;
  /** Vulnerable version. */
  version: string;
  /** Severity (e.g. 'critical', 'high', 'medium', 'low'). */
  severity: string;
  /** Advisory summary. */
  advisory: string;
}

/**
 * Result of analyzing one package across the source files that import it.
 */
export interface ImportResult {
  /** Imported/binding names observed for this package. */
  importedNames: string[];
  /** Source files that import this package. */
  sourceFiles: string[];
}

/**
 * An edge in the call graph: an import relationship from one file to a package.
 */
export interface CallGraphEdge {
  /** The importing source file. */
  from: string;
  /** The imported package/module. */
  to: string;
}

/**
 * The call graph: nodes = files/modules, edges = imports.
 */
export interface CallGraph {
  /** Graph nodes (files/modules). */
  nodes: CallGraphNode[];
  /** Graph edges (import relationships). */
  edges: CallGraphEdge[];
}
