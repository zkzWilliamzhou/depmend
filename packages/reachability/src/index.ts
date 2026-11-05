/**
 * @depmend/reachability — static import/call-graph reachability analysis.
 *
 * Public API: types and functions for determining whether a vulnerability is
 * actually exploitable from a user's own source code.
 */

export type {
  ReachabilityResult,
  CallGraphNode,
  Vulnerability,
  ImportResult,
  CallGraphEdge,
  CallGraph,
} from './types';

export { analyzeImports } from './import-analyzer';
export { buildCallGraph } from './call-graph';
export { checkReachability } from './reachability';
