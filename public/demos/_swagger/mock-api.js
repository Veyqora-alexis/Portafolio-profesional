// Backend simulado para las demos de APIs del portafolio.
// Intercepta fetch hacia http://localhost:8080 y responde como lo haría la API real (con JWT incluido).
;(function () {
  const b64 = (o) => btoa(unescape(encodeURIComponent(JSON.stringify(o)))).replace(/=+$/, '').replace(/\+/g, '-').replace(/\//g, '_')
  const unb64 = (s) => JSON.parse(decodeURIComponent(escape(atob(s.replace(/-/g, '+').replace(/_/g, '/')))))
  window.MockAPI = function (cfg) {
    const KEY = 'demo-api:' + cfg.key
    let db
    try { db = JSON.parse(localStorage.getItem(KEY)) } catch (e) { db = null }
    if (!db) db = cfg.seed()
    const save = () => localStorage.setItem(KEY, JSON.stringify(db))
    const routes = cfg.routes.map(([m, p, h, opt]) => ({ m: m.toUpperCase(), re: new RegExp('^' + p.replace(/\{(\w+)\}/g, '(?<$1>[^/]+)') + '$'), h, opt: opt || {} }))
    const token = (claims) => b64({ alg: 'HS256', typ: 'JWT' }) + '.' + b64({ ...claims, iat: Math.floor(Date.now() / 1000), exp: Math.floor(Date.now() / 1000) + 86400 }) + '.' + b64({ demo: true }).slice(0, 43)
    const realFetch = window.fetch.bind(window)
    window.fetch = async function (input, init) {
      init = init || {}
      const url = typeof input === 'string' ? input : input.url
      if (!/^https?:\/\/localhost:8080/.test(url)) return realFetch(input, init)
      const u = new URL(url)
      const method = (init.method || (typeof input !== 'string' && input.method) || 'GET').toUpperCase()
      const headers = new Headers(init.headers || {})
      let body = init.body
      if (typeof body === 'string') { try { body = JSON.parse(body) } catch (e) {} }
      if (body instanceof URLSearchParams) body = Object.fromEntries(body)
      const auth = headers.get('Authorization') || ''
      let user = null
      if (/^Bearer\s+/i.test(auth)) { try { user = unb64(auth.replace(/^Bearer\s+/i, '').split('.')[1]) } catch (e) { user = null } }
      if (/^Basic\s+/i.test(auth) && cfg.basicUsers) { try { const [n, pw] = atob(auth.replace(/^Basic\s+/i, '')).split(':'); const bu = cfg.basicUsers[n]; if (bu && bu.password === pw) user = { sub: n, roles: bu.roles } } catch (e) { user = null } }
      const query = Object.fromEntries(u.searchParams)
      await new Promise((r) => setTimeout(r, 120 + Math.random() * 200))
      let status = 404, out = { timestamp: new Date().toISOString(), status: 404, error: 'Not Found', path: u.pathname }
      const r = routes.find((x) => x.m === method && x.re.test(u.pathname))
      try {
        if (r) {
          const params = u.pathname.match(r.re).groups || {}
          if (r.opt.auth !== false && cfg.secured(u.pathname, method) && !user) {
            status = 401; out = cfg.unauthorizedBody ? cfg.unauthorizedBody() : { timestamp: new Date().toISOString(), status: 401, error: 'Unauthorized', message: cfg.unauthorizedMessage || 'Token JWT ausente o inválido. Inicia sesión y pulsa Authorize.', path: u.pathname }
          } else if ((r.opt.role && !(user.roles || []).includes(r.opt.role)) || (r.opt.roles && !r.opt.roles.some((x) => (user.roles || []).includes(x)))) {
            status = 403; out = { timestamp: new Date().toISOString(), status: 403, error: 'Forbidden', message: 'Acceso denegado: tu rol no tiene permiso (' + (r.opt.role || r.opt.roles.join(', ')) + ')', path: u.pathname }
          } else {
            ;[status, out] = r.h({ params, query, body, user, db, token, now: () => new Date().toISOString(), today: () => new Date().toISOString().slice(0, 10) })
            save()
          }
        }
      } catch (e) {
        status = e.status || 400
        out = e.body || { timestamp: new Date().toISOString(), status, error: status === 404 ? 'Not Found' : status === 409 ? 'Conflict' : 'Bad Request', message: e.message, path: u.pathname }
      }
      const txt = out === undefined || out === null ? '' : typeof out === 'string' ? out : JSON.stringify(out)
      return new Response(status === 204 ? null : txt, { status, headers: { 'Content-Type': typeof out === 'string' ? 'text/plain;charset=UTF-8' : 'application/json', 'X-Demo': 'simulado' } })
    }
    window.MockAPI.reset = () => { localStorage.removeItem(KEY); location.reload() }
  }
  window.mockErr = (status, message) => { const e = new Error(message); e.status = status; return e }
})()
