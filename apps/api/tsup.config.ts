import { defineConfig } from 'tsup';

export default defineConfig({
  entry: ['src/server.ts'],
  format: ['esm'],
  target: 'node20',
  outDir: 'dist',
  clean: true,
  // The shared packages are plain TypeScript, so they get bundled in.
  noExternal: [/^@pmi\//]
});