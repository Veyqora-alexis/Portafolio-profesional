// Arma la página Swagger UI (igual que /swagger-ui.html de springdoc) con banner de demo.
// autoAuth: función que autoriza a Swagger sin escribir credenciales (botón "Entrar a la demo").
window.startDemo = function (spec, banner, autoAuth) {
  const bar = document.createElement('div')
  bar.className = 'demo-sim'
  bar.innerHTML = '<span><b>Demo simulada</b> · ' + banner + '</span>' + (autoAuth ? '<button type="button" class="go">Entrar a la demo →</button>' : '') + '<button type="button" class="rs">Reiniciar datos</button>'
  bar.querySelector('.rs').onclick = () => window.MockAPI.reset()
  if (autoAuth) bar.querySelector('.go').onclick = async (e) => { await autoAuth(window.ui); e.target.textContent = '✓ Sesión iniciada: ya puedes probar los endpoints'; e.target.disabled = true }
  document.body.prepend(bar)
  window.ui = SwaggerUIBundle({ spec, dom_id: '#swagger-ui', deepLinking: true, tryItOutEnabled: true, displayRequestDuration: true, docExpansion: 'list', defaultModelsExpandDepth: 0 })
}
// Inicia sesión con el endpoint de login simulado y autoriza el token Bearer
window.bearerLogin = (path, body, pick) => async (ui) => {
  const r = await fetch('http://localhost:8080' + path, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) })
  const j = await r.json()
  ui.preauthorizeApiKey('bearerAuth', pick ? pick(j) : j.token)
}
window.basicLogin = (user, pass) => async (ui) => ui.preauthorizeBasic('basicAuth', user, pass)
