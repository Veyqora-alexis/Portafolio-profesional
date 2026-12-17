(function () {
  var CFG = { loginHash: '#/login', enter: function () {
    sessionStorage.setItem('dlr-demo-me', '1')
    localStorage.setItem('dlr-auth', JSON.stringify({ state: { user: { userId: 1, name: 'Administrador', email: 'admin@delosreyes.com', role: 'ADMIN', avatarUrl: null, permissions: ['VIEW_AUDIT','VIEW_REPORTS','ADJUST_INVENTORY','DELETE_PRODUCTS','CANCEL_SALES','MANAGE_CATEGORIES','EDIT_SALES'] }, expiresIn: 3600, isAuthenticated: true }, version: 0 }))
    location.hash = '#/dashboard'; location.reload() } }
  var b = document.createElement('div')
  b.setAttribute('style', 'position:fixed;right:12px;bottom:12px;z-index:99999;display:flex;gap:8px;align-items:center;flex-wrap:wrap;max-width:calc(100vw - 24px);padding:8px 12px;border-radius:12px;background:rgba(17,17,17,.94);color:#ffd2b5;font:600 12px/1.4 system-ui,sans-serif;box-shadow:0 8px 30px rgba(0,0,0,.35);border:1px solid #ff6a2b')
  b.innerHTML = '<span><b style="color:#fff">Demo simulada</b> · datos ficticios, sin servidor real.</span>' +
    '<button data-k="enter" style="background:#ff6a2b;border:0;color:#fff;border-radius:99px;padding:5px 12px;font:inherit;cursor:pointer">Entrar a la demo →</button>' +
    '<button data-k="reset" style="background:none;border:1px solid #ffb38a;color:#ffd2b5;border-radius:99px;padding:3px 10px;font:inherit;cursor:pointer">Reiniciar</button>' +
    '<button data-k="x" aria-label="Ocultar" style="background:none;border:0;color:#ffd2b5;font:inherit;cursor:pointer">✕</button>'
  b.onclick = function (e) {
    var k = e.target.getAttribute('data-k')
    if (k === 'enter') { CFG.enter(); }
    if (k === 'reset') { localStorage.clear(); sessionStorage.clear(); location.hash = CFG.loginHash; location.reload() }
    if (k === 'x') b.remove()
  }
  function mount() { document.body.appendChild(b) }
  document.readyState === 'loading' ? document.addEventListener('DOMContentLoaded', mount) : mount()
})()
