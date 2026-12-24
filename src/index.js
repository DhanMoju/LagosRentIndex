// Lagos Rent Index API. Routes: POST /api/submit, GET /api/reports, GET /api/admin/pending, POST /api/admin/review.
// Everything else is served from ./public by the assets binding.

const AREAS = ['Ikorodu','Badagry','Epe','Ojo','Alimosho','Mushin','Oshodi','Agege','Ajegunle','Festac','Gbagada','Yaba','Ajah',
  'Lekki Phase II','Ikeja','Lekki Phase I','Victoria Island','Ikoyi','Banana Island','Eko Atlantic','Other'];
const TYPES = ['self', 'mini', 'two', 'three', 'other'];
const KINDS = ['listing', 'agent', 'landlord', 'paying'];
const MIN_N = 3;
const DAY = 86400000;

const headers = (extra) => Object.assign({
  'content-type': 'application/json; charset=utf-8',
  'cache-control': 'no-store',
  'x-content-type-options': 'nosniff'
}, extra || {});
const json = (obj, status, extra) => new Response(JSON.stringify(obj), { status: status || 200, headers: headers(extra) });
const fail = (status, error) => json({ error }, status);

async function sha256(text) {
  const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text));
  return [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, '0')).join('');
}

// Reports that look normal are approved straight away. Anything else waits for you at /admin.html.
// Each entry is [low, high] of the published typical rent; the accepted band is 0.4x low to 2.5x high.
const TYPICAL = {
  'Ikorodu|self': [400000, 400000], 'Ikorodu|mini': [700000, 700000], 'Ikorodu|two': [815000, 1200000],
  'Badagry|two': [575000, 575000], 'Epe|two': [605000, 605000], 'Ojo|two': [967000, 967000], 'Alimosho|two': [1000000, 1000000],
  'Mushin|two': [1100000, 1100000], 'Oshodi|two': [1100000, 1100000], 'Agege|two': [1200000, 1200000], 'Ajegunle|two': [1400000, 1400000],
  'Festac|two': [1500000, 1500000], 'Gbagada|two': [2600000, 2600000], 'Yaba|two': [3000000, 3000000], 'Ajah|two': [3200000, 3200000],
  'Lekki Phase II|two': [5100000, 5100000], 'Ikeja|two': [5200000, 5200000], 'Lekki Phase I|two': [8500000, 8500000],
  'Victoria Island|two': [12500000, 12500000], 'Ikoyi|two': [15000000, 15000000], 'Banana Island|two': [15500000, 15500000], 'Eko Atlantic|two': [26600000, 26600000]
};
function looksNormal(area, type, rent, place, env) {
  if (String(env.AUTO_APPROVE) !== 'true') return false;
  if (place) return false;                       // free text always gets a human look
  const t = TYPICAL[area + '|' + type];
  if (!t) return false;                          // no published estimate to compare with
  return rent >= t[0] * 0.4 && rent <= t[1] * 2.5;
}

function median(a) { const b = a.slice().sort((x, y) => x - y), m = b.length >> 1; return b.length % 2 ? b[m] : Math.round((b[m - 1] + b[m]) / 2); }
function safeEqual(a, b) {
  if (typeof a !== 'string' || typeof b !== 'string' || a.length !== b.length) return false;
  let r = 0; for (let i = 0; i < a.length; i++) r |= a.charCodeAt(i) ^ b.charCodeAt(i); return r === 0;
}
function isoToday() { return new Date().toISOString().slice(0, 10); }

