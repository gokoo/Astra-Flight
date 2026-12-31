import { CONSOLE_HTML } from './console.js';

const COOKIE_NAME = 'af_console';
const SESSION_TTL_SEC = 7 * 24 * 3600;
const MAX_BODY_BYTES = 16384;
const ALLOWED_KINDS = new Set([
  'pageview',
  'section_view',
  'scroll_depth',
  'work_click',
  'demo_action',
  'article_read',
  'resume_download',
  'contact_intent',
  'engagement',
]);
const ALLOWED_STATUS = new Set(['reached', 'visited', 'replied', 'won', 'archived']);

const BOT_UA =
  /bot\b|crawler|spider|slurp|mediapartners|facebookexternalhit|facebot|twitterbot|linkedinbot|slackbot|discordbot|telegrambot|whatsapp|applebot|bingpreview|googleother|oai-searchbot|chatgpt-user|gptbot|perplexitybot|claudebot|claude-searchbot|baiduspider|bytespider|yandex|duckduckbot|semrush|ahrefs|mj12bot|headlesschrome|playwright|puppeteer|curl\/|wget\/|python-requests|go-http-client|httpie|postman|uptime|pingdom|datadog|lighthouse|pagespeed/i;

const KNOWN_REF_CHANNELS = {
  boss: 'BOSS直聘',
  xhs: '小红书',
  xiaohongshu: '小红书',
  maimai: '脉脉',
  linkedin: 'LinkedIn',
  wechat: '微信',
  wx: '微信',
  github: 'GitHub',
  juejin: '掘金',
  zhihu: '知乎',
};

const CONTENT_NAMES = {
  ihr: '灵枢 iHR（图表下钻与分析）',
  'ihr-analysis': '灵枢 · 交互数据大屏 Demo',
  architecture: '企业 AI 架构取舍（RBAC → Agent Infra）',
  agent: 'AgentPlatform（长任务 AI 底座）',
  perf: '衡绩 PerfGrid（绩效计分引擎）',
  'interview-agent': '评聘智能体（日志与超时复盘）',
  score: '线上评分系统（十进制与联签）',
  tongxing: '同行 · 小满（企业 AI 互动课）',
  solpane: '晴窗 Solpane（App Store）',
  audit: '智能体评测（Coverage-CEG）',
  priority: '灵枢 · 组队算法与二分图匹配',
  retrieval: '灵枢 × Agent Infra（知识检索校验）',
  workload: '灵枢 · 工时饱和度 SQL 口径',
  chiproom: '芯音室（浏览器编曲台）',
  danlu: '丹炉（炼丹游戏）',
  'if-that-day': '如果那天（像素叙事游戏）',
  jielei: '借雷（单指武侠游戏）',
  flight: '机械飞鸟 3D 拆解室',
  paper: 'paperprint-fx（半调网屏）',
  kaiwu: '开物（项目估算器）',
  radar: 'AI Radar（情报简报）',
  sift: 'Sift（应用市场研究）',
  infra: 'Agent Infra（基础底座实拍）',
  judge: '评聘报告样本',
  capabilities: '能力、技术栈与合作方式',
  works: '代表作品展厅',
  writing: '工程笔记列表',
  contact: '联系方式区域',
};

const encoder = new TextEncoder();

function baseHeaders(extra = {}) {
  return {
    'X-Robots-Tag': 'noindex, nofollow, noarchive',
    'Cache-Control': 'no-store',
    'X-Content-Type-Options': 'nosniff',
    'Referrer-Policy': 'strict-origin-when-cross-origin',
    ...extra,
  };
}

function json(data, status = 200, extra = {}) {
  return new Response(JSON.stringify(data), {
    status,
    headers: baseHeaders({ 'Content-Type': 'application/json; charset=utf-8', ...extra }),
  });
}

function cleanStr(val, max = 120) {
  if (typeof val !== 'string') return '';
  return val.replace(/[\u0000-\u001f\u007f]/g, '').trim().slice(0, max);
}

function cleanCode(val) {
  return cleanStr(val, 32)
    .toLowerCase()
    .replace(/[^a-z0-9_-]/g, '');
}

function clampInt(val, min, max) {
  const n = Math.round(Number(val) || 0);
  return Math.max(min, Math.min(max, n));
}

function parseUA(ua = '') {
  const isBot = !ua || BOT_UA.test(ua);
  const device = /ipad|tablet|playbook|silk/i.test(ua)
    ? 'tablet'
    : /mobi|iphone|android.*mobile|windows phone/i.test(ua)
      ? 'mobile'
      : 'desktop';
  const os = /iphone|ipad|ios/i.test(ua)
    ? 'iOS'
    : /android/i.test(ua)
      ? 'Android'
      : /mac os x|macintosh/i.test(ua)
        ? 'macOS'
        : /windows/i.test(ua)
          ? 'Windows'
          : /linux/i.test(ua)
            ? 'Linux'
            : 'Other';
  const browser = /micromessenger/i.test(ua)
    ? 'WeChat'
    : /edg\//i.test(ua)
      ? 'Edge'
      : /chrome\//i.test(ua)
        ? 'Chrome'
        : /firefox\//i.test(ua)
          ? 'Firefox'
          : /safari\//i.test(ua)
            ? 'Safari'
            : 'Other';
  return { isBot, device, os, browser };
}

