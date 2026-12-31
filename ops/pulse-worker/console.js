export const CONSOLE_HTML = `<!doctype html>
<html lang="zh-CN">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover" />
  <meta name="robots" content="noindex, nofollow, noarchive" />
  <title>简历与访客后台 · Yifei Zhang</title>
  <style>
    :root {
      --paper: #f6f5ef;
      --card: #ffffff;
      --soft: #efede5;
      --ink: #191916;
      --muted: #64635c;
      --hair: rgba(25, 25, 22, 0.11);
      --slate: #162a44;
      --sun: #c84b26;
      --ok: #14533c;
      --ok-bg: #e3efe8;
      --warn-bg: #fbe9e2;
      --mono: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
      --sans: -apple-system, BlinkMacSystemFont, "PingFang SC", "Noto Sans SC", "Segoe UI", sans-serif;
    }
    * { box-sizing: border-box; }
    body {
      margin: 0;
      background: var(--paper);
      color: var(--ink);
      font: 400 14px/1.6 var(--sans);
      -webkit-font-smoothing: antialiased;
    }
    button, input, select, textarea { font: inherit; color: inherit; }
    button { cursor: pointer; border: 0; background: none; }
    .mono { font-family: var(--mono); font-variant-numeric: tabular-nums; }
    .wrap { max-width: 1180px; margin: 0 auto; padding: 20px 20px 64px; }

    /* Login Gate */
    .login-shell {
      min-height: 100svh; display: grid; place-items: center; padding: 24px;
    }
    .login-card {
      width: min(390px, 100%); background: var(--card); border: 1px solid var(--hair);
      border-radius: 16px; padding: 28px; box-shadow: 0 12px 36px rgba(25,25,22,0.06);
    }
    .login-card h1 { margin: 0 0 6px; font-size: 20px; letter-spacing: -0.02em; }
    .login-card p { margin: 0 0 18px; color: var(--muted); font-size: 13px; }
    .field { display: grid; gap: 6px; margin-bottom: 14px; }
    .field label { font-size: 12.5px; font-weight: 600; color: var(--muted); }
    .input, select, textarea {
      width: 100%; padding: 9px 12px; border: 1px solid var(--hair);
      border-radius: 10px; background: var(--paper); outline: none;
    }
    .input:focus, select:focus, textarea:focus { border-color: var(--slate); background: #fff; }
    .btn-primary {
      display: inline-flex; align-items: center; justify-content: center; gap: 6px;
      background: var(--slate); color: #fff; font-weight: 600; padding: 9px 16px;
      border-radius: 10px; transition: opacity .15s;
    }
    .btn-primary:hover { opacity: .92; }
    .btn-soft {
      display: inline-flex; align-items: center; gap: 6px; padding: 7px 12px;
      border-radius: 9px; border: 1px solid var(--hair); background: var(--card);
      font-size: 13px; font-weight: 500;
    }
    .btn-soft:hover { background: var(--soft); }
    .btn-danger { color: var(--sun); }
    .err { color: var(--sun); font-size: 13px; margin-top: 8px; min-height: 20px; }

    /* Topbar */
    .topbar {
      display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between;
      gap: 12px; padding: 14px 0 18px; border-bottom: 1px solid var(--hair); margin-bottom: 18px;
    }
    .brand { display: flex; align-items: center; gap: 10px; }
    .brand-dot {
      width: 10px; height: 10px; border-radius: 50%; background: var(--sun);
    }
    .brand h1 { margin: 0; font-size: 18px; letter-spacing: -0.02em; }
    .brand small { color: var(--muted); font-size: 12.5px; }
    .top-actions { display: flex; flex-wrap: wrap; align-items: center; gap: 8px; }
    .pill-toggle {
      display: inline-flex; align-items: center; gap: 6px; padding: 6px 11px;
      border-radius: 99px; border: 1px solid var(--hair); background: var(--card);
      font-size: 12.5px; font-weight: 500;
    }
    .pill-toggle.is-on { background: var(--ok-bg); color: var(--ok); border-color: rgba(20,83,60,.25); }

    /* Tabs & filters */
    .tabs {
      display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between;
      gap: 12px; margin-bottom: 18px;
    }
    .tab-group {
      display: inline-flex; gap: 4px; background: var(--soft); padding: 4px; border-radius: 11px;
    }
    .tab-btn {
      padding: 7px 14px; border-radius: 8px; font-size: 13.5px; font-weight: 600; color: var(--muted);
    }
    .tab-btn.active { background: var(--card); color: var(--ink); box-shadow: 0 1px 3px rgba(0,0,0,.07); }
    .filter-bar { display: flex; flex-wrap: wrap; align-items: center; gap: 8px; }
    .filter-bar select { width: auto; padding: 6px 10px; font-size: 13px; background: var(--card); }

    /* Cards & grids */
    .kpi-grid {
      display: grid; grid-template-columns: repeat(auto-fit, minmax(168px, 1fr));
      gap: 12px; margin-bottom: 18px;
    }
    .card {
      background: var(--card); border: 1px solid var(--hair); border-radius: 14px; padding: 16px 18px;
    }
    .kpi-label { font-size: 12.5px; color: var(--muted); margin-bottom: 6px; }
    .kpi-val { font-size: 26px; font-weight: 700; letter-spacing: -0.03em; line-height: 1.15; }
    .kpi-sub { font-size: 12px; color: var(--muted); margin-top: 5px; }
    .two-col { display: grid; grid-template-columns: 1.15fr 1fr; gap: 14px; margin-bottom: 16px; }
    .section-head {
      display: flex; align-items: baseline; justify-content: space-between; gap: 8px;
      margin: 0 0 14px;
    }
    .section-head h2 { margin: 0; font-size: 15px; letter-spacing: -0.01em; }
    .section-head small { color: var(--muted); font-size: 12px; }

    /* Funnel */
    .funnel { display: grid; gap: 9px; }
    .funnel-step {
      display: grid; grid-template-columns: 130px 1fr 78px; align-items: center; gap: 10px;
      font-size: 13px;
    }
    .bar-track { height: 11px; border-radius: 99px; background: var(--soft); overflow: hidden; }
    .bar-fill { height: 100%; border-radius: 99px; background: var(--slate); transition: width .35s; }
    .bar-fill.accent { background: var(--sun); }
    .bar-fill.ok { background: var(--ok); }
    .funnel-num { text-align: right; font-weight: 600; }

    /* Tables */
    .table-wrap { overflow-x: auto; }
    table { width: 100%; border-collapse: collapse; font-size: 13px; }
    th, td { padding: 9px 8px; border-bottom: 1px solid var(--hair); text-align: left; vertical-align: middle; }
    th { font-size: 12px; color: var(--muted); font-weight: 600; white-space: nowrap; }
    tr:hover td { background: rgba(246, 245, 239, 0.7); }
    .num { text-align: right; }

    /* Badges */
    .badge {
      display: inline-flex; align-items: center; gap: 4px; font-size: 11.5px; font-weight: 600;
      padding: 2px 8px; border-radius: 99px; white-space: nowrap; background: var(--soft); color: var(--ink);
    }
    .badge.hot { background: var(--warn-bg); color: var(--sun); }
    .badge.ok { background: var(--ok-bg); color: var(--ok); }
    .badge.slate { background: #e3e9f2; color: var(--slate); }
    .badge.warn { background: #fef3c7; color: #92400e; }

    /* Visitor Master-Detail */
    .split-view { display: grid; grid-template-columns: 380px 1fr; gap: 14px; align-items: start; }
    .visitor-list { display: grid; gap: 8px; max-height: 76vh; overflow-y: auto; padding-right: 2px; }
    .visitor-item {
      text-align: left; width: 100%; background: var(--card); border: 1px solid var(--hair);
      border-radius: 12px; padding: 12px 14px; display: grid; gap: 6px; transition: border-color .15s;
    }
    .visitor-item:hover { border-color: rgba(22,42,68,.35); }
    .visitor-item.selected { border-color: var(--slate); box-shadow: 0 0 0 1px var(--slate); }
    .visitor-top { display: flex; align-items: center; justify-content: space-between; gap: 8px; }
    .visitor-title { font-weight: 700; font-size: 13.5px; }
    .visitor-meta { font-size: 12px; color: var(--muted); display: flex; flex-wrap: wrap; gap: 6px; }
    .badge-row { display: flex; flex-wrap: wrap; gap: 5px; }

    /* Timeline */
    .timeline { list-style: none; margin: 14px 0 0; padding: 0; border-left: 2px solid var(--hair); margin-left: 6px; }
    .timeline li {
      position: relative; padding: 0 0 13px 16px; display: grid;
      grid-template-columns: 74px 1fr auto; gap: 8px; align-items: baseline; font-size: 13px;
    }
    .timeline li::before {
      content: ""; position: absolute; left: -5px; top: 6px; width: 8px; height: 8px;
      border-radius: 50%; background: var(--muted); border: 2px solid var(--card);
    }
    .timeline li.is-high::before { background: var(--sun); width: 10px; height: 10px; left: -6px; }
    .timeline li.is-demo::before { background: var(--ok); }
    .timeline-day {
      font-size: 12px; font-weight: 700; color: var(--slate); background: var(--soft);
      padding: 4px 10px; border-radius: 7px; margin: 14px 0 8px; display: inline-block;
    }
    .t-time { color: var(--muted); font-size: 12px; }
    .t-path { color: var(--muted); font-size: 11.5px; }

    /* Ref Link Form */
    .link-form {
      display: grid; grid-template-columns: 1.4fr 1fr 1fr 1fr auto; gap: 10px; align-items: end;
      margin-bottom: 16px;
    }
    .toast {
      position: fixed; bottom: 22px; right: 22px; background: var(--slate); color: #fff;
      padding: 10px 16px; border-radius: 10px; font-size: 13px; font-weight: 500;
      box-shadow: 0 8px 24px rgba(0,0,0,.18); opacity: 0; pointer-events: none; transition: opacity .2s;
    }
    .toast.show { opacity: 1; }
    .empty { padding: 34px 16px; text-align: center; color: var(--muted); font-size: 13.5px; }

    @media (max-width: 900px) {
      .two-col, .split-view, .link-form { grid-template-columns: 1fr; }
      .funnel-step { grid-template-columns: 104px 1fr 68px; }
      .visitor-list { max-height: 44vh; }
    }
  </style>
</head>
<body>
  <div id="app"></div>
  <div id="toast" class="toast" role="status" aria-live="polite"></div>

  <script>
    const state = {
      authed: false,
      tab: 'overview',
      days: 30,
      bots: false,
      overview: null,
      visitors: [],
      selectedVid: null,
      detail: null,
      links: [],
      filterRef: '',
      filterIntent: false,
      filterReturning: false,
      search: '',
    };

    const STATUS_LABEL = {
      reached: '已触达',
      visited: '已访问',
      replied: '已沟通',
      won: '已合作',
      archived: '归档',
    };

    const KIND_BADGE = {
      resume_download: { text: '简历下载', cls: 'hot' },
      contact_intent: { text: '联系意向', cls: 'hot' },
      demo_action: { text: '体验交互', cls: 'ok' },
      work_click: { text: '查看作品', cls: 'slate' },
      article_read: { text: '阅读文章', cls: 'slate' },
      section_view: { text: '浏览区块', cls: '' },
      scroll_depth: { text: '阅读深度', cls: '' },
      engagement: { text: '有效停留', cls: '' },
      pageview: { text: '进入页面', cls: '' },
    };

    function esc(s) {
      return String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
    }

    function toast(msg) {
      const el = document.getElementById('toast');
      el.textContent = msg;
      el.classList.add('show');
      clearTimeout(toast._t);
      toast._t = setTimeout(() => el.classList.remove('show'), 2200);
    }

    function fmtDur(sec) {
      sec = Math.round(Number(sec) || 0);
      if (sec < 60) return sec + ' 秒';
      const m = Math.floor(sec / 60);
      const s = sec % 60;
      return m + ' 分 ' + (s ? s + ' 秒' : '');
    }

    function fmtRel(ts) {
      if (!ts) return '—';
      const diff = Date.now() - ts;
      if (diff < 60000) return '刚刚';
      if (diff < 3600000) return Math.floor(diff / 60000) + ' 分钟前';
      if (diff < 86400000) return Math.floor(diff / 3600000) + ' 小时前';
      const d = new Date(ts);
      return (d.getMonth() + 1) + '/' + d.getDate() + ' ' + String(d.getHours()).padStart(2, '0') + ':' + String(d.getMinutes()).padStart(2, '0');
    }

    function fmtTime(ts) {
      const d = new Date(ts);
      return [d.getHours(), d.getMinutes(), d.getSeconds()].map((n) => String(n).padStart(2, '0')).join(':');
    }

    function fmtDay(ts) {
      const d = new Date(ts);
      return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
    }

    function isOptedOut() {
      try { return localStorage.getItem('af_optout') === '1'; } catch { return false; }
    }

    function toggleSelfIgnore() {
      try {
        const next = !isOptedOut();
        localStorage.setItem('af_optout', next ? '1' : '0');
        toast(next ? '已开启本机免追踪（你的访问不再计入统计）' : '已恢复本机访问统计');
        render();
      } catch {}
    }

    async function api(path, opts = {}) {
      const res = await fetch(path, {
        credentials: 'same-origin',
        headers: { 'Content-Type': 'application/json', ...(opts.headers || {}) },
        ...opts,
      });
      if (res.status === 401) {
        state.authed = false;
        render();
        throw new Error('Unauthorized');
      }
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error || '请求失败');
      return data;
    }

    async function loadAll() {
      const q = 'days=' + state.days + '&bots=' + (state.bots ? '1' : '0');
      const vq = q +
        (state.filterRef ? '&ref=' + encodeURIComponent(state.filterRef) : '') +
        (state.filterIntent ? '&intent=1' : '') +
        (state.filterReturning ? '&returning=1' : '') +
        (state.search ? '&q=' + encodeURIComponent(state.search) : '');
      const [ov, vis, lks] = await Promise.all([
        api('/api/pulse/admin/overview?' + q),
        api('/api/pulse/admin/visitors?' + vq),
        api('/api/pulse/admin/links'),
      ]);
      state.overview = ov;
      state.visitors = vis.visitors || [];
      state.links = lks.links || [];
      if (state.selectedVid && !state.visitors.some((v) => v.vid === state.selectedVid)) {
        state.selectedVid = null;
        state.detail = null;
      }
      if (!state.selectedVid && state.visitors.length && state.tab === 'visitors') {
        await selectVisitor(state.visitors[0].vid, false);
      }
      render();
    }

    async function selectVisitor(vid, shouldRender = true) {
      state.selectedVid = vid;
      state.detail = await api('/api/pulse/admin/visitor/' + encodeURIComponent(vid));
      if (shouldRender) render();
    }

    async function copyUrl(url) {
      try {
        await navigator.clipboard.writeText(url);
        toast('已复制：' + url);
      } catch {
        prompt('请手动复制链接：', url);
      }
    }

    function renderLogin() {
      document.getElementById('app').innerHTML = \`
        <div class="login-shell">
          <form class="login-card" id="login-form">
            <h1>简历与访客后台</h1>
            <p>yifei.degotchi.com 私有转化与渠道归因控制台（noindex）</p>
            <div class="field">
              <label for="pw">管理口令</label>
              <input class="input" id="pw" type="password" autocomplete="current-password" required autofocus placeholder="输入后台密码" />
            </div>
            <button class="btn-primary" style="width:100%" type="submit">进入控制台</button>
            <div class="err" id="login-err"></div>
          </form>
        </div>
      \`;
      document.getElementById('login-form').onsubmit = async (e) => {
        e.preventDefault();
        const pw = document.getElementById('pw').value;
        const err = document.getElementById('login-err');
        err.textContent = '';
        try {
          await api('/api/pulse/login', { method: 'POST', body: JSON.stringify({ password: pw }) });
          state.authed = true;
          await loadAll();
        } catch (ex) {
          err.textContent = ex.message;
        }
      };
    }

    function renderOverview() {
      const ov = state.overview;
      if (!ov) return '<div class="empty">正在加载统计数据…</div>';
      const k = ov.kpi;
      const returnRate = k.unique_visitors ? Math.round((k.returning_visitors / k.unique_visitors) * 100) : 0;
      const intentRate = k.unique_visitors ? Math.round((k.high_intent_visitors / k.unique_visitors) * 100) : 0;
      const funnelMax = Math.max(1, k.unique_visitors, ov.linksSummary.total_links || 0);
      const funnelSteps = [
        { label: '已建触达链接', n: ov.linksSummary.total_links || 0, cls: '' },
        { label: '网站独立访客', n: k.unique_visitors, cls: '' },
        { label: '查看作品 / 文章', n: k.viewed_work_visitors, cls: '' },
        { label: '深度体验 / 滚≥50%', n: k.deep_visitors, cls: 'ok' },
        { label: '高意向（简历/联系）', n: k.high_intent_visitors, cls: 'accent' },
      ];

      const maxInterest = Math.max(1, ...(ov.interests || []).map((x) => x.visitors));

      return \`
        <div class="kpi-grid">
          <div class="card">
            <div class="kpi-label">独立访客（真实人类）</div>
            <div class="kpi-val mono">\${k.unique_visitors}</div>
            <div class="kpi-sub">已过滤疑似 Bot/预览：\${k.bot_visits_filtered}</div>
          </div>
          <div class="card">
            <div class="kpi-label">回访访客</div>
            <div class="kpi-val mono">\${k.returning_visitors}</div>
            <div class="kpi-sub">回访率 \${returnRate}%（≥2 次访问）</div>
          </div>
          <div class="card">
            <div class="kpi-label">高意向访客</div>
            <div class="kpi-val mono" style="color:var(--sun)">\${k.high_intent_visitors}</div>
            <div class="kpi-sub">转化率 \${intentRate}%（简历或联系）</div>
          </div>
          <div class="card">
            <div class="kpi-label">简历下载</div>
            <div class="kpi-val mono">\${k.resume_downloads}</div>
            <div class="kpi-sub">\${k.resume_visitors} 位独立访客</div>
          </div>
          <div class="card">
            <div class="kpi-label">邮箱复制 / 点击</div>
            <div class="kpi-val mono">\${k.contact_intents}</div>
            <div class="kpi-sub">\${k.contact_visitors} 位独立访客</div>
          </div>
          <div class="card">
            <div class="kpi-label">平均有效停留</div>
            <div class="kpi-val mono">\${fmtDur(k.avg_active_sec)}</div>
            <div class="kpi-sub">仅计前台可见阅读时间</div>
          </div>
        </div>

        <div class="two-col">
          <div class="card">
            <div class="section-head">
              <h2>商业转化漏斗</h2>
              <small>定位获客与转化卡点</small>
            </div>
            <div class="funnel">
              \${funnelSteps.map((s) => \`
                <div class="funnel-step">
                  <span>\${s.label}</span>
                  <div class="bar-track"><div class="bar-fill \${s.cls}" style="width:\${Math.max(s.n ? 4 : 0, Math.round((s.n / funnelMax) * 100))}%"></div></div>
                  <span class="funnel-num mono">\${s.n}</span>
                </div>
              \`).join('')}
            </div>
          </div>

          <div class="card">
            <div class="section-head">
              <h2>市场兴趣分布（内容热度）</h2>
              <small>看哪些方向最吸引真实客户</small>
            </div>
            \${ov.interests.length ? \`
              <div class="funnel">
                \${ov.interests.slice(0, 7).map((it) => \`
                  <div class="funnel-step">
                    <span title="\${esc(it.title)}" style="overflow:hidden;text-overflow:ellipsis;white-space:nowrap">\${esc(it.title)}</span>
                    <div class="bar-track"><div class="bar-fill \${it.high_intent_visitors ? 'accent' : ''}" style="width:\${Math.round((it.visitors / maxInterest) * 100)}%"></div></div>
                    <span class="funnel-num mono">\${it.visitors}人</span>
                  </div>
                \`).join('')}
              </div>
            \` : '<div class="empty">暂无内容互动数据，发一条 ?ref= 链接试试</div>'}
          </div>
        </div>

        <div class="two-col">
          <div class="card">
            <div class="section-head">
              <h2>获客渠道转化对比</h2>
              <small>按首次归因渠道统计</small>
            </div>
            <div class="table-wrap">
              <table>
                <thead><tr><th>渠道来源</th><th class="num">访客</th><th class="num">回访</th><th class="num">深度浏览</th><th class="num">高意向</th><th class="num">均停留</th></tr></thead>
                <tbody>
                  \${ov.channels.length ? ov.channels.map((c) => \`
                    <tr>
                      <td><strong>\${esc(c.source)}</strong></td>
                      <td class="num mono">\${c.visitors}</td>
                      <td class="num mono">\${c.returning_cnt}</td>
                      <td class="num mono">\${c.deep}</td>
                      <td class="num mono">\${c.high_intent ? '<span class="badge hot">' + c.high_intent + '</span>' : '0'}</td>
                      <td class="num mono">\${fmtDur(c.avg_sec)}</td>
                    </tr>
                  \`).join('') : '<tr><td colspan="6" class="empty">暂无渠道数据</td></tr>'}
                </tbody>
              </table>
            </div>
          </div>

          <div class="card">
            <div class="section-head">
              <h2>地区与设备特征</h2>
              <small>基于 Cloudflare 边缘网络识别</small>
            </div>
            <div style="display:flex;flex-wrap:wrap;gap:6px;margin-bottom:12px">
              \${ov.devices.map((d) => \`<span class="badge slate">\${esc(d.device)} · \${d.visitors}</span>\`).join('')}
            </div>
            <div class="table-wrap">
              <table>
                <thead><tr><th>城市 / 地区</th><th class="num">独立访客</th></tr></thead>
                <tbody>
                  \${ov.geo.length ? ov.geo.map((g) => \`
                    <tr><td>\${esc(g.place)}</td><td class="num mono">\${g.visitors}</td></tr>
                  \`).join('') : '<tr><td colspan="2" class="empty">暂无地区数据</td></tr>'}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      \`;
    }

    function renderVisitors() {
      const listHtml = state.visitors.length
        ? state.visitors.map((v) => {
            const refCode = v.last_ref || v.first_ref;
            const title = refCode ? '#' + refCode.toUpperCase() : '访客 ' + v.vid.slice(0, 6).toUpperCase();
            const sub = [
              v.ref_label || v.first_source,
              '第 ' + v.visit_count + ' 次访问',
              v.city || v.country || '未知地区',
              v.device,
            ].filter(Boolean).join(' · ');
            return \`
              <button type="button" class="visitor-item \${state.selectedVid === v.vid ? 'selected' : ''}" data-vid="\${esc(v.vid)}">
                <div class="visitor-top">
                  <span class="visitor-title mono">\${esc(title)}</span>
                  <span class="t-time">\${fmtRel(v.last_seen)}</span>
                </div>
                <div class="visitor-meta">\${esc(sub)}</div>
                <div class="badge-row">
                  \${v.has_contact_intent ? '<span class="badge hot">联系意向</span>' : ''}
                  \${v.has_resume_download ? '<span class="badge hot">下载简历</span>' : ''}
                  \${v.has_demo_action ? '<span class="badge ok">体验 Demo</span>' : ''}
                  \${v.visit_count >= 2 ? '<span class="badge slate">回访 ×' + v.visit_count + '</span>' : ''}
                  \${v.ref_shared_visitors > 1 ? '<span class="badge warn">链接被 ' + v.ref_shared_visitors + ' 人打开</span>' : ''}
                  \${v.total_active_sec ? '<span class="badge">' + fmtDur(v.total_active_sec) + '</span>' : ''}
                  \${v.is_bot ? '<span class="badge warn">疑似 Bot</span>' : ''}
                </div>
              </button>
            \`;
          }).join('')
        : '<div class="card empty">当前筛选条件下暂无访客记录</div>';

      let detailHtml = '<div class="card empty">点击左侧任意访客，查看完整行为时间线</div>';
      if (state.detail) {
        const v = state.detail.visitor;
        const refCode = v.last_ref || v.first_ref;
        let lastDay = '';
        const grouped = [];
        for (const ev of (state.detail.events || [])) {
          const day = fmtDay(ev.ts);
          if (day !== lastDay) {
            lastDay = day;
            grouped.push({ day, items: [] });
          }
          grouped[grouped.length - 1].items.push(ev);
        }
        const eventsHtml = grouped.map((g) => \`
          <div class="timeline-day mono">\${g.day}</div>
          <ul class="timeline">
            \${g.items.map((ev) => {
              const kb = KIND_BADGE[ev.kind] || { text: ev.kind, cls: '' };
              const liCls = (ev.kind === 'resume_download' || ev.kind === 'contact_intent') ? 'is-high' : ev.kind === 'demo_action' ? 'is-demo' : '';
              const text = ev.label || ev.target || ev.path;
              const extra = ev.kind === 'engagement' ? (' · ' + fmtDur(ev.value)) : ev.kind === 'scroll_depth' ? (' · ' + ev.value + '%') : '';
              return \`<li class="\${liCls}">
                <span class="t-time mono">\${fmtTime(ev.ts)}</span>
                <div><strong>\${esc(text)}\${esc(extra)}</strong><div class="t-path mono">\${esc(ev.path)}</div></div>
                <span class="badge \${kb.cls}">\${kb.text}</span>
              </li>\`;
            }).join('')}
          </ul>
        \`).join('');

        detailHtml = \`
          <div class="card">
            <div class="section-head">
              <div>
                <h2 class="mono">\${refCode ? '访客 #' + esc(refCode.toUpperCase()) : '匿名访客 ' + esc(v.vid.slice(0, 8))} · \${esc(v.ref_label || v.first_source)}</h2>
                <small>第 \${v.visit_count} 次访问 · \${esc([v.city, v.region, v.country].filter(Boolean).join(', ') || '未知地区')} · \${esc(v.device + ' / ' + v.os + ' / ' + v.browser)} · 累计停留 \${fmtDur(v.total_active_sec)} · 最大滚动 \${v.max_scroll}%</small>
              </div>
              \${refCode ? '<span class="badge slate mono">?ref=' + esc(refCode) + '</span>' : ''}
            </div>

            <div style="display:flex;gap:8px;margin-bottom:14px">
              <input class="input" id="visitor-note" value="\${esc(v.note || '')}" placeholder="给这位访客记一条备注（如：推测关注企业 AI 与 RLS，下次沟通重点聊灵枢）" />
              <button class="btn-soft" id="save-note" type="button">保存备注</button>
            </div>

            <div>\${eventsHtml || '<div class="empty">暂无详细事件</div>'}</div>
          </div>
        \`;
      }

      return \`
        <div class="card" style="margin-bottom:14px;display:flex;flex-wrap:wrap;gap:10px;align-items:center">
          <input class="input" id="v-search" style="width:220px" value="\${esc(state.search)}" placeholder="搜编号 / 渠道 / 城市 / 备注" />
          <select id="v-ref" style="width:auto">
            <option value="">全部渠道编号</option>
            \${state.links.map((l) => \`<option value="\${esc(l.code)}" \${state.filterRef === l.code ? 'selected' : ''}>#\${esc(l.code)} · \${esc(l.label)}</option>\`).join('')}
          </select>
          <button type="button" class="pill-toggle \${state.filterIntent ? 'is-on' : ''}" id="f-intent">只看高意向（简历/联系）</button>
          <button type="button" class="pill-toggle \${state.filterReturning ? 'is-on' : ''}" id="f-ret">只看回访</button>
        </div>
        <div class="split-view">
          <div class="visitor-list">\${listHtml}</div>
          <div>\${detailHtml}</div>
        </div>
      \`;
    }

    function renderLinks() {
      return \`
        <div class="card" style="margin-bottom:16px">
          <div class="section-head">
            <h2>生成独立渠道 / 客户专属链接</h2>
            <small>留空编号自动生成 5 位随机码（如 ?ref=a7k2m），对方打开后自动把状态更新为「已访问」</small>
          </div>
          <form class="link-form" id="new-link-form">
            <div class="field" style="margin:0">
              <label>触达对象 / 用途（必填）</label>
              <input class="input" name="label" required placeholder="例如：某厂 AI 负责人 · 张总" />
            </div>
            <div class="field" style="margin:0">
              <label>渠道</label>
              <select name="channel">
                <option value="BOSS直聘">BOSS直聘</option>
                <option value="微信">微信</option>
                <option value="小红书">小红书</option>
                <option value="脉脉">脉脉</option>
                <option value="LinkedIn">LinkedIn</option>
                <option value="直投">直投 / 邮件</option>
                <option value="其他">其他</option>
              </select>
            </div>
            <div class="field" style="margin:0">
              <label>落地页</label>
              <select name="target_path">
                <option value="/">首页 /</option>
                <option value="/work/ihr/">灵枢 iHR</option>
                <option value="/note/architecture/">AI 架构取舍文章</option>
                <option value="/work/agent/">AgentPlatform</option>
                <option value="/work/ihr-analysis/">灵枢交互分析 Demo</option>
                <option value="/en/">英文首页 /en/</option>
              </select>
            </div>
            <div class="field" style="margin:0">
              <label>自定义编号（可留空）</label>
              <input class="input mono" name="code" placeholder="留空自动生成" />
            </div>
            <button class="btn-primary" type="submit">生成并复制</button>
          </form>
        </div>

        <div class="card">
          <div class="section-head">
            <h2>触达台账（共 \${state.links.length} 条）</h2>
            <a class="btn-soft" href="/api/pulse/admin/export.csv?type=links">导出 CSV</a>
          </div>
          <div class="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>编号</th>
                  <th>触达对象</th>
                  <th>渠道</th>
                  <th>跟进状态</th>
                  <th class="num">独立访客</th>
                  <th class="num">高意向</th>
                  <th>最近访问</th>
                  <th>操作</th>
                </tr>
              </thead>
              <tbody>
                \${state.links.map((l) => {
                  const fullUrl = 'https://yifei.degotchi.com' + l.target_path + '?ref=' + l.code;
                  return \`
                    <tr>
                      <td class="mono"><strong>?\${esc(l.code)}</strong></td>
                      <td>
                        <div><strong>\${esc(l.label)}</strong></div>
                        \${l.unique_visitors > 1 ? '<span class="badge warn">多人打开（可能被转发）</span>' : ''}
                      </td>
                      <td><span class="badge slate">\${esc(l.channel)}</span></td>
                      <td>
                        <select class="status-sel" data-code="\${esc(l.code)}" style="width:auto;padding:4px 8px;font-size:12.5px">
                          \${Object.entries(STATUS_LABEL).map(([k, v]) => \`<option value="\${k}" \${l.status === k ? 'selected' : ''}>\${v}</option>\`).join('')}
                        </select>
                      </td>
                      <td class="num mono">\${l.unique_visitors}</td>
                      <td class="num mono">\${l.high_intent_visitors ? '<span class="badge hot">' + l.high_intent_visitors + '</span>' : '0'}</td>
                      <td class="t-time">\${fmtRel(l.last_seen)}</td>
                      <td style="white-space:nowrap">
                        <button type="button" class="btn-soft copy-link" data-url="\${esc(fullUrl)}">复制链接</button>
                        <button type="button" class="btn-soft view-ref" data-code="\${esc(l.code)}">看访客</button>
                        <button type="button" class="btn-soft btn-danger del-link" data-code="\${esc(l.code)}">删</button>
                      </td>
                    </tr>
                  \`;
                }).join('')}
              </tbody>
            </table>
          </div>
        </div>
      \`;
    }

    function renderSettings() {
      const optOut = isOptedOut();
      return \`
        <div class="two-col">
          <div class="card">
            <div class="section-head"><h2>本机排除与数据导出</h2></div>
            <p style="color:var(--muted);margin-top:0">在你自己常用的电脑和手机浏览器里开启「免追踪」，即可避免自己的调试和预览污染转化漏斗。</p>
            <div style="display:flex;flex-wrap:wrap;gap:10px;margin-top:14px">
              <button type="button" class="btn-primary" id="btn-self-opt">\${optOut ? '已屏蔽本机访问（点击恢复）' : '立即屏蔽本机访问'}</button>
              <a class="btn-soft" href="/api/pulse/admin/export.csv?type=visitors">导出访客 CSV</a>
              <a class="btn-soft" href="/api/pulse/admin/export.csv?type=links">导出链接台账 CSV</a>
            </div>
          </div>
          <div class="card">
            <div class="section-head"><h2>隐私与合规边界</h2></div>
            <ul style="margin:0;padding-left:18px;color:var(--muted);display:grid;gap:6px">
              <li>仅使用 <code>localStorage</code> 随机匿名 ID，不做 Canvas / 字体 / 硬件指纹采集，不存访客明文 IP。</li>
              <li>自动尊重浏览器 <code>Do Not Track</code>，网站页脚提供一键暂停统计入口。</li>
              <li>后台路径 <code>/console</code> 与接口 <code>/api/pulse/*</code> 全部返回 <code>X-Robots-Tag: noindex</code>，且在 <code>robots.txt</code> 禁止抓取。</li>
              <li>同一 <code>?ref=</code> 被多位访客打开时自动标黄「可能被转发」，避免把转发或平台预览误判为收件人本人。</li>
            </ul>
          </div>
        </div>
      \`;
    }

    function render() {
      if (!state.authed) return renderLogin();
      const optOut = isOptedOut();
      document.getElementById('app').innerHTML = \`
        <div class="wrap">
          <header class="topbar">
            <div class="brand">
              <span class="brand-dot"></span>
              <div>
                <h1>简历与访客后台</h1>
                <small class="mono">yifei.degotchi.com · Cloudflare D1 实时归因</small>
              </div>
            </div>
            <div class="top-actions">
              <button type="button" class="pill-toggle \${optOut ? 'is-on' : ''}" id="top-optout">
                \${optOut ? '✓ 本机已免追踪' : '屏蔽本机访问'}
              </button>
              <a class="btn-soft" href="/" target="_blank" rel="noreferrer">打开网站</a>
              <button type="button" class="btn-soft" id="btn-refresh">刷新</button>
              <button type="button" class="btn-soft btn-danger" id="btn-logout">退出</button>
            </div>
          </header>

          <div class="tabs">
            <div class="tab-group" role="tablist">
              <button type="button" class="tab-btn \${state.tab === 'overview' ? 'active' : ''}" data-tab="overview">总览与漏斗</button>
              <button type="button" class="tab-btn \${state.tab === 'visitors' ? 'active' : ''}" data-tab="visitors">访客时间线</button>
              <button type="button" class="tab-btn \${state.tab === 'links' ? 'active' : ''}" data-tab="links">专属链接台账</button>
              <button type="button" class="tab-btn \${state.tab === 'settings' ? 'active' : ''}" data-tab="settings">隐私与导出</button>
            </div>
            <div class="filter-bar">
              <select id="days-sel" aria-label="时间范围">
                <option value="7" \${state.days === 7 ? 'selected' : ''}>最近 7 天</option>
                <option value="30" \${state.days === 30 ? 'selected' : ''}>最近 30 天</option>
                <option value="90" \${state.days === 90 ? 'selected' : ''}>最近 90 天</option>
                <option value="3650" \${state.days === 3650 ? 'selected' : ''}>全部时间</option>
              </select>
              <button type="button" class="pill-toggle \${state.bots ? 'is-on' : ''}" id="bots-toggle">
                \${state.bots ? '已含疑似 Bot' : '已过滤爬虫/预览'}
              </button>
            </div>
          </div>

          <main>
            \${state.tab === 'overview' ? renderOverview() : state.tab === 'visitors' ? renderVisitors() : state.tab === 'links' ? renderLinks() : renderSettings()}
          </main>
        </div>
      \`;

      bindEvents();
    }

    function bindEvents() {
      document.getElementById('top-optout').onclick = toggleSelfIgnore;
      document.getElementById('btn-refresh').onclick = () => loadAll().then(() => toast('已刷新最新数据'));
      document.getElementById('btn-logout').onclick = async () => {
        await api('/api/pulse/logout', { method: 'POST' });
        state.authed = false;
        render();
      };
      document.getElementById('days-sel').onchange = (e) => {
        state.days = Number(e.target.value);
        loadAll();
      };
      document.getElementById('bots-toggle').onclick = () => {
        state.bots = !state.bots;
        loadAll();
      };
      document.querySelectorAll('.tab-btn').forEach((btn) => {
        btn.onclick = async () => {
          state.tab = btn.dataset.tab;
          if (state.tab === 'visitors' && !state.selectedVid && state.visitors.length) {
            await selectVisitor(state.visitors[0].vid, false);
          }
          render();
        };
      });

      // Visitor tab bindings
      document.querySelectorAll('.visitor-item').forEach((el) => {
        el.onclick = () => selectVisitor(el.dataset.vid);
      });
      const vSearch = document.getElementById('v-search');
      if (vSearch) {
        vSearch.onkeydown = (e) => {
          if (e.key === 'Enter') { state.search = vSearch.value.trim(); loadAll(); }
        };
      }
      const vRef = document.getElementById('v-ref');
      if (vRef) vRef.onchange = () => { state.filterRef = vRef.value; loadAll(); };
      const fIntent = document.getElementById('f-intent');
      if (fIntent) fIntent.onclick = () => { state.filterIntent = !state.filterIntent; loadAll(); };
      const fRet = document.getElementById('f-ret');
      if (fRet) fRet.onclick = () => { state.filterReturning = !state.filterReturning; loadAll(); };
      const saveNote = document.getElementById('save-note');
      if (saveNote && state.selectedVid) {
        saveNote.onclick = async () => {
          const note = document.getElementById('visitor-note').value;
          await api('/api/pulse/admin/visitor/' + encodeURIComponent(state.selectedVid), {
            method: 'PATCH',
            body: JSON.stringify({ note }),
          });
          toast('访客备注已保存');
          await loadAll();
        };
      }

      // Links tab bindings
      const linkForm = document.getElementById('new-link-form');
      if (linkForm) {
        linkForm.onsubmit = async (e) => {
          e.preventDefault();
          const fd = new FormData(linkForm);
          try {
            const res = await api('/api/pulse/admin/links', {
              method: 'POST',
              body: JSON.stringify({
                label: fd.get('label'),
                channel: fd.get('channel'),
                target_path: fd.get('target_path'),
                code: fd.get('code'),
              }),
            });
            await copyUrl(res.url);
            await loadAll();
          } catch (ex) {
            toast(ex.message);
          }
        };
      }
      document.querySelectorAll('.copy-link').forEach((b) => (b.onclick = () => copyUrl(b.dataset.url)));
      document.querySelectorAll('.view-ref').forEach((b) => {
        b.onclick = () => {
          state.filterRef = b.dataset.code;
          state.tab = 'visitors';
          loadAll();
        };
      });
      document.querySelectorAll('.status-sel').forEach((sel) => {
        sel.onchange = async () => {
          await api('/api/pulse/admin/links/' + encodeURIComponent(sel.dataset.code), {
            method: 'PATCH',
            body: JSON.stringify({ status: sel.value }),
          });
          toast('状态已更新');
          await loadAll();
        };
      });
      document.querySelectorAll('.del-link').forEach((b) => {
        b.onclick = async () => {
          if (!confirm('确认删除编号 ?' + b.dataset.code + '？（已有历史访客记录会保留）')) return;
          await api('/api/pulse/admin/links/' + encodeURIComponent(b.dataset.code), { method: 'DELETE' });
          toast('已删除');
          await loadAll();
        };
      });

      const selfOpt = document.getElementById('btn-self-opt');
      if (selfOpt) selfOpt.onclick = toggleSelfIgnore;
    }

    (async function init() {
      try {
        const me = await fetch('/api/pulse/me', { credentials: 'same-origin' }).then((r) => r.json());
        state.authed = !!me.authenticated;
        if (state.authed) await loadAll();
        else render();
      } catch {
        render();
      }
    })();
  </script>
</body>
</html>`;
