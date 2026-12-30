// Local files and older browsers can still open the unmodified standalone edition.
(() => {
  const panel = document.getElementById('game-load');
  const fallback = panel.querySelector('a');
  fallback.href += location.search + location.hash;
  if (location.protocol === 'file:' || !window.DecompressionStream || !window.crypto?.subtle) {
    location.replace(fallback.href);
    return;
  }
  const parts = JSON.parse(document.getElementById('game-files').textContent);
  const status = panel.querySelector('[role="status"]');
  const progress = panel.querySelector('progress');
  const output = panel.querySelector('output');
  const query = new URLSearchParams(location.search);
  if (query.has('dojo')) panel.querySelector('p').textContent = '按住追斩，金圈亮起时松手引雷。';
  if (query.get('sample') === 'kano') panel.querySelector('p').textContent = '卡诺的夜市，只剩下最后一盘烤串。';
  panel.querySelector('button').onclick = () => location.reload();

  let cursor = 0;
  const received = parts.map(() => 0);
  function report(index, bytes) {
    received[index] = bytes;
    progress.value = received.reduce((sum, n) => sum + n, 0);
    output.textContent = Math.floor(progress.position * 100) + '%';
  }
  const buffers = new Array(parts.length);
  // A slow connection is still a working connection. Only retry a stalled part.
  async function getPart(index, retry = false) {
    const part = parts[index];
    const ctrl = new AbortController();
    let timer;
    const reset = () => {
      clearTimeout(timer);
      timer = setTimeout(() => ctrl.abort(), 35000);
    };
    reset();
    try {
      const response = await fetch('../../assets/' + part.name, {
        signal: ctrl.signal, cache: retry ? 'reload' : 'force-cache',
      });
      if (!response.ok || !response.body) throw Error('HTTP ' + response.status);
      const reader = response.body.getReader();
      const bytes = new Uint8Array(part.bytes);
      let offset = 0;
      while (true) {
        const { value, done } = await reader.read();
        if (done) break;
        if (!value.length) continue;
        bytes.set(value, offset);
        offset += value.length;
        report(index, offset);
        reset();
      }
      if (offset !== part.bytes) throw Error('Incomplete download');
      const digest = new Uint8Array(await crypto.subtle.digest('SHA-256', bytes));
      if ('sha256-' + btoa(String.fromCharCode(...digest)) !== part.integrity)
        throw Error('Download damaged');
      return bytes;
    } catch (err) {
      ctrl.abort();
      report(index, 0);
      if (retry) throw err;
      return getPart(index, true);
    } finally {
      clearTimeout(timer);
    }
  }
  async function load() {
    while (cursor < parts.length) {
      const i = cursor++;
      buffers[i] = await getPart(i);
    }
  }
  async function start() {
    await Promise.all(Array.from({length: Math.min(4, parts.length)}, load));
    status.textContent = '正在启动';
    const stream = new Blob(buffers).stream().pipeThrough(new DecompressionStream('gzip'));
    const code = await new Response(stream).arrayBuffer();
    buffers.length = 0;
    const src = URL.createObjectURL(new Blob([code], { type: 'text/javascript' }));
    const script = document.createElement('script');
    try {
      await new Promise((ok, fail) => {
        script.onload = ok;
        script.onerror = fail;
        script.src = src;
        document.body.append(script);
      });
      panel.remove();
    } finally {
      URL.revokeObjectURL(src);
    }
  }
  start().catch(() => {
    status.textContent = '加载中断';
    panel.querySelector('footer').hidden = false;
  });
})();
