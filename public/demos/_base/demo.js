// Utilidades de las demos simuladas: aviso fijo, datos guardados en el navegador, tabla, aviso y modal.
;(function () {
  const bar = document.createElement('div')
  bar.className = 'sim'
  bar.innerHTML = '<span><b>Demo simulada</b> · datos de ejemplo, sin servidor real. Muestra cómo funciona el proyecto.</span><button type="button">Reiniciar datos</button>'
  bar.querySelector('button').onclick = () => {
    Object.keys(localStorage).filter((k) => k.startsWith('demo:')).forEach((k) => localStorage.removeItem(k))
    location.reload()
  }
  document.body.prepend(bar)
})()
const $ = (s, r = document) => r.querySelector(s)
const $$ = (s, r = document) => [...r.querySelectorAll(s)]
const esc = (v) => String(v ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c])
const money = (n, c = 'S/') => `${c} ${Number(n).toLocaleString('es-PE', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`
function store(key, initial) {
  const k = 'demo:' + key
  let v
  try { v = JSON.parse(localStorage.getItem(k)) } catch { v = null }
  if (v == null) v = typeof initial === 'function' ? initial() : initial
  return { get: () => v, set: (nv) => { v = nv; localStorage.setItem(k, JSON.stringify(v)) } }
}
let toastT
function toast(msg) {
  let t = $('.toast')
  if (!t) { t = document.createElement('div'); t.className = 'toast'; document.body.append(t) }
  t.textContent = msg
  t.classList.add('on')
  clearTimeout(toastT)
  toastT = setTimeout(() => t.classList.remove('on'), 2200)
}
function modal(html, onReady) {
  const m = document.createElement('div')
  m.className = 'modal'
  m.innerHTML = `<div>${html}</div>`
  m.addEventListener('click', (e) => { if (e.target === m || e.target.closest('[data-close]')) m.remove() })
  document.body.append(m)
  onReady?.(m)
  return m
}
function table(cols, rows) {
  return `<table><thead><tr>${cols.map((c) => `<th>${esc(c)}</th>`).join('')}</tr></thead><tbody>${rows.map((r) => `<tr>${r.map((c) => `<td>${c}</td>`).join('')}</tr>`).join('') || `<tr><td colspan="${cols.length}" class="muted">Sin registros</td></tr>`}</tbody></table>`
}
// Navegación lateral simple: secciones = { id: { label, render } }
function nav(sections, first) {
  const box = $('.nav'), main = $('main')
  const go = (id) => {
    $$('.nav button').forEach((b) => b.classList.toggle('on', b.dataset.id === id))
    main.innerHTML = ''
    sections[id].render(main)
  }
  box.innerHTML = Object.entries(sections).map(([id, s]) => `<button data-id="${id}">${s.label}</button>`).join('')
  box.onclick = (e) => { const b = e.target.closest('button'); if (b) go(b.dataset.id) }
  go(first || Object.keys(sections)[0])
  return go
}
const today = () => new Date().toISOString().slice(0, 10)
// Explorador de API simulado: endpoints = [{ m:'GET', p:'/api/x', body?:obj, run:(body)=>[status, json] }]
function apiExplorer(m, endpoints, title = 'Explorador de API') {
  m.innerHTML = `<h1>${title}</h1><p class="sub">Elige un endpoint y pulsa Enviar. La respuesta sale de datos de ejemplo.</p>
  <div class="grid2"><div>${endpoints.map((e, i) => `<button class="ep" data-i="${i}"><span class="tag ${e.m === 'GET' ? 'blue' : e.m === 'DELETE' ? 'bad' : e.m === 'PUT' || e.m === 'PATCH' ? 'warn' : 'ok'}">${e.m}</span> ${esc(e.p)}</button>`).join('')}</div>
  <div><label>Cuerpo de la petición (JSON)</label><textarea id="bd" rows="6"></textarea><div class="row" style="margin:10px 0"><button class="btn" id="go">Enviar</button><span id="st" class="muted"></span></div><pre id="out">// La respuesta aparecerá aquí</pre></div></div>`
  let cur = 0
  const pick = (i) => { cur = i; $$('.ep', m).forEach((b) => b.classList.toggle('on', +b.dataset.i === i)); const e = endpoints[i]; $('#bd', m).value = e.body ? JSON.stringify(e.body, null, 2) : ''; $('#bd', m).disabled = !e.body }
  m.onclick = (ev) => { const b = ev.target.closest('.ep'); if (b) pick(+b.dataset.i) }
  $('#go', m).onclick = () => {
    let body = null
    try { body = endpoints[cur].body ? JSON.parse($('#bd', m).value) : null } catch { $('#st', m).textContent = '400 · JSON inválido'; return }
    $('#out', m).textContent = '…'
    setTimeout(() => { const [s, j] = endpoints[cur].run(body); $('#st', m).innerHTML = `<span class="tag ${s < 300 ? 'ok' : 'bad'}">${s}</span> ${Math.round(40 + Math.random() * 80)} ms`; $('#out', m).textContent = JSON.stringify(j, null, 2) }, 250)
  }
  pick(0)
}
