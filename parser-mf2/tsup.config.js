/* eslint-disable */
import { defineConfig } from 'tsup';
import ts from 'typescript';

// tsup states `baseUrl` for the declaration build, which TypeScript 6
// deprecates, and TypeScript 5 rejects the value that silences it.
const dts = parseInt(ts.versionMajorMinor) >= 6 ? { compilerOptions: { ignoreDeprecations: '6.0' } } : true;

export default defineConfig(
  /** @type {() => import('tsup').Options} */
  (options) => ({
    clean: true,
    dts,
    format: ['esm'],
    entry: ['src/index.ts'],
    minify: !options.watch,
    sourcemap: options.watch,
    splitting: true,
  }),
);
