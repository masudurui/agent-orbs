import { readFileSync, writeFileSync } from 'node:fs';
import { defineConfig } from 'tsup';

export default defineConfig({
  entry: { index: 'src/index.ts', vanilla: 'src/vanilla.ts' },
  format: ['esm', 'cjs'],
  dts: true,
  sourcemap: true,
  clean: true,
  treeshake: true,
  target: 'es2019',
  external: ['react'],
  // Next.js App Router: the React entry touches the DOM, so mark it as a client module.
  // (Tree-shaking strips banners, so the directive is prepended after the build.)
  async onSuccess() {
    for (const f of ['dist/index.js', 'dist/index.cjs']) {
      const src = readFileSync(f, 'utf8');
      if (!src.startsWith('"use client"')) writeFileSync(f, '"use client";\n' + src);
    }
  },
});