function normalizeSource(refCode, linkChannel, utmSource, referrer) {
  if (linkChannel) return linkChannel;
  if (refCode && KNOWN_REF_CHANNELS[refCode]) return KNOWN_REF_CHANNELS[refCode];
  if (utmSource) {
    const k = utmSource.toLowerCase();
    return KNOWN_REF_CHANNELS[k] || utmSource;
  }
  if (refCode) return '专属链接';
  if (referrer) {
    try {
      const host = new URL(referrer).hostname.replace(/^www\./, '').toLowerCase();
      if (!host || host === 'yifei.degotchi.com') return '直接访问';
      if (host.includes('google.')) return 'Google 搜索';
      if (host.includes('bing.')) return 'Bing 搜索';
      if (host.includes('baidu.')) return '百度搜索';
      if (host.includes('chatgpt.') || host.includes('perplexity.') || host.includes('claude.'))
        return 'AI 搜索';
      if (host.includes('zhipin.')) return 'BOSS直聘';
      if (host.includes('xiaohongshu.') || host.includes('xhslink.')) return '小红书';
      if (host.includes('maimai.')) return '脉脉';
      if (host.includes('linkedin.') || host === 'lnkd.in') return 'LinkedIn';
      if (host.includes('github.')) return 'GitHub';
      if (host.includes('zhihu.')) return '知乎';
      if (host.includes('juejin.')) return '掘金';
      if (host.includes('mp.weixin.') || host.includes('wechat')) return '微信';
      return host;
    } catch {
      return '外部引荐';
    }
  }
  return '直接访问';
}

