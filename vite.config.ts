import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { cpSync, readFileSync, writeFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { gzipSync } from 'node:zlib';
import { relative, resolve, sep } from 'node:path';

// Keep the author's original HTML available. Both modes share the same immutable
// payload so that opening a story branch or a trial never needs another full copy.
function packageGames(root: string) {
  const loader = readFileSync('game-loader.js', 'utf8');
  for (const [id, title, hint, paper, ink] of [
    ['if-that-day', '如果那天', '转动地球，看看这次你会出生在哪里。', '#113437', '#f9df9f'],
    ['jielei', '借雷', '点击出剑，拖动走位。', '#0b151b', '#eccb91'],
  ]) {
    const dir = resolve(root, 'play', id);
    const html = readFileSync(resolve(dir, 'index.html'), 'utf8');
    const start = html.indexOf('<script>');
    const end = html.indexOf('</script>', start);
    if (start < 0 || end < 0 || html.indexOf('<script>', end) >= 0)
      throw Error('Unexpected game script structure in ' + id);
    const script = html.slice(start + 8, end);
    const packed = gzipSync(script, { level: 6 });
    const parts = [];
    const size = 1536 * 1024;
    for (let i = 0; i < packed.length; i += size) {
      const bytes = packed.subarray(i, i + size);
      const sha = createHash('sha256').update(bytes).digest();
      const name = id + '-' + sha.toString('hex').slice(0, 16) + '.bin';
      writeFileSync(resolve(root, 'assets', name), bytes);
      parts.push({ name, bytes: bytes.length, integrity: 'sha256-' + sha.toString('base64') });
    }
    const boot = `
<section id="game-load" style="--ground:${paper};--gold:${ink}" aria-label="加载游戏">
  <style>
    #game-load{position:fixed;inset:0;z-index:900;display:grid;place-items:center;text-align:center;background:var(--ground);color:var(--gold);font:14px system-ui,sans-serif}
    #game-load main{width:min(78vw,320px)}
    #game-load h1{font:600 clamp(34px,8vw,52px) serif;letter-spacing:.16em;margin:0 0 18px .16em}
    #game-load p{color:#fff9ea;margin:0 0 40px;line-height:1.75}
    #game-load div{display:flex;justify-content:space-between;font-variant-numeric:tabular-nums;letter-spacing:.04em}
    #game-load progress{height:4px;width:100%;border:0;display:block;appearance:none;margin:12px 0;background:#fff2;accent-color:var(--gold)}
    #game-load progress::-webkit-progress-bar{background:#fff2}
    #game-load progress::-webkit-progress-value{background:var(--gold)}
    #game-load button,#game-load a{margin:15px 7px 0;padding:10px 15px;font:inherit;color:inherit;cursor:pointer}
    #game-load button{background:none;border:1px solid;border-radius:4px}
  </style>
  <main>
    <h1>${title}</h1>
    <p>${hint}</p>
    <div><span role="status">载入游戏</span><output>0%</output></div>
    <progress aria-label="游戏加载进度" value="0" max="${packed.length}"></progress>
    <footer hidden><button type="button">重试</button><a href="./original.html">打开单文件版</a></footer>
  </main>
</section>
<script id="game-files" type="application/json">${JSON.stringify(parts)}</script>
<script>${loader}</script>`;
    writeFileSync(resolve(dir, 'original.html'), html);
    writeFileSync(resolve(dir, 'index.html'), html.slice(0, start) + boot + html.slice(end + 9));
  }
}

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
      packageGames(resolve(options.dir ?? 'dist'));
    },
  };
}

export default defineConfig({
  base: process.env.FLIGHT_RELATIVE ? './' : '/',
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
