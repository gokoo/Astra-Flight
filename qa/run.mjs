import { listen } from '../serve.mjs';
import { spawn } from 'node:child_process';
import { once } from 'node:events';
import { fileURLToPath } from 'node:url';
const root = fileURLToPath(new URL('../', import.meta.url));
const requested = process.argv.slice(2);
const suites = ['linked', 'ihr', 'seo', 'games', 'screens', 'talent', 'flows', 'lab', 'studies', 'finder', 'editorial', 'access', 'layout'];
if (requested.some((file) => !suites.includes(file)))
  throw Error('Valid tests: ' + suites.join(', '));
const server = process.env.SITE_URL ? null : await listen(0);
const url = process.env.SITE_URL || 'http://127.0.0.1:' + server.address().port + '/';
try {
  for (const name of requested.length ? requested : suites) {
    console.log('\n□ ' + name);
    const task = spawn(process.execPath, ['qa/' + name + '.mjs'], {
      cwd: root,
      env: { ...process.env, SITE_URL: url },
      stdio: 'inherit',
    });
    const [code] = await once(task, 'exit');
    if (code !== 0) process.exitCode = 1;
  }
} finally {
  server?.close();
}
