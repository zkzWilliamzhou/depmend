import { describe, it, expect } from 'vitest';
import { buildCallGraph } from '../src/call-graph';
import type { ImportResult } from '../src/types';

describe('buildCallGraph', () => {
  it('builds nodes for each importing file and edges to imported packages', () => {
    const importResults = new Map<string, ImportResult>([
      ['express', { importedNames: [], sourceFiles: ['app.js', 'utils.js'] }],
      ['react', { importedNames: [], sourceFiles: ['app.js'] }],
    ]);
    const graph = buildCallGraph(importResults);
    const files = graph.nodes.map((n) => n.file).sort();
    expect(files).toEqual(['app.js', 'utils.js']);
    const appEdges = graph.edges.filter((e) => e.from === 'app.js');
    expect(appEdges.map((e) => e.to).sort()).toEqual(['express', 'react']);
  });

  it('lists imported packages on each file node', () => {
    const importResults = new Map<string, ImportResult>([
      ['lodash', { importedNames: [], sourceFiles: ['utils.js'] }],
    ]);
    const graph = buildCallGraph(importResults);
    const utilsNode = graph.nodes.find((n) => n.file === 'utils.js');
    expect(utilsNode?.imports).toContain('lodash');
  });

  it('returns empty graph for empty input', () => {
    const graph = buildCallGraph(new Map<string, ImportResult>());
    expect(graph.nodes).toEqual([]);
    expect(graph.edges).toEqual([]);
  });
});
