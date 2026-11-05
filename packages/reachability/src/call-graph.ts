import { CallGraph, CallGraphEdge, CallGraphNode, ImportResult } from './types';

/**
 * Build a call graph from import analysis results.
 *
 * Nodes = files/modules; edges = import relationships from an importing file
 * to an imported package. Each file node lists the packages it imports.
 *
 * @param importResults - map of package name -> { importedNames, sourceFiles }
 * @returns the call graph
 */
export function buildCallGraph(importResults: Map<string, ImportResult>): CallGraph {
  // file -> set of packages imported by that file
  const fileToPackages = new Map<string, Set<string>>();

  for (const [pkg, info] of importResults) {
    for (const file of info.sourceFiles) {
      let packages = fileToPackages.get(file);
      if (!packages) {
        packages = new Set();
        fileToPackages.set(file, packages);
      }
      packages.add(pkg);
    }
  }

  const nodes: CallGraphNode[] = [];
  const edges: CallGraphEdge[] = [];

  for (const [file, packages] of fileToPackages) {
    const imports = Array.from(packages);
    nodes.push({ file, exports: [], imports });
    for (const pkg of imports) {
      edges.push({ from: file, to: pkg });
    }
  }

  return { nodes, edges };
}
