# Iskra — static website from Vuesax

Portfolio / creative developer. A finished multi-page website exported as plain static files: HTML, CSS and JavaScript.
No framework, no build step, nothing to install. Original: https://vuesax.com/wb/iskra/

## Pages

- `index.html` — Home
- `work/cinder-records/index.html` — Case study

## Use it

- Copy this folder anywhere a web server serves static files: a plain folder, `public/iskra/` in a
  Vite / Vue / React / Next.js project, a WordPress theme or the server root. Then open `.../iskra/index.html`.
- Every path is relative, so it works at a domain root and in any sub-folder. Links between pages point at the
  page file (`about/index.html`), which every static host serves. A few scripts also build folder URLs
  (`work/`): on a host that does not serve a folder's index.html (Next.js `public/`), add a rewrite
  `/<folder>/:path*/` → `/<folder>/:path*/index.html`.
- Serve it over http(s) — e.g. `npx serve .` — not from `file://`: the scripts are ES modules and the browser
  blocks them (and the cross-origin media) on `file://`.
- Pictures, videos and the `<vs-*>` web components load from https://vuesax.com (CORS enabled), so the page needs internet.
  Fonts load from their own CDNs. Keep those URLs as they are.
- Copy the files verbatim: layout, copy, CSS, motion and scripts are final.