async function submit(req, env) {
  const url = new URL(req.url);
  const origin = req.headers.get('origin');
  if (origin && new URL(origin).host !== url.host) return fail(403, 'Not allowed from this site.');
  if (!(req.headers.get('content-type') || '').includes('application/json')) return fail(415, 'Send JSON.');
  const raw = await req.text();
  if (raw.length > 4096) return fail(413, 'That is too large.');
  let b; try { b = JSON.parse(raw); } catch (e) { return fail(400, 'That did not look right.'); }
  if (!b || typeof b !== 'object') return fail(400, 'That did not look right.');

  if (b.website) return json({ ok: true });                       // honeypot: pretend it worked

  const area = String(b.area || ''), type = String(b.type || ''), kind = String(b.kind || '');
  const rent = Math.round(Number(b.rent)), seenOn = String(b.seenOn || '');
  const place = String(b.place || '').replace(/[\u0000-\u001f<>]/g, '').trim().slice(0, 60);
  if (!AREAS.includes(area)) return fail(400, 'Choose an area from the list.');
  if (!TYPES.includes(type)) return fail(400, 'Choose a flat type.');
  if (!KINDS.includes(kind)) return fail(400, 'Choose where the price comes from.');
  if (!(rent >= 50000 && rent <= 100000000)) return fail(400, 'Enter the yearly rent in naira, from 50,000 up.');
  if (!/^\d{4}-\d{2}-\d{2}$/.test(seenOn) || isNaN(Date.parse(seenOn))) return fail(400, 'Add the date you saw this price.');
  if (seenOn > isoToday()) return fail(400, 'The date cannot be in the future.');
  if (Date.parse(isoToday()) - Date.parse(seenOn) > 400 * DAY) return fail(400, 'That date is too old. Use a price from the last 13 months.');
  if (/\d{7,}/.test(place.replace(/[\s,.-]/g, '')) || /@/.test(place)) return fail(400, 'Leave phone numbers and emails out of the street field.');

  // Turnstile
  const token = String(b.token || '');
  if (!token) return fail(400, 'Complete the check first.');
  const ip = req.headers.get('cf-connecting-ip') || '';
  const form = new FormData();
  form.append('secret', env.TURNSTILE_SECRET); form.append('response', token); if (ip) form.append('remoteip', ip);
  let ok = false, codes = '';
  try {
    const r = await fetch('https://challenges.cloudflare.com/turnstile/v0/siteverify', { method: 'POST', body: form });
    const j = await r.json();
    ok = !!j.success; codes = (j['error-codes'] || []).join(', ');
  } catch (e) { return fail(503, 'Could not run the check. Try again in a moment.'); }
  if (!ok) return fail(400, 'The check did not pass' + (codes ? ' (' + codes + ')' : '') + '. Try again.');

  const now = Date.now();
  const ipHash = await sha256((env.IP_SALT || '') + '|' + ip);
  // clear old ip hashes (30 days), then rate limit: 5 per 24h per visitor
  await env.DB.prepare('UPDATE submissions SET ip_hash = NULL WHERE ip_hash IS NOT NULL AND created_at < ?').bind(now - 30 * DAY).run();
  const c = await env.DB.prepare('SELECT COUNT(*) AS n FROM submissions WHERE ip_hash = ? AND created_at > ?').bind(ipHash, now - DAY).first();
  if (c && c.n >= 5) return fail(429, 'That is the daily limit. Come back tomorrow.');
  const dup = await env.DB.prepare('SELECT 1 FROM submissions WHERE ip_hash = ? AND area = ? AND type = ? AND rent = ? AND created_at > ?').bind(ipHash, area, type, rent, now - DAY).first();
  if (dup) return json({ ok: true });

  await env.DB.prepare('INSERT INTO submissions (area, place, type, kind, rent, seen_on, status, ip_hash, created_at) VALUES (?,?,?,?,?,?,?,?,?)')
    .bind(area, place, type, kind, rent, seenOn, looksNormal(area, type, rent, place, env) ? 'approved' : 'pending', ipHash, now).run();
  return json({ ok: true });
}

async function reports(env) {
  const { results } = await env.DB.prepare("SELECT id, area, place, type, kind, rent, seen_on FROM submissions WHERE status = 'approved' ORDER BY created_at DESC LIMIT 2000").all();
  const groups = {}, kinds = {}, areas = {};
  let newest = '';
  const cutoff = new Date(Date.now() - 180 * 864e5).toISOString().slice(0, 10);
  for (const r of results) {
    if (r.seen_on < cutoff) continue;
    const k = r.area + '|' + r.type; (groups[k] = groups[k] || []).push(r);
    kinds[r.kind] = (kinds[r.kind] || 0) + 1; areas[r.area] = 1;
    if (r.seen_on > newest) newest = r.seen_on;
  }
  const out = Object.keys(groups).map((k) => {
    const g = groups[k], rents = g.map((x) => x.rent), n = g.length, enough = n >= MIN_N;
    return {
      area: g[0].area, type: g[0].type, n,
      median: enough ? median(rents) : null, min: enough ? Math.min(...rents) : null, max: enough ? Math.max(...rents) : null,
      latest: g.reduce((m, x) => (x.seen_on > m ? x.seen_on : m), '')
    };
  }).sort((a, b) => b.n - a.n);
  return json({
    totals: { reports: Object.values(groups).reduce((a, g) => a + g.length, 0), areas: Object.keys(areas).length, withMedian: out.filter((g) => g.n >= MIN_N).length, newest },
    kinds, groups: out, minN: MIN_N,
    recent: results.slice(0, 20).map((r) => ({ area: r.area, place: r.place, type: r.type, kind: r.kind, rent: r.rent, seenOn: r.seen_on }))
  }, 200, { 'cache-control': 'public, max-age=60' });
}

async function admin(req, env, path) {
  const auth = (req.headers.get('authorization') || '').replace(/^Bearer\s+/i, '');
  if (!env.ADMIN_TOKEN || !safeEqual(auth, env.ADMIN_TOKEN)) return fail(401, 'Not authorised.');
  if (path === '/api/admin/pending' && req.method === 'GET') {
    const { results } = await env.DB.prepare("SELECT id, area, place, type, kind, rent, seen_on, created_at FROM submissions WHERE status = 'pending' ORDER BY created_at ASC LIMIT 200").all();
    return json({ pending: results });
  }
  if (path === '/api/admin/review' && req.method === 'POST') {
    let b; try { b = await req.json(); } catch (e) { return fail(400, 'Bad request.'); }
    const id = Number(b && b.id), action = b && b.action;
    if (!Number.isInteger(id) || !['approve', 'reject'].includes(action)) return fail(400, 'Bad request.');
    await env.DB.prepare('UPDATE submissions SET status = ? WHERE id = ?').bind(action === 'approve' ? 'approved' : 'rejected', id).run();
    return json({ ok: true });
  }
  return fail(404, 'Not found.');
}

export default {
  async fetch(req, env) {
    const path = new URL(req.url).pathname;
    try {
      if (path === '/api/submit' && req.method === 'POST') return await submit(req, env);
      if (path === '/api/reports' && req.method === 'GET') return await reports(env);
      if (path.startsWith('/api/admin/')) return await admin(req, env, path);
      if (path.startsWith('/api/')) return fail(404, 'Not found.');
    } catch (e) { return fail(500, 'Something went wrong on our side.'); }
    return env.ASSETS.fetch(req);
  }
};
