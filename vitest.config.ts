import { defineConfig } from 'vitest/config';
import path from 'node:path';

const root = path.resolve(__dirname);

export default defineConfig({
  resolve: {
    alias: {
      '@depmend/core': path.resolve(root, 'packages/core/src/index.ts'),
      '@depmend/scanner': path.resolve(root, 'packages/scanner/src/index.ts'),
      '@depmend/reachability': path.resolve(root, 'packages/reachability/src/index.ts'),
      '@depmend/remediation': path.resolve(root, 'packages/remediation/src/index.ts'),
      '@depmend/action': path.resolve(root, 'packages/action/src/index.ts'),
    },
  },
  test: {
    include: ['packages/*/tests/**/*.test.ts'],
  },
});
