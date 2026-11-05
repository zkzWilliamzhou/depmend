import { readFileSync } from 'fs';
import { ImportResult } from './types';

/**
 * Matches CommonJS require() calls, capturing the module specifier.
 * e.g. require('express'), require("lodash")
 */
const REQUIRE_REGEX = /require\s*\(\s*['"]([^'"]+)['"]\s*\)/g;

/**
 * Matches ES module import statements, capturing the module specifier.
 * Handles: import x from 'pkg', import { x } from 'pkg', import * as x from 'pkg', import 'pkg'
 */
const IMPORT_REGEX = /import\s+(?:[^'"]*\s+from\s+)?['"]([^'"]+)['"]/g;

/**
 * Keywords that are not imported bindings when scanning an import clause.
 */
const IMPORT_KEYWORDS = new Set(['from', 'as', 'default', 'type', 'async']);

/**
 * Extract binding names from an import clause (the text between `import` and `from`).
 */
function extractImportedNames(clause: string): string[] {
  const names: string[] = [];
  for (const token of clause.match(/[A-Za-z_$][\w$]*/g) ?? []) {
    if (!IMPORT_KEYWORDS.has(token) && !names.includes(token)) {
      names.push(token);
    }
  }
  return names;
}

/**
 * Given a list of source file paths, parse import/require statements and return
 * which packages are imported and from which files.
 *
 * Missing files are skipped gracefully (no error thrown).
 *
 * @param sourceFiles - absolute or relative paths to source files to scan
 * @returns map of package name -> { importedNames, sourceFiles }
 */
export function analyzeImports(
  sourceFiles: string[],
): Map<string, ImportResult> {
  const result = new Map<string, ImportResult>();

  for (const file of sourceFiles) {
    let source: string;
    try {
      source = readFileSync(file, 'utf8');
    } catch {
      // Handle missing/unreadable files gracefully: skip them.
      continue;
    }

    for (const pattern of [REQUIRE_REGEX, IMPORT_REGEX]) {
      pattern.lastIndex = 0;
      let match: RegExpExecArray | null;
      while ((match = pattern.exec(source)) !== null) {
        const pkg = match[1];
        if (!result.has(pkg)) {
          result.set(pkg, { importedNames: [], sourceFiles: [] });
        }
        const entry = result.get(pkg)!;
        if (!entry.sourceFiles.includes(file)) {
          entry.sourceFiles.push(file);
        }
        // Populate importedNames for ES imports (require contributes no bindings).
        if (pattern === IMPORT_REGEX) {
          const clauseMatch = /^import\s+([^'"]*?)\s+from\s+['"]/.exec(match[0]);
          const clause = clauseMatch ? clauseMatch[1] : '';
          for (const name of extractImportedNames(clause)) {
            if (!entry.importedNames.includes(name)) {
              entry.importedNames.push(name);
            }
          }
        }
      }
    }
  }

  return result;
}
