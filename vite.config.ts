import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { cpSync, readFileSync } from 'node:fs';
import { relative, resolve, sep } from 'node:path';

// Keep past artwork and production sources available to the author, off the public build.
function exhibitionFiles() {
  return {
    name: 'exhibition-files',
    apply: 'build' as const,
    writeBundle(options: { dir?: string }) {
      const source = resolve('public');
      const data: Record<string, { shots: Record<string, string>[] }> = JSON.parse(
        readFileSync('src/content/screens.generated.json', 'utf8')
      );
      const selected = new Set(Object.values(data).flatMap((product) =>
        product.shots.flatMap(({ src, preview, thumb }) => [src, preview, thumb])
      ));
      for (const product of Object.values(data)) {
        for (const key of ['pdf', 'workbook']) {
          const path = (product as Record<string, unknown>)[key];
          if (typeof path === 'string') selected.add(path);
        }
      }
      cpSync(source, resolve(options.dir ?? 'dist'), {
        recursive: true,
        filter(file) {
          const key = relative(source, file).split(sep).join('/');
          if (key.startsWith('screens/') && key.split('/').length >= 3) return selected.has(key);
          if (key.startsWith('media/reel') || key === 'reading/lingshu') return false;
          if (/^reading\/(ihr-(signal|radar)|team-(brief|first|high)|perf-weights)\.webp$/.test(key)) return false;
          if (key.startsWith('art/') && /-(cover|s)\.webp$/.test(key)) {
            // The interactive synthesizer still uses the keyboard coordinates on this instrument.
            return key === 'art/chiproom-cover.webp';
          }
          return true;
        },
      });
    },
  };
}

export default defineConfig({
  base: './',
  plugins: [react(), exhibitionFiles()],
  build: {
    target: 'es2022',
    copyPublicDir: false,
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (id.endsWith('/src/content/screens.generated.json')) return 'gallery';
          if (id.includes('/node_modules/react-dom/') || id.includes('/node_modules/react/') || id.includes('/node_modules/scheduler/')) return 'react';
        },
      },
    },
    chunkSizeWarningLimit: 550,
  },
});
