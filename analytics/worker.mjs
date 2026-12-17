import { dashboard, login } from './dashboard.mjs'

const security = {
  'Cache-Control': 'private, no-store',
  'Content-Security-Policy': "default-src 'none'; style-src 'unsafe-inline'; script-src 'self'; form-action 'self'; frame-ancestors 'none'; base-uri 'none'",
  'Referrer-Policy': 'no-referrer',
  'X-Content-Type-Options': 'nosniff',
  'X-Robots-Tag': 'noindex, nofollow',
}
const html = (body, status = 200) => new Response(body, {
  status, headers: { ...security, 'Content-Type': 'text/html; charset=utf-8' },
})
const empty = status => new Response(null, { status, headers: security })
const cookieName = '__Host-visitor-report'

export function classify(ua, mode) {
  if (/GPTBot|ChatGPT-User|OAI-SearchBot|Claude(?:Bot|-Web|-User|-SearchBot)|anthropic-ai|Perplexity(?:Bot|-User)|Bytespider|Amazonbot|Google-CloudVertexBot|Meta-ExternalAgent/i.test(ua)) return 'agent'
  if (mode === 'automated' || /bot\b|spider|crawler|slurp|headless|lighthouse|preview|puppeteer|playwright|selenium|curl\/|wget\/|python-requests|facebookexternalhit/i.test(ua)) return 'bot'
  return /Chrome\/|Firefox\/|Safari\/|Edg\/|FxiOS\/|CriOS\//i.test(ua) ? 'human' : 'unknown'
}

export async function record(db, page, country, kind, now) {
  const hour = Math.floor(now / 3600) * 3600
  await db.batch([
    db.prepare(`INSERT INTO totals VALUES (?, ?, ?, 1, ?, ?)
      ON CONFLICT(country, page, kind) DO UPDATE SET views=views+1,
      first_seen=min(first_seen, excluded.first_seen), last_seen=max(last_seen, excluded.last_seen)`)
      .bind(country, page, kind, now, now),
    db.prepare(`INSERT INTO hourly VALUES (?, ?, 1)
      ON CONFLICT(hour, kind) DO UPDATE SET views=views+1`).bind(hour, kind),
    db.prepare('INSERT INTO recent(seen,country,page,kind) VALUES (?, ?, ?, ?)').bind(now, country, page, kind),
    db.prepare('DELETE FROM recent WHERE id <= (SELECT max(id) FROM recent) - 100'),
  ])
}

export async function report(db, now) {
  const start = (Math.floor(now / 3600) - 23) * 3600
  const [totals, hours, recent] = await db.batch([
    db.prepare('SELECT * FROM totals'),
    db.prepare('SELECT * FROM hourly WHERE hour >= ? ORDER BY hour').bind(start),
    db.prepare('SELECT seen,country,page,kind FROM recent WHERE seen >= ? ORDER BY id DESC LIMIT 20').bind(now - 7 * 86400),
  ])
  return { totals: totals.results, hours: hours.results, recent: recent.results, now }
}

async function valid(key, env) {
  if (!/^[a-f0-9]{64}$/.test(key) || !/^[a-f0-9]{64}$/.test(env.ADMIN_HASH)) return false
  const digest = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(key))
  const expected = Uint8Array.from(env.ADMIN_HASH.match(/../g), h => parseInt(h, 16))
  return crypto.subtle.timingSafeEqual(digest, expected)
}

export default {
  async fetch(request, env) {
    const path = new URL(request.url).pathname
    const view = /^\/view\/(home|publications|experience)\/(automated|browser)$/.exec(path)
    const headers = request.headers
    if (view) {
      if (request.method !== 'POST') return empty(405)
      if (!env.SITE_ORIGIN || headers.get('Origin') !== env.SITE_ORIGIN) return empty(403)
      const accepted = new Response(null, {
        status: 204, headers: { ...security, 'Access-Control-Allow-Origin': env.SITE_ORIGIN },
      })
      if (headers.get('Sec-GPC') === '1' || headers.get('DNT') === '1') return accepted
      const country = request.cf?.country
      await record(env.DB, view[1], /^[A-Z]{2}$/.test(country) ? country : 'XX',
        classify(headers.get('User-Agent') || '', view[2]), Math.floor(Date.now() / 1000))
      return accepted
    }
    if (path === '/login' && request.method === 'POST') {
      if (Number(headers.get('Content-Length') || 0) > 200 ||
          !headers.get('Content-Type')?.startsWith('application/x-www-form-urlencoded')) return empty(400)
      const key = new URLSearchParams(await request.text()).get('key')
      if (!await valid(key, env)) return html(login(true), 401)
      return new Response(null, { status: 303, headers: { ...security, Location: '/',
        'Set-Cookie': cookieName+'='+key+'; Secure; HttpOnly; SameSite=Lax; Path=/; Max-Age=604800' } })
    }
    if (path === '/logout' && request.method === 'POST') {
      return new Response(null, { status: 303, headers: { ...security, Location: '/',
        'Set-Cookie': cookieName+'=; Secure; HttpOnly; SameSite=Lax; Path=/; Max-Age=0' } })
    }
    if (path !== '/' || request.method !== 'GET') return empty(404)
    const key = headers.get('Cookie')?.split(/; */).find(s => s.startsWith(cookieName+'='))?.slice(cookieName.length+1)
    if (!await valid(key, env)) return html(login(), 401)
    return html(dashboard(await report(env.DB, Math.floor(Date.now() / 1000))))
  },
  async scheduled(_event, env) {
    await env.DB.prepare('DELETE FROM recent WHERE seen < ?').bind(Math.floor(Date.now()/1000) - 7 * 86400).run()
  },
}
