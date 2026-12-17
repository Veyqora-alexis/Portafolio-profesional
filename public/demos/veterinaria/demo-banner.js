(function () {
  var b = document.createElement('div')
  b.setAttribute('style', 'position:fixed;right:12px;bottom:12px;z-index:99999;display:flex;gap:8px;align-items:center;flex-wrap:wrap;max-width:calc(100vw - 24px);padding:8px 12px;border-radius:12px;background:rgba(17,17,17,.92);color:#ffd2b5;font:600 12px/1.4 system-ui,sans-serif;box-shadow:0 8px 30px rgba(0,0,0,.35);border:1px solid #ff6a2b')
  b.innerHTML = '<span><b style="color:#fff">Demo simulada</b> · datos de ejemplo, sin servidor real. Admin: admin@patitasfelices.com / admin · Veterinario: vet@patitasfelices.com / vet · Cliente: cliente1@patitasfelices.com / cliente</span>' +
    '<button style="background:none;border:1px solid #ffb38a;color:#ffd2b5;border-radius:99px;padding:2px 10px;font:inherit;cursor:pointer">Reiniciar datos</button>' +
    '<button aria-label="Ocultar" style="background:none;border:0;color:#ffd2b5;font:inherit;cursor:pointer">✕</button>'
  var bt = b.querySelectorAll('button')
  bt[0].onclick = function () { localStorage.clear(); sessionStorage.clear(); location.hash = '#/'; location.reload() }
  bt[1].onclick = function () { b.remove() }
  document.addEventListener('DOMContentLoaded', function () { document.body.appendChild(b) })
})()
