// Local exhibition player. It serves the export only and needs no npm packages.
import { createServer } from 'node:http';
import { createReadStream } from 'node:fs';
import { realpath, stat } from 'node:fs/promises';
import { extname, join, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import { spawn } from 'node:child_process';
import { pipeline } from 'node:stream';

const types = {
  '.html': 'text/html; charset=utf-8',
  '.xml': 'application/xml; charset=utf-8',
  '.md': 'text/markdown; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8',
  '.py': 'text/plain; charset=utf-8',
  '.sql': 'text/plain; charset=utf-8',
  '.csv': 'text/csv; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json',
  '.vtt': 'text/vtt; charset=utf-8',
  '.txt': 'text/plain; charset=utf-8',
  '.woff2': 'font/woff2',
  '.woff': 'font/woff',
  '.webp': 'image/webp',
  '.jpg': 'image/jpeg',
  '.png': 'image/png',
  '.svg': 'image/svg+xml',
  '.ico': 'image/x-icon',
  '.pdf': 'application/pdf',
  '.xlsx': 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
  '.zip': 'application/zip',
  '.mp4': 'video/mp4',
  '.mp3': 'audio/mpeg',
  '.ogg': 'audio/ogg',
  '.wav': 'audio/wav',
};

function sliceFor(header, size) {
  if (!header) return null;
  const parts = /^bytes=(\d*)-(\d*)$/i.exec(header.trim());
  if (!parts || (!parts[1] && !parts[2])) return false;
  const start = parts[1] ? Number(parts[1]) : Math.max(0, size - Number(parts[2]));
  const end = parts[1] && parts[2] ? Math.min(size - 1, Number(parts[2])) : size - 1;
  return start <= end ? { start, end } : false;
}

export const defaultRoot = fileURLToPath(new URL('dist/', import.meta.url));
export async function listen(port = 6278, folder = defaultRoot) {
  const root = await realpath(folder);
  if (!(await stat(join(root, 'index.html'))).isFile()) throw Error('找不到网站导出文件');
  const server = createServer(async (req, res) => {
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Cross-Origin-Resource-Policy', 'same-origin');
    function fail(code) {
      res.writeHead(code);
      res.end();
    }
    if (!/^(?:localhost|127\.0\.0\.1)(?::\d+)?$/i.test(req.headers.host || '')) return fail(403);
    if (!['GET', 'HEAD'].includes(req.method)) {
      res.setHeader('Allow', 'GET, HEAD');
      return fail(405);
    }
    try {
      const path = decodeURIComponent(req.url.split('?')[0]);
      if (
        !path.startsWith('/') ||
        path.split('/').some((x) => x.startsWith('.')) ||
        path.includes('\\')
      )
        return fail(404);
      let dest = join(root, path, path.endsWith('/') ? 'index.html' : '');
      let resolved = await realpath(dest);
      if (!resolved.startsWith(root + sep)) return fail(404);
      let file = await stat(resolved);
      if (file.isDirectory()) {
        dest = join(resolved, 'index.html');
        resolved = await realpath(dest);
        if (!resolved.startsWith(root + sep)) return fail(404);
        file = await stat(resolved);
      }
      if (!file.isFile()) return fail(404);
      const tag = '"' + file.size.toString(16) + '-' + Math.floor(file.mtimeMs).toString(16) + '"';
      res.setHeader('ETag', tag);
      res.setHeader('Cache-Control', 'private, no-cache');
      res.setHeader('Accept-Ranges', 'bytes');
      res.setHeader('Content-Type', types[extname(resolved)] || 'application/octet-stream');
      if (req.headers['if-none-match'] === tag) return fail(304);
      const interval = sliceFor(req.headers.range, file.size);
      if (interval === false) {
        res.setHeader('Content-Range', 'bytes */' + file.size);
        return fail(416);
      }
      if (interval) {
        res.setHeader(
          'Content-Range',
          'bytes ' + interval.start + '-' + interval.end + '/' + file.size
        );
        res.setHeader('Content-Length', interval.end - interval.start + 1);
        res.writeHead(206);
      } else {
        res.setHeader('Content-Length', file.size);
        res.writeHead(200);
      }
      if (req.method === 'HEAD') return res.end();
      // Video controls cancel reads frequently. Closing the request must close the file too.
      pipeline(createReadStream(resolved, interval || {}), res, () => {});
    } catch {
      if (!res.headersSent) fail(404);
      else res.destroy();
    }
  });
  await new Promise((ok, no) => {
    server.once('error', no);
    server.listen(port, '127.0.0.1', () => {
      server.off('error', no);
      ok();
    });
  });
  return server;
}
if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const given = process.argv.slice(2).find((x) => /^\d+$/.test(x));
  const server = await listen(given ? Number(given) : 6278);
  const origin = 'http://127.0.0.1:' + server.address().port + '/';
  console.log(
    '\n  张翼飞 · ASTRA / FLIGHT\n\n  ' +
      origin +
      '\n\n  关掉本窗口或按 Control + C 停止本地预览。\n'
  );
  if (process.argv.includes('--open') && process.platform === 'darwin')
    spawn('open', [origin], { stdio: 'ignore' }).unref();
}