function b64urlEncode(bytes) {
  let str = '';
  for (let i = 0; i < bytes.length; i++) str += String.fromCharCode(bytes[i]);
  return btoa(str).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

function b64urlDecode(str) {
  const pad = '='.repeat((4 - (str.length % 4)) % 4);
  const bin = atob(str.replace(/-/g, '+').replace(/_/g, '/') + pad);
  const bytes = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
  return bytes;
}

async function sha256(text) {
  return new Uint8Array(await crypto.subtle.digest('SHA-256', encoder.encode(text)));
}

async function timingSafeStrEqual(a, b) {
  const [ha, hb] = await Promise.all([sha256(a), sha256(b)]);
  return crypto.subtle.timingSafeEqual(ha, hb);
}

async function hmacSign(payload, secret) {
  const key = await crypto.subtle.importKey(
    'raw',
    encoder.encode(secret),
    { name: 'HMAC', hash: 'SHA-256' },
    false,
    ['sign']
  );
  const sig = await crypto.subtle.sign('HMAC', key, encoder.encode(payload));
  return b64urlEncode(new Uint8Array(sig));
}

async function createSessionCookie(secret) {
  const payload = b64urlEncode(
    encoder.encode(
      JSON.stringify({
        role: 'admin',
        exp: Math.floor(Date.now() / 1000) + SESSION_TTL_SEC,
        nonce: crypto.randomUUID(),
      })
    )
  );
  const sig = await hmacSign(payload, secret);
  return `${COOKIE_NAME}=${payload}.${sig}; HttpOnly; Secure; SameSite=Strict; Path=/; Max-Age=${SESSION_TTL_SEC}`;
}

async function verifySession(request, env) {
  const secret = env.SESSION_SECRET;
  if (!secret) return false;
  const cookieHeader = request.headers.get('Cookie') || '';
  const match = cookieHeader.match(new RegExp(`(?:^|;\\s*)${COOKIE_NAME}=([^;]+)`));
  if (!match) return false;
  const parts = match[1].split('.');
  if (parts.length !== 2) return false;
  const [payloadB64, sig] = parts;
  const expectedSig = await hmacSign(payloadB64, secret);
  const validSig = await timingSafeStrEqual(sig, expectedSig);
  if (!validSig) return false;
  try {
    const data = JSON.parse(new TextDecoder().decode(b64urlDecode(payloadB64)));
    return data?.role === 'admin' && Number(data.exp) > Math.floor(Date.now() / 1000);
  } catch {
    return false;
  }
}

function randomCode(len = 5) {
  const alphabet = 'abcdefghjkmnpqrstuvwxyz23456789';
  const bytes = new Uint8Array(len);
  crypto.getRandomValues(bytes);
  let out = '';
  for (let i = 0; i < len; i++) out += alphabet[bytes[i] % alphabet.length];
  return out;
}

async function readBoundedJson(request) {
  const cl = Number(request.headers.get('content-length') || 0);
  if (cl > MAX_BODY_BYTES) throw Object.assign(new Error('Payload too large'), { status: 413 });
  const text = await request.text();
  if (text.length > MAX_BODY_BYTES)
    throw Object.assign(new Error('Payload too large'), { status: 413 });
  return JSON.parse(text || '{}');
}

async function handleCollect(request, env) {
  const origin = request.headers.get('Origin') || '';
  if (
    origin &&
    origin !== 'https://yifei.degotchi.com' &&
    !origin.startsWith('http://127.0.0.1:') &&
    !origin.startsWith('http://localhost:')
  ) {
    return new Response(null, { status: 403, headers: baseHeaders() });
  }

  let body;
  try {
    body = await readBoundedJson(request);
  } catch (err) {
    return json({ error: err.message || 'Bad JSON' }, err.status || 400);
  }

  const vid = cleanStr(body.vid, 64).replace(/[^a-zA-Z0-9_-]/g, '');
  const sid = cleanStr(body.sid, 64).replace(/[^a-zA-Z0-9_-]/g, '');
  const rawEvents = Array.isArray(body.events) ? body.events.slice(0, 20) : [];
  if (!vid || !sid || !rawEvents.length) {
    return new Response(null, { status: 204, headers: baseHeaders() });
  }

  const ua = request.headers.get('User-Agent') || '';
  const { isBot, device, os, browser } = parseUA(ua);
  const cf = request.cf || {};
  const country = cleanStr(cf.country || '', 12);
  const region = cleanStr(cf.region || '', 64);
  const city = cleanStr(cf.city || '', 64);
  const lang = cleanStr(body.lang || 'zh', 10) === 'en' ? 'en' : 'zh';
  const refCode = cleanCode(body.ref || '');
  const utmSource = cleanStr(body.utm_source || '', 48);
  const referrer = cleanStr(body.referrer || '', 300);
  const visitNo = clampInt(body.visit_no, 1, 9999);
  const now = Date.now();

  let linkRow = null;
  if (refCode) {
    linkRow = await env.DB.prepare('SELECT code, channel, status FROM ref_links WHERE code = ?')
      .bind(refCode)
      .first();
  }
  const source = normalizeSource(refCode, linkRow?.channel || '', utmSource, referrer);

  let addActiveSec = 0;
  let maxScroll = 0;
  let viewedWork = 0;
  let demoAction = 0;
  let resumeDownload = 0;
  let contactIntent = 0;
  let landingPath = '/';

  const validEvents = [];
  for (const ev of rawEvents) {
    const kind = cleanStr(ev?.kind, 32);
    if (!ALLOWED_KINDS.has(kind)) continue;
    const path = cleanStr(ev?.path || '/', 180) || '/';
    const target = cleanStr(ev?.target || '', 80);
    const label = cleanStr(ev?.label || '', 180);
    const value = clampInt(ev?.value, 0, 7200);
    const ts = clampInt(ev?.ts || now, now - 86400_000, now + 60_000);
    const meta =
      ev?.meta && typeof ev.meta === 'object' ? JSON.stringify(ev.meta).slice(0, 400) : '';

    if (kind === 'pageview' && landingPath === '/') landingPath = path;
    if (kind === 'engagement') addActiveSec += Math.min(value, 600);
    if (kind === 'scroll_depth') maxScroll = Math.max(maxScroll, Math.min(value, 100));
    if (kind === 'work_click' || kind === 'article_read') viewedWork = 1;
    if (kind === 'pageview' && (path.startsWith('/work/') || path.startsWith('/note/') || path.startsWith('/en/work/') || path.startsWith('/en/note/'))) {
      viewedWork = 1;
    }
    if (kind === 'demo_action') demoAction = 1;
    if (kind === 'resume_download') resumeDownload = 1;
    if (kind === 'contact_intent') contactIntent = 1;

    validEvents.push({ ts, kind, path, target, label, value, meta });
  }

  if (!validEvents.length) {
    return new Response(null, { status: 204, headers: baseHeaders() });
  }

  const batch = [];

  // Upsert visitor
  batch.push(
    env.DB.prepare(
      `INSERT INTO visitors (
        vid, first_ref, last_ref, first_source, first_seen, last_seen, visit_count,
        country, region, city, device, os, browser, lang, is_bot,
        total_active_sec, max_scroll, has_viewed_work, has_demo_action, has_resume_download, has_contact_intent
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      ON CONFLICT(vid) DO UPDATE SET
        first_ref = CASE WHEN visitors.first_ref = '' THEN excluded.first_ref ELSE visitors.first_ref END,
        last_ref = CASE WHEN excluded.last_ref != '' THEN excluded.last_ref ELSE visitors.last_ref END,
        first_source = CASE WHEN visitors.first_source = '直接访问' AND excluded.first_source != '直接访问' THEN excluded.first_source ELSE visitors.first_source END,
        last_seen = MAX(visitors.last_seen, excluded.last_seen),
        visit_count = MAX(visitors.visit_count, excluded.visit_count),
        country = CASE WHEN excluded.country != '' THEN excluded.country ELSE visitors.country END,
        region = CASE WHEN excluded.region != '' THEN excluded.region ELSE visitors.region END,
        city = CASE WHEN excluded.city != '' THEN excluded.city ELSE visitors.city END,
        device = excluded.device,
        os = excluded.os,
        browser = excluded.browser,
        lang = excluded.lang,
        is_bot = CASE WHEN visitors.is_bot = 1 OR excluded.is_bot = 1 THEN 1 ELSE 0 END,
        total_active_sec = visitors.total_active_sec + excluded.total_active_sec,
        max_scroll = MAX(visitors.max_scroll, excluded.max_scroll),
        has_viewed_work = MAX(visitors.has_viewed_work, excluded.has_viewed_work),
        has_demo_action = MAX(visitors.has_demo_action, excluded.has_demo_action),
        has_resume_download = MAX(visitors.has_resume_download, excluded.has_resume_download),
        has_contact_intent = MAX(visitors.has_contact_intent, excluded.has_contact_intent)`
    ).bind(
      vid,
      refCode,
      refCode,
      source,
      now,
      now,
      visitNo,
      country,
      region,
      city,
      device,
      os,
      browser,
      lang,
      isBot ? 1 : 0,
      addActiveSec,
      maxScroll,
      viewedWork,
      demoAction,
      resumeDownload,
      contactIntent
    )
  );

  // Upsert session
  batch.push(
    env.DB.prepare(
      `INSERT INTO sessions (
        sid, vid, visit_no, ref_code, source, referrer, landing_path,
        started_at, last_at, active_sec, max_scroll, country, city, device, is_bot
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      ON CONFLICT(sid) DO UPDATE SET
        ref_code = CASE WHEN sessions.ref_code = '' THEN excluded.ref_code ELSE sessions.ref_code END,
        last_at = MAX(sessions.last_at, excluded.last_at),
        active_sec = sessions.active_sec + excluded.active_sec,
        max_scroll = MAX(sessions.max_scroll, excluded.max_scroll)`
    ).bind(
      sid,
      vid,
      visitNo,
      refCode,
      source,
      referrer,
      landingPath,
      now,
      now,
      addActiveSec,
      maxScroll,
      country,
      city,
      device,
      isBot ? 1 : 0
    )
  );

  // Insert events
  for (const ev of validEvents) {
    batch.push(
      env.DB.prepare(
        `INSERT INTO events (ts, vid, sid, ref_code, kind, path, target, label, value, meta)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
      ).bind(ev.ts, vid, sid, refCode, ev.kind, ev.path, ev.target, ev.label, ev.value, ev.meta)
    );
  }

  // Auto-promote ref_links status from 'reached' -> 'visited' on first real human visit
  if (!isBot && linkRow && linkRow.status === 'reached') {
    batch.push(
      env.DB.prepare(`UPDATE ref_links SET status = 'visited', updated_at = ? WHERE code = ? AND status = 'reached'`)
        .bind(now, refCode)
    );
  }

  await env.DB.batch(batch);
  return new Response(null, { status: 204, headers: baseHeaders() });
}

async function handleLogin(request, env) {
  const adminPassword = env.ADMIN_PASSWORD;
  const sessionSecret = env.SESSION_SECRET;
  const ipSalt = env.IP_SALT || 'af-default-salt';
  if (!adminPassword || !sessionSecret) {
    return json({ error: 'Console secrets not configured' }, 503);
  }

  const clientIp = request.headers.get('CF-Connecting-IP') || 'unknown';
  const ipHash = b64urlEncode(await sha256(`${ipSalt}:${clientIp}`));
  const now = Date.now();
  const windowMs = 15 * 60 * 1000;

  const attempt = await env.DB.prepare('SELECT count, reset_at FROM auth_attempts WHERE ip_hash = ?')
    .bind(ipHash)
    .first();
  if (attempt && attempt.reset_at > now && attempt.count >= 10) {
    return json({ error: '尝试次数过多，请 15 分钟后再试' }, 429);
  }

  let body;
  try {
    body = await readBoundedJson(request);
  } catch {
    return json({ error: '请求格式错误' }, 400);
  }
  const password = typeof body.password === 'string' ? body.password : '';
  const ok = await timingSafeStrEqual(password, adminPassword);
  if (!ok) {
    const nextCount = attempt && attempt.reset_at > now ? attempt.count + 1 : 1;
    const nextReset = attempt && attempt.reset_at > now ? attempt.reset_at : now + windowMs;
    await env.DB.prepare(
      `INSERT INTO auth_attempts (ip_hash, count, reset_at) VALUES (?, ?, ?)
       ON CONFLICT(ip_hash) DO UPDATE SET count = excluded.count, reset_at = excluded.reset_at`
    )
      .bind(ipHash, nextCount, nextReset)
      .run();
    return json({ error: '密码错误' }, 401);
  }

  await env.DB.prepare('DELETE FROM auth_attempts WHERE ip_hash = ?').bind(ipHash).run();
  const cookie = await createSessionCookie(sessionSecret);
  return json({ ok: true }, 200, { 'Set-Cookie': cookie });
}

function handleLogout() {
  return json({ ok: true }, 200, {
    'Set-Cookie': `${COOKIE_NAME}=; HttpOnly; Secure; SameSite=Strict; Path=/; Max-Age=0`,
  });
}

async function handleOverview(url, env) {
  const days = clampInt(url.searchParams.get('days') || 30, 1, 3650);
  const includeBots = url.searchParams.get('bots') === '1';
  const since = days >= 3650 ? 0 : Date.now() - days * 86400_000;
  const botWhere = includeBots ? '' : 'AND is_bot = 0';

  const [kpi, botsRow, linksRow, channels, contentRows, dailyRows, geoRows, deviceRows] =
    await Promise.all([
      env.DB.prepare(
        `SELECT
          COUNT(*) AS unique_visitors,
          SUM(CASE WHEN visit_count >= 2 THEN 1 ELSE 0 END) AS returning_visitors,
          SUM(CASE WHEN has_viewed_work = 1 THEN 1 ELSE 0 END) AS viewed_work_visitors,
          SUM(CASE WHEN has_demo_action = 1 OR max_scroll >= 50 OR total_active_sec >= 45 THEN 1 ELSE 0 END) AS deep_visitors,
          SUM(CASE WHEN has_resume_download = 1 OR has_contact_intent = 1 THEN 1 ELSE 0 END) AS high_intent_visitors,
          SUM(CASE WHEN has_resume_download = 1 THEN 1 ELSE 0 END) AS resume_visitors,
          SUM(CASE WHEN has_contact_intent = 1 THEN 1 ELSE 0 END) AS contact_visitors,
          COALESCE(ROUND(AVG(CASE WHEN total_active_sec > 0 THEN total_active_sec END)), 0) AS avg_active_sec
        FROM visitors
        WHERE last_seen >= ? ${botWhere}`
      )
        .bind(since)
        .first(),
      env.DB.prepare('SELECT COUNT(*) AS bot_count FROM visitors WHERE last_seen >= ? AND is_bot = 1')
        .bind(since)
        .first(),
      env.DB.prepare(
        `SELECT
          COUNT(*) AS total_links,
          SUM(CASE WHEN status IN ('visited','replied','won') THEN 1 ELSE 0 END) AS opened_links,
          SUM(CASE WHEN status IN ('replied','won') THEN 1 ELSE 0 END) AS replied_links,
          SUM(CASE WHEN status = 'won' THEN 1 ELSE 0 END) AS won_links
        FROM ref_links`
      ).first(),
      env.DB.prepare(
        `SELECT
          first_source AS source,
          COUNT(*) AS visitors,
          SUM(CASE WHEN visit_count >= 2 THEN 1 ELSE 0 END) AS returning_cnt,
          SUM(CASE WHEN has_viewed_work = 1 THEN 1 ELSE 0 END) AS viewed_work,
          SUM(CASE WHEN has_demo_action = 1 OR max_scroll >= 50 OR total_active_sec >= 45 THEN 1 ELSE 0 END) AS deep,
          SUM(CASE WHEN has_resume_download = 1 OR has_contact_intent = 1 THEN 1 ELSE 0 END) AS high_intent,
          COALESCE(ROUND(AVG(total_active_sec)), 0) AS avg_sec
        FROM visitors
        WHERE last_seen >= ? ${botWhere}
        GROUP BY first_source
        ORDER BY visitors DESC
        LIMIT 12`
      )
        .bind(since)
        .all(),
      env.DB.prepare(
        `SELECT
          e.target AS target,
          COUNT(DISTINCT e.vid) AS visitors,
          COUNT(*) AS hits,
          SUM(CASE WHEN e.kind = 'engagement' THEN e.value ELSE 0 END) AS active_sec,
          COUNT(DISTINCT CASE WHEN v.has_resume_download = 1 OR v.has_contact_intent = 1 THEN e.vid END) AS high_intent_visitors
        FROM events e
        JOIN visitors v ON v.vid = e.vid
        WHERE e.ts >= ?
          ${includeBots ? '' : 'AND v.is_bot = 0'}
          AND e.target != ''
          AND e.target NOT IN ('home', 'email_copy', 'email_mailto', 'cv_zh', 'cv_en', 'scroll')
        GROUP BY e.target
        ORDER BY visitors DESC, active_sec DESC
        LIMIT 14`
      )
        .bind(since)
        .all(),
      env.DB.prepare(
        `SELECT
          strftime('%Y-%m-%d', ts / 1000, 'unixepoch', '+8 hours') AS day,
          COUNT(DISTINCT e.vid) AS visitors,
          COUNT(DISTINCT CASE WHEN e.kind IN ('resume_download','contact_intent') THEN e.vid END) AS high_intent
        FROM events e
        JOIN visitors v ON v.vid = e.vid
        WHERE e.ts >= ? ${includeBots ? '' : 'AND v.is_bot = 0'}
        GROUP BY day
        ORDER BY day ASC
        LIMIT 90`
      )
        .bind(since)
        .all(),
      env.DB.prepare(
        `SELECT
          CASE WHEN city != '' THEN city || ' · ' || country WHEN country != '' THEN country ELSE '未知地区' END AS place,
          COUNT(*) AS visitors
        FROM visitors
        WHERE last_seen >= ? ${botWhere}
        GROUP BY place
        ORDER BY visitors DESC
        LIMIT 10`
      )
        .bind(since)
        .all(),
      env.DB.prepare(
        `SELECT device, COUNT(*) AS visitors
        FROM visitors
        WHERE last_seen >= ? ${botWhere}
        GROUP BY device
        ORDER BY visitors DESC`
      )
        .bind(since)
        .all(),
    ]);

  const counts = await env.DB.prepare(
    `SELECT
      SUM(CASE WHEN e.kind = 'resume_download' THEN 1 ELSE 0 END) AS resume_downloads,
      SUM(CASE WHEN e.kind = 'contact_intent' THEN 1 ELSE 0 END) AS contact_intents
    FROM events e
    JOIN visitors v ON v.vid = e.vid
    WHERE e.ts >= ? ${includeBots ? '' : 'AND v.is_bot = 0'}`
  )
    .bind(since)
    .first();

  return json({
    days,
    includeBots,
    kpi: {
      unique_visitors: kpi?.unique_visitors || 0,
      returning_visitors: kpi?.returning_visitors || 0,
      viewed_work_visitors: kpi?.viewed_work_visitors || 0,
      deep_visitors: kpi?.deep_visitors || 0,
      high_intent_visitors: kpi?.high_intent_visitors || 0,
      resume_visitors: kpi?.resume_visitors || 0,
      contact_visitors: kpi?.contact_visitors || 0,
      resume_downloads: counts?.resume_downloads || 0,
      contact_intents: counts?.contact_intents || 0,
      avg_active_sec: kpi?.avg_active_sec || 0,
      bot_visits_filtered: botsRow?.bot_count || 0,
    },
    linksSummary: linksRow || { total_links: 0, opened_links: 0, replied_links: 0, won_links: 0 },
    channels: channels.results || [],
    interests: (contentRows.results || []).map((r) => ({
      ...r,
      title: CONTENT_NAMES[r.target] || r.target,
    })),
    daily: dailyRows.results || [],
    geo: geoRows.results || [],
    devices: deviceRows.results || [],
  });
}

async function handleVisitors(url, env) {
  const days = clampInt(url.searchParams.get('days') || 30, 1, 3650);
  const includeBots = url.searchParams.get('bots') === '1';
  const ref = cleanCode(url.searchParams.get('ref') || '');
  const onlyIntent = url.searchParams.get('intent') === '1';
  const onlyReturning = url.searchParams.get('returning') === '1';
  const q = cleanStr(url.searchParams.get('q') || '', 64).toLowerCase();
  const since = days >= 3650 ? 0 : Date.now() - days * 86400_000;

  const clauses = ['v.last_seen >= ?'];
  const params = [since];
  if (!includeBots) clauses.push('v.is_bot = 0');
  if (ref) {
    clauses.push('(v.first_ref = ? OR v.last_ref = ?)');
    params.push(ref, ref);
  }
  if (onlyIntent) clauses.push('(v.has_resume_download = 1 OR v.has_contact_intent = 1)');
  if (onlyReturning) clauses.push('v.visit_count >= 2');
  if (q) {
    clauses.push(
      '(LOWER(v.vid) LIKE ? OR LOWER(v.last_ref) LIKE ? OR LOWER(v.first_source) LIKE ? OR LOWER(v.city) LIKE ? OR LOWER(v.note) LIKE ? OR LOWER(COALESCE(rl.label, "")) LIKE ?)'
    );
    const like = `%${q}%`;
    params.push(like, like, like, like, like, like);
  }

  const sql = `
    SELECT
      v.*,
      rl.label AS ref_label,
      rl.channel AS ref_channel,
      rl.status AS ref_status,
      (SELECT COUNT(DISTINCT v2.vid) FROM visitors v2 WHERE v2.is_bot = 0 AND v2.last_ref != '' AND v2.last_ref = v.last_ref) AS ref_shared_visitors,
      (SELECT COUNT(*) FROM events e WHERE e.vid = v.vid) AS event_count
    FROM visitors v
    LEFT JOIN ref_links rl ON rl.code = CASE WHEN v.last_ref != '' THEN v.last_ref ELSE v.first_ref END
    WHERE ${clauses.join(' AND ')}
    ORDER BY v.last_seen DESC
    LIMIT 120
  `;
  const rows = await env.DB.prepare(sql).bind(...params).all();
  return json({ visitors: rows.results || [] });
}

async function handleVisitorDetail(vid, env) {
  const cleanVid = cleanStr(vid, 64).replace(/[^a-zA-Z0-9_-]/g, '');
  if (!cleanVid) return json({ error: 'Invalid visitor id' }, 400);

  const visitor = await env.DB.prepare(
    `SELECT v.*, rl.label AS ref_label, rl.channel AS ref_channel, rl.status AS ref_status, rl.note AS ref_note
     FROM visitors v
     LEFT JOIN ref_links rl ON rl.code = CASE WHEN v.last_ref != '' THEN v.last_ref ELSE v.first_ref END
     WHERE v.vid = ?`
  )
    .bind(cleanVid)
    .first();
  if (!visitor) return json({ error: 'Not found' }, 404);

  const [sessions, events] = await Promise.all([
    env.DB.prepare('SELECT * FROM sessions WHERE vid = ? ORDER BY started_at DESC LIMIT 30')
      .bind(cleanVid)
      .all(),
    env.DB.prepare('SELECT * FROM events WHERE vid = ? ORDER BY ts ASC LIMIT 300')
      .bind(cleanVid)
      .all(),
  ]);

  return json({
    visitor,
    sessions: sessions.results || [],
    events: events.results || [],
  });
}

async function handleVisitorPatch(vid, request, env) {
  const cleanVid = cleanStr(vid, 64).replace(/[^a-zA-Z0-9_-]/g, '');
  if (!cleanVid) return json({ error: 'Invalid visitor id' }, 400);
  const body = await readBoundedJson(request);
  const note = cleanStr(body.note || '', 400);
  await env.DB.prepare('UPDATE visitors SET note = ? WHERE vid = ?').bind(note, cleanVid).run();
  return json({ ok: true, note });
}

async function handleLinksList(env) {
  const rows = await env.DB.prepare(
    `SELECT
      rl.*,
      COUNT(DISTINCT CASE WHEN v.is_bot = 0 THEN v.vid END) AS unique_visitors,
      COALESCE(SUM(CASE WHEN v.is_bot = 0 THEN v.visit_count ELSE 0 END), 0) AS total_visits,
      COUNT(DISTINCT CASE WHEN v.is_bot = 0 AND (v.has_resume_download = 1 OR v.has_contact_intent = 1) THEN v.vid END) AS high_intent_visitors,
      COUNT(DISTINCT CASE WHEN v.is_bot = 0 AND v.has_resume_download = 1 THEN v.vid END) AS resume_visitors,
      COUNT(DISTINCT CASE WHEN v.is_bot = 0 AND v.has_contact_intent = 1 THEN v.vid END) AS contact_visitors,
      MAX(CASE WHEN v.is_bot = 0 THEN v.last_seen END) AS last_seen
    FROM ref_links rl
    LEFT JOIN visitors v ON (v.first_ref = rl.code OR v.last_ref = rl.code)
    GROUP BY rl.code
    ORDER BY COALESCE(MAX(CASE WHEN v.is_bot = 0 THEN v.last_seen END), rl.updated_at) DESC`
  ).all();
  return json({ links: rows.results || [] });
}

async function handleLinksCreate(request, env) {
  const body = await readBoundedJson(request);
  let code = cleanCode(body.code || '');
  if (!code) code = randomCode(5);
  const label = cleanStr(body.label || '', 120);
  if (!label) return json({ error: '请填写触达对象或渠道备注' }, 400);
  const channel = cleanStr(body.channel || '直投', 40) || '直投';
  let targetPath = cleanStr(body.target_path || '/', 140) || '/';
  if (!targetPath.startsWith('/')) targetPath = '/' + targetPath;
  const note = cleanStr(body.note || '', 300);
  const status = ALLOWED_STATUS.has(body.status) ? body.status : 'reached';
  const now = Date.now();

  try {
    await env.DB.prepare(
      `INSERT INTO ref_links (code, label, channel, target_path, status, note, created_at, updated_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`
    )
      .bind(code, label, channel, targetPath, status, note, now, now)
      .run();
  } catch (err) {
    if (String(err).includes('UNIQUE')) {
      return json({ error: `编号 ${code} 已存在，请换一个或留空自动生成` }, 409);
    }
    throw err;
  }

  return json({ ok: true, code, url: `https://yifei.degotchi.com${targetPath}?ref=${code}` }, 201);
}

async function handleLinksPatch(code, request, env) {
  const c = cleanCode(code);
  if (!c) return json({ error: 'Invalid code' }, 400);
  const body = await readBoundedJson(request);
  const existing = await env.DB.prepare('SELECT * FROM ref_links WHERE code = ?').bind(c).first();
  if (!existing) return json({ error: 'Not found' }, 404);

  const label = body.label !== undefined ? cleanStr(body.label, 120) || existing.label : existing.label;
  const channel = body.channel !== undefined ? cleanStr(body.channel, 40) || existing.channel : existing.channel;
  const note = body.note !== undefined ? cleanStr(body.note, 300) : existing.note;
  const status = body.status && ALLOWED_STATUS.has(body.status) ? body.status : existing.status;
  let targetPath = body.target_path !== undefined ? cleanStr(body.target_path, 140) || '/' : existing.target_path;
  if (!targetPath.startsWith('/')) targetPath = '/' + targetPath;

  await env.DB.prepare(
    `UPDATE ref_links SET label = ?, channel = ?, target_path = ?, status = ?, note = ?, updated_at = ? WHERE code = ?`
  )
    .bind(label, channel, targetPath, status, note, Date.now(), c)
    .run();
  return json({ ok: true });
}

async function handleLinksDelete(code, env) {
  const c = cleanCode(code);
  if (!c) return json({ error: 'Invalid code' }, 400);
  await env.DB.prepare('DELETE FROM ref_links WHERE code = ?').bind(c).run();
  return json({ ok: true });
}

function csvCell(v) {
  const s = String(v ?? '').replace(/"/g, '""');
  return `"${s}"`;
}

async function handleExport(url, env) {
  const type = url.searchParams.get('type') === 'links' ? 'links' : 'visitors';
  let lines = [];
  if (type === 'links') {
    const res = await handleLinksList(env);
    const { links } = await res.json();
    lines.push(['编号', '触达对象', '渠道', '状态', '目标路径', '访问次数', '独立访客', '高意向人数', '最近访问', '备注'].map(csvCell).join(','));
    for (const l of links) {
      lines.push(
        [
          l.code,
          l.label,
          l.channel,
          l.status,
          `https://yifei.degotchi.com${l.target_path}?ref=${l.code}`,
          l.total_visits,
          l.unique_visitors,
          l.high_intent_visitors,
          l.last_seen ? new Date(l.last_seen).toISOString() : '',
          l.note,
        ]
          .map(csvCell)
          .join(',')
      );
    }
  } else {
    const rows = await env.DB.prepare(
      `SELECT v.*, rl.label AS ref_label FROM visitors v
       LEFT JOIN ref_links rl ON rl.code = CASE WHEN v.last_ref != '' THEN v.last_ref ELSE v.first_ref END
       WHERE v.is_bot = 0 ORDER BY v.last_seen DESC LIMIT 500`
    ).all();
    lines.push(['访客ID', '渠道编号', '触达对象', '来源', '回访次数', '地区', '设备', '有效停留(秒)', '最大滚动(%)', '下载简历', '联系意向', '最近访问', '备注'].map(csvCell).join(','));
    for (const v of rows.results || []) {
      lines.push(
        [
          v.vid.slice(0, 8),
          v.last_ref || v.first_ref,
          v.ref_label || '',
          v.first_source,
          v.visit_count,
          [v.city, v.country].filter(Boolean).join(' '),
          `${v.device}/${v.os}`,
          v.total_active_sec,
          v.max_scroll,
          v.has_resume_download ? '是' : '否',
          v.has_contact_intent ? '是' : '否',
          new Date(v.last_seen).toISOString(),
          v.note,
        ]
          .map(csvCell)
          .join(',')
      );
    }
  }

  return new Response('\uFEFF' + lines.join('\r\n'), {
    status: 200,
    headers: baseHeaders({
      'Content-Type': 'text/csv; charset=utf-8',
      'Content-Disposition': `attachment; filename="yifei-${type}-${new Date().toISOString().slice(0, 10)}.csv"`,
    }),
  });
}

export default {
  async fetch(request, env, ctx) {
    const url = new URL(request.url);
    const { pathname } = url;

    try {
      // Serve private console HTML
      if (pathname === '/console' || pathname === '/console/' || pathname.startsWith('/console/')) {
        return new Response(CONSOLE_HTML, {
          status: 200,
          headers: baseHeaders({
            'Content-Type': 'text/html; charset=utf-8',
            'Content-Security-Policy':
              "default-src 'self'; script-src 'unsafe-inline'; style-src 'unsafe-inline'; img-src 'self' data:; connect-src 'self'; frame-ancestors 'none'; base-uri 'self'",
          }),
        });
      }

      // Public telemetry collector
      if (pathname === '/api/pulse/collect') {
        if (request.method === 'OPTIONS') {
          return new Response(null, { status: 204, headers: baseHeaders() });
        }
        if (request.method !== 'POST') return json({ error: 'Method not allowed' }, 405);
        return await handleCollect(request, env);
      }

      // Auth endpoints
      if (pathname === '/api/pulse/login' && request.method === 'POST') {
        return await handleLogin(request, env);
      }
      if (pathname === '/api/pulse/logout' && request.method === 'POST') {
        return handleLogout();
      }
      if (pathname === '/api/pulse/me' && request.method === 'GET') {
        const authed = await verifySession(request, env);
        return json({ authenticated: authed });
      }

      // Protected admin APIs
      if (pathname.startsWith('/api/pulse/admin/')) {
        const authed = await verifySession(request, env);
        if (!authed) return json({ error: 'Unauthorized' }, 401);

        if (pathname === '/api/pulse/admin/overview' && request.method === 'GET') {
          return await handleOverview(url, env);
        }
        if (pathname === '/api/pulse/admin/visitors' && request.method === 'GET') {
          return await handleVisitors(url, env);
        }
        if (pathname.startsWith('/api/pulse/admin/visitor/')) {
          const vid = decodeURIComponent(pathname.slice('/api/pulse/admin/visitor/'.length));
          if (request.method === 'GET') return await handleVisitorDetail(vid, env);
          if (request.method === 'PATCH') return await handleVisitorPatch(vid, request, env);
        }
        if (pathname === '/api/pulse/admin/links') {
          if (request.method === 'GET') return await handleLinksList(env);
          if (request.method === 'POST') return await handleLinksCreate(request, env);
        }
        if (pathname.startsWith('/api/pulse/admin/links/')) {
          const code = decodeURIComponent(pathname.slice('/api/pulse/admin/links/'.length));
          if (request.method === 'PATCH') return await handleLinksPatch(code, request, env);
          if (request.method === 'DELETE') return await handleLinksDelete(code, env);
        }
        if (pathname === '/api/pulse/admin/export.csv' && request.method === 'GET') {
          return await handleExport(url, env);
        }
      }

      return json({ error: 'Not found' }, 404);
    } catch (err) {
      console.error(
        JSON.stringify({
          message: 'pulse worker error',
          path: pathname,
          error: err instanceof Error ? err.message : String(err),
        })
      );
      return json({ error: 'Internal server error' }, 500);
    }
  },
};
