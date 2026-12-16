// <vs-copy-confirm-button> — native Web Component. ZERO dependencies.
// <vs-copy-confirm-button value="npm i vuesax" label="Copy" copied-label="Copied">
//
// An ink pill that copies on press and MORPHS into a vivid confirm pill: the
// fill cross-morphs ink -> green, the width springs open to fit the longer
// word, and the label hands over letter by letter with a blur — the prefix
// both words share ("Cop") never moves, only the letters that differ blur out
// and blur in, in place, on a stagger. The glyph does the same (copy -> tick).
// After `duration` ms it morphs back. Fires `copy` with { value, ok }.
// Slot `leading` puts a group of your own in front of the pill.

const HTMLElement = globalThis.HTMLElement ?? class {}; // SSR: no DOM on the server

// A property set before this element was defined lands as an own property that
// hides the class setter; each connect hands it back (WC.md rule 10).
const vsUpgradeProps = (el, keys) => {
  for (const k of keys) {
    if (!Object.prototype.hasOwnProperty.call(el, k)) continue;
    const v = el[k];
    delete el[k];
    el[k] = v;
  }
};

// x = position (0 = resting state, 1 = confirmed), v = velocity in units/s.
// Velocity is public: the blur reads it every frame.
class Spring {
  x = 0;
  v = 0;
  target = 0;
  constructor(k, d) { this.k = k; this.d = d; }
  step(dt) {
    // two substeps: keeps a stiff spring stable even on a 32ms frame
    const h = dt / 2;
    for (let i = 0; i < 2; i++) {
      const a = -this.k * (this.x - this.target) - this.d * this.v;
      this.v += a * h;
      this.x += this.v * h;
    }
  }
  get settled() {
    return Math.abs(this.v) < 0.002 && Math.abs(this.x - this.target) < 0.002;
  }
  snap() { this.x = this.target; this.v = 0; }
}

// `color` — repaints the resting pill with any CSS colour by writing the
// design tokens on the host. The pill reads the opt-in --vs-color handle, so
// the default ink look never moves while `color` is empty.
let vsBrandProbe;
function vsBrandRgb(value) {
  vsBrandProbe ||= document.createElement('canvas').getContext('2d');
  if (!vsBrandProbe) return null;
  vsBrandProbe.fillStyle = '#000';
  vsBrandProbe.fillStyle = value;
  const s = vsBrandProbe.fillStyle;
  if (s.charAt(0) === '#') return [parseInt(s.slice(1, 3), 16), parseInt(s.slice(3, 5), 16), parseInt(s.slice(5, 7), 16)];
  const m = s.match(/[\d.]+/g);
  return m && m.length >= 3 ? [+m[0], +m[1], +m[2]] : null;
}
const VS_BRAND_TOKENS = ['--ui-accent', '--inp-accent', '--btn-primary-bg', '--card-ink', '--ui-ring', '--inp-ring', '--fx-tint', '--ring', '--rip', '--ui-accent-fg', '--badge-solid-fg', '--btn-primary-fg', '--accent-fg', '--btn-primary-rip', '--btn-primary-glow', '--btn-primary-bg-hover', '--vs-color', '--vs-color-rgb', '--vs-color-fg'];
function vsApplyColor(host, value) {
  const rgb = value ? vsBrandRgb(String(value).trim()) : null;
  if (!rgb) { for (const t of VS_BRAND_TOKENS) host.style.removeProperty(t); return; }
  const lin = (c) => { c /= 255; return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4; };
  const lum = 0.2126 * lin(rgb[0]) + 0.7152 * lin(rgb[1]) + 0.0722 * lin(rgb[2]);
  const light = lum > 0.45;
  const fill = `rgb(${rgb[0]} ${rgb[1]} ${rgb[2]})`;
  const hover = rgb.map((c) => Math.round(light ? c * 0.92 : c + (255 - c) * 0.16));
  const set = (t, v) => host.style.setProperty(t, v);
  for (const t of ['--ui-accent', '--inp-accent', '--btn-primary-bg', '--card-ink']) set(t, fill);
  set('--btn-primary-bg-hover', `rgb(${hover[0]} ${hover[1]} ${hover[2]})`);
  for (const t of ['--ui-ring', '--inp-ring', '--fx-tint', '--ring', '--rip']) set(t, rgb.join(' '));
  for (const t of ['--ui-accent-fg', '--badge-solid-fg', '--btn-primary-fg', '--accent-fg']) set(t, light ? '#0b0b0b' : '#ffffff');
  for (const t of ['--btn-primary-rip', '--btn-primary-glow']) set(t, light ? '0 0 0' : '255 255 255');
  set('--vs-color', fill);
  set('--vs-color-rgb', rgb.join(' '));
  set('--vs-color-fg', light ? '#0b0b0b' : '#ffffff');
}

// tiny DOM helper — the structure is built once, never through innerHTML
function el(tag, cls, attrs) {
  const n = document.createElement(tag);
  if (cls) n.className = cls;
  if (attrs) for (const k in attrs) n.setAttribute(k, attrs[k]);
  return n;
}
const _reduced = () => !!globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
const _px = (n, prop) => parseFloat(getComputedStyle(n)[prop]) || 0;
const clamp01 = (v) => (v < 0 ? 0 : v > 1 ? 1 : v);

// ── icons (Iconsax FREE, bold; createElementNS — never DOMParser) ─────────────
const ICONS = {
  copy: [
    'M16 12.9V17.1C16 20.6 14.6 22 11.1 22H6.9C3.4 22 2 20.6 2 17.1V12.9C2 9.4 3.4 8 6.9 8H11.1C14.6 8 16 9.4 16 12.9Z',
    'M17.1 2H12.9C9.81693 2 8.37099 3.09409 8.06975 5.73901C8.00673 6.29235 8.465 6.75 9.02191 6.75H11.1C15.3 6.75 17.25 8.7 17.25 12.9V14.9781C17.25 15.535 17.7077 15.9933 18.261 15.9303C20.9059 15.629 22 14.1831 22 11.1V6.9C22 3.4 20.6 2 17.1 2Z',
  ],
  tick: [
    'M12 2C6.49 2 2 6.49 2 12C2 17.51 6.49 22 12 22C17.51 22 22 17.51 22 12C22 6.49 17.51 2 12 2ZM16.78 9.7L11.11 15.37C10.97 15.51 10.78 15.59 10.58 15.59C10.38 15.59 10.19 15.51 10.05 15.37L7.22 12.54C6.93 12.25 6.93 11.77 7.22 11.48C7.51 11.19 7.99 11.19 8.28 11.48L10.58 13.78L15.72 8.64C16.01 8.35 16.49 8.35 16.78 8.64C17.07 8.93 17.07 9.4 16.78 9.7Z',
  ],
};
function icon(name, cls) {
  const NS = 'http://www.w3.org/2000/svg';
  const s = document.createElementNS(NS, 'svg');
  s.setAttribute('viewBox', '0 0 24 24'); s.setAttribute('fill', 'none'); s.setAttribute('aria-hidden', 'true');
  s.setAttribute('class', cls);
  for (const d of ICONS[name]) {
    const p = document.createElementNS(NS, 'path');
    p.setAttribute('d', d); p.setAttribute('fill', 'currentColor');
    s.appendChild(p);
  }
  return s;
}

const CSS = `
  :host-context([data-theme='light']), :host-context([data-theme-scope='light']){ --cc-ok-auto:#1B5DFF; }
  :host{ position:relative; display:inline-flex; align-items:center; gap:8px; max-width:100%; vertical-align:middle; -webkit-tap-highlight-color:transparent; }
  :host([hidden]){ display:none; }

  .cc{ --h:40px; --fs:15px; --pl:12px; --pr:17px; --gap:7px; --r:999px;
    /* resting pill = the page ink inverted: black on light, white on dark */
    --rest:var(--vs-color, var(--text, #ededed));
    --rest-fg:var(--vs-color-fg, var(--bg, #0a0a0a));
    --ok:var(--cc-ok, var(--cc-ok-auto, #2466FF)); --ok-fg:var(--cc-ok-fg, #ffffff);
    --mix:calc(var(--c, 0) * 100%);
    --fill:color-mix(in oklab, var(--ok) var(--mix), var(--rest));
    --ink:color-mix(in oklab, var(--ok-fg) var(--mix), var(--rest-fg));
    position:relative; isolation:isolate; box-sizing:border-box; flex:none;
    display:inline-flex; align-items:center; justify-content:flex-start;
    height:var(--h); margin:0; padding:0 var(--pr) 0 var(--pl); border:0; border-radius:var(--r);
    background:var(--fill); color:var(--ink); overflow:hidden;
    box-shadow:inset 0 1px 0 rgb(255 255 255 / .14), 0 1px 2px rgb(0 0 0 / .16),
      0 10px 22px -10px color-mix(in oklab, var(--ok) calc(var(--c, 0) * 75%), transparent);
    font-family:inherit; font-size:var(--fs); font-weight:600; line-height:1; letter-spacing:-.012em; white-space:nowrap;
    cursor:pointer; user-select:none; -webkit-user-select:none; outline:none; touch-action:manipulation;
    transition:transform .32s cubic-bezier(.34,1.56,.64,1), opacity .2s; }
  .cc--sm{ --h:32px; --fs:13px; --pl:9px; --pr:13px; --gap:6px; }
  .cc--lg{ --h:48px; --fs:17px; --pl:14px; --pr:20px; --gap:9px; }
  .cc--r-none{ --r:0px; }
  .cc--r-subtle{ --r:calc(var(--h) * .2); }
  .cc--r-rounded{ --r:calc(var(--h) * .32); }
  .cc--t-success{ --ok:var(--cc-ok, #15a34a); }
  .cc--t-warn{ --ok:var(--cc-ok, #f5a524); --ok-fg:var(--cc-ok-fg, #1d1300); }
  .cc--t-danger{ --ok:var(--cc-ok, #e5484d); }
  .cc:active:not(:disabled){ transform:scale(.955); }
  .cc:focus-visible{ outline:2px solid var(--fill); outline-offset:3px; }
  .cc:disabled{ opacity:.45; cursor:not-allowed; }

  .cc__veil{ position:absolute; inset:0; z-index:0; border-radius:inherit; pointer-events:none;
    background:currentColor; opacity:0; transition:opacity .2s; }
  .cc:hover:not(:disabled) .cc__veil{ opacity:.09; }
  .cc__ripples{ position:absolute; inset:0; z-index:0; border-radius:inherit; overflow:hidden; pointer-events:none; }
  .cc__ripple{ position:absolute; border-radius:50%; pointer-events:none; transform:translate(-50%,-50%) scale(0); opacity:0;
    background:radial-gradient(circle, color-mix(in srgb, currentColor 34%, transparent) 0%, color-mix(in srgb, currentColor 12%, transparent) 42%, transparent 72%);
    animation:cc-rip 720ms cubic-bezier(.22,1,.36,1) forwards, cc-rip-fade 720ms ease-out forwards; }
  @keyframes cc-rip{ to{ transform:translate(-50%,-50%) scale(1); } }
  @keyframes cc-rip-fade{ from{ opacity:.9; } to{ opacity:0; } }

  .cc__row{ position:relative; z-index:1; flex:none; display:flex; align-items:center; gap:var(--gap); }
  .cc__icon{ flex:none; display:grid; width:calc(var(--h) * .46); height:calc(var(--h) * .46); }
  .cc__icon svg{ grid-area:1/1; display:block; width:100%; height:100%; will-change:transform, filter, opacity; }
  .cc__text{ display:flex; align-items:center; }
  .cc__text:empty, .cc__row.no-text .cc__text{ display:none; }
  .cc__pre, .cc__tail{ display:flex; }
  .cc__tails{ display:grid; justify-items:start; }
  .cc__tail{ grid-area:1/1; }
  .cc__ch{ display:inline-block; white-space:pre; will-change:transform, filter, opacity; }
  /* before the first render (and with JS off) the confirmed half stays hidden */
  .is-b{ opacity:0; }
  .sr{ position:absolute; width:1px; height:1px; margin:-1px; overflow:hidden; clip:rect(0 0 0 0); white-space:nowrap; border:0; }

  @media (prefers-reduced-motion: reduce){
    .cc, .cc__veil{ transition:none; }
    .cc:active:not(:disabled){ transform:none; }
    .cc__ripple{ display:none; }
  }
`;

class VsCopyConfirmButton extends HTMLElement {
  static observedAttributes = ['value', 'label', 'copied-label', 'duration', 'size', 'radius', 'tone', 'color', 'disabled', 'stiffness', 'damping', 'blur', 'stagger'];

  #btn; #row; #iconA; #iconB; #text; #pre; #tailA; #tailB; #ripples; #live;
  #units = [];                 // { s:Spring, a:Element|null, b:Element|null, icon:boolean }
  #shell = new Spring(150, 15); // width + colour: softer, so it LAGS the glyphs
  #on = false;                 // confirmed?
  #wA = 0; #wB = 0;            // measured shell widths of each state
  #labels = ['', ''];
  #raf = 0; #last = 0; #elapsed = 0; #hold = 0; #pdAt = -1e9;
  #ro = null;

  constructor() {
    super();
    const root = this.attachShadow({ mode: 'open' });
    const style = el('style'); style.textContent = CSS;
    const lead = el('slot'); lead.name = 'leading';
    this.#btn = el('button', 'cc', { type: 'button', part: 'button' });
    this.#ripples = el('span', 'cc__ripples', { 'aria-hidden': 'true' });
    const veil = el('span', 'cc__veil', { 'aria-hidden': 'true' });
    this.#row = el('span', 'cc__row', { 'aria-hidden': 'true', part: 'content' });
    const ic = el('span', 'cc__icon', { part: 'icon' });
    this.#iconA = icon('copy', 'is-a');
    this.#iconB = icon('tick', 'is-b');
    ic.append(this.#iconA, this.#iconB);
    this.#text = el('span', 'cc__text', { part: 'label' });
    this.#pre = el('span', 'cc__pre');
    const tails = el('span', 'cc__tails');
    this.#tailA = el('span', 'cc__tail');
    this.#tailB = el('span', 'cc__tail');
    tails.append(this.#tailA, this.#tailB);
    this.#text.append(this.#pre, tails);
    this.#row.append(ic, this.#text);
    this.#live = el('span', 'sr', { role: 'status', 'aria-live': 'polite' });
    this.#btn.append(veil, this.#ripples, this.#row);
    // outside the button: a button's children are presentational to screen readers
    root.append(style, lead, this.#btn, this.#live);

    this.#btn.addEventListener('pointerdown', this.#onDown);
    this.#btn.addEventListener('click', this.#onClick);
  }

  connectedCallback() {
    vsUpgradeProps(this, []);
    vsApplyColor(this, this.getAttribute('color'));
    this.#sync();
    this.#measure();
    this.#render();
    globalThis.document?.fonts?.ready?.then(() => { if (this.isConnected) { this.#measure(); this.#render(); } });
    if (globalThis.ResizeObserver && !this.#ro) {
      this.#ro = new ResizeObserver(() => { this.#measure(); if (!this.#raf) this.#render(); });
      this.#ro.observe(this.#text);
      this.#ro.observe(this.#row.firstChild);
    }
  }
  disconnectedCallback() {
    this.#stop();
    clearTimeout(this.#hold);
    this.#ro?.disconnect(); this.#ro = null;
    // land in the resting state so a re-connect starts clean
    this.#on = false; this.#setTargets(false, true);
  }
  attributeChangedCallback(name) {
    if (!this.#btn) return;
    if (name === 'color') vsApplyColor(this, this.getAttribute('color'));
    this.#sync();
    if (this.isConnected) { this.#measure(); this.#render(); }
  }

  // ── attributes → DOM, in place ─────────────────────────────────────────────
  #num(n, d, lo, hi) {
    const v = parseFloat(this.getAttribute(n));
    return Number.isFinite(v) ? Math.min(hi, Math.max(lo, v)) : d;
  }
  #sync() {
    const a = (n, d) => this.getAttribute(n) ?? d;
    const tone = a('tone', 'default');
    this.#btn.className = `cc cc--${a('size', 'md')} cc--r-${a('radius', 'pill')}` + (tone !== 'default' ? ` cc--t-${tone}` : '');
    this.#btn.disabled = this.hasAttribute('disabled');
    const la = a('label', 'Copy'), lb = a('copied-label', 'Copied');
    this.#btn.setAttribute('aria-label', this.getAttribute('aria-label') || la);
    if (la !== this.#labels[0] || lb !== this.#labels[1]) this.#buildLabels(la, lb);
    const k = this.#num('stiffness', 260, 40, 1200), d = this.#num('damping', 17, 4, 80);
    // content springs: stiff, a hair different each so the handover ripples
    this.#units.forEach((u, j) => { u.s.k = k * (1 + j * 0.035); u.s.d = d; });
    // the shell trails (fixed lag 0.45): width and colour arrive after the glyphs
    this.#shell.k = k * (1 - 0.45 * 0.62);
    this.#shell.d = d * (1 - 0.45 * 0.3);
  }

  // Split both words into per-letter spans. The prefix they share is built
  // once and never fades; only the differing tails hand over, paired by index.
  #buildLabels(la, lb) {
    this.#labels = [la, lb];
    let p = 0;
    while (p < la.length && p < lb.length && la[p] === lb[p]) p++;
    const chars = (s, cls) => [...s].map((c) => { const n = el('span', `cc__ch ${cls}`); n.textContent = c; return n; });
    this.#pre.replaceChildren(...chars(la.slice(0, p), ''));
    const ta = chars(la.slice(p), 'is-a'), tb = chars(lb.slice(p), 'is-b');
    this.#tailA.replaceChildren(...ta);
    this.#tailB.replaceChildren(...tb);
    this.#row.classList.toggle('no-text', !la && !lb);
    const keep = this.#units[0]?.s;
    const icon0 = keep ?? new Spring(260, 17);
    this.#units = [{ s: icon0, a: this.#iconA, b: this.#iconB, icon: true }];
    const n = Math.max(ta.length, tb.length);
    for (let j = 0; j < n; j++) this.#units.push({ s: new Spring(260, 17), a: ta[j] ?? null, b: tb[j] ?? null, icon: false });
    // labels changed mid-flight: no animation, land where the state is
    for (const u of this.#units) { u.s.target = this.#on ? 1 : 0; u.s.snap(); }
  }

  // Layout-space widths off computed style (fractional; ignore transforms and
  // any ancestor zoom), summed into one shell width per state.
  #measure() {
    const icon = _px(this.#row.firstChild, 'width');
    const has = !!(this.#labels[0] || this.#labels[1]);
    const gap = has ? _px(this.#row, 'columnGap') : 0;
    const pad = _px(this.#btn, 'paddingLeft') + _px(this.#btn, 'paddingRight');
    const pre = _px(this.#pre, 'width');
    const base = pad + icon + gap + pre;
    this.#wA = icon ? base + (this.#labels[0] ? _px(this.#tailA, 'width') : 0) : 0;
    this.#wB = icon ? base + (this.#labels[1] ? _px(this.#tailB, 'width') : 0) : 0;
  }

  // ── interaction ────────────────────────────────────────────────────────────
  // Mouse/pen copy on pointerdown (the recorder never fires click). Touch waits
  // for click: a touch pointerdown carries no user activation for the clipboard.
  // Keyboard and el.click() arrive as click with no pointerdown before them.
  #onDown = (e) => {
    if (this.#btn.disabled || e.button !== 0) return;
    this.#ripple(e);
    if (e.pointerType === 'touch') return;
    this.#pdAt = performance.now();
    this.#press();
  };
  #onClick = () => {
    if (this.#btn.disabled) return;
    if (performance.now() - this.#pdAt < 900) return; // already handled on pointerdown
    this.#press();
  };

  #ripple(e) {
    const r = this.#btn.getBoundingClientRect(), o = this.#btn.offsetWidth;
    const k = r.width && o ? r.width / o : 1;
    const x = (e.clientX - r.left) / k, y = (e.clientY - r.top) / k;
    const w = r.width / k, h = r.height / k;
    const size = Math.hypot(Math.max(x, w - x), Math.max(y, h - y)) * 2;
    const rip = el('span', 'cc__ripple');
    rip.style.cssText = `left:${x}px;top:${y}px;width:${size}px;height:${size}px`;
    rip.addEventListener('animationend', () => rip.remove());
    this.#ripples.appendChild(rip);
    while (this.#ripples.childElementCount > 4) this.#ripples.firstElementChild.remove();
  }

  #value() { return this.getAttribute('value') ?? ''; }

  #press() {
    const value = this.#value();
    // the morph starts NOW; the clipboard answer only decides the event + announcement
    if (!this.#on) this.#go(true);
    else this.#shell.v += 1.6; // pressed again while confirmed: a small re-kick of the shell
    if (this.#on && !this.#raf) this.#start();
    this.#armHold();
    this.#copy(value).then((ok) => {
      const msg = ok ? (this.getAttribute('copied-label') ?? 'Copied') : 'Copy failed';
      this.#live.textContent = '';
      // re-set on the next task so a repeat press is announced again
      setTimeout(() => { this.#live.textContent = msg; }, 30);
      this.dispatchEvent(new CustomEvent('copy', { bubbles: true, composed: true, detail: { value, ok } }));
    });
  }
  #armHold() {
    clearTimeout(this.#hold);
    const ms = this.#num('duration', 1500, 0, 60000);
    if (ms > 0) this.#hold = setTimeout(() => this.#go(false), ms);
  }
  async #copy(value) {
    try { await navigator.clipboard.writeText(value); return true; } catch {
      // insecure origin / denied permission — old-school fallback
      try {
        const ta = Object.assign(document.createElement('textarea'), { value });
        ta.setAttribute('readonly', ''); ta.style.cssText = 'position:fixed;top:-99px;left:0;opacity:0';
        document.body.append(ta); ta.select();
        const ok = document.execCommand('copy'); ta.remove();
        return !!ok;
      } catch { return false; }
    }
  }

  // ── motion ─────────────────────────────────────────────────────────────────
  #go(on) {
    this.#on = on;
    if (_reduced()) { this.#stop(); this.#setTargets(on, true); this.#render(); return; }
    this.#shell.target = on ? 1 : 0;
    this.#elapsed = 0;
    this.#start();
  }
  #setTargets(on, snap) {
    const t = on ? 1 : 0;
    this.#shell.target = t; if (snap) this.#shell.snap();
    for (const u of this.#units) { u.s.target = t; if (snap) u.s.snap(); }
  }
  // icon first then letters left→right; back the other way, a little quicker
  #delayOf(j) {
    const st = this.#num('stagger', 38, 0, 300), n = this.#units.length;
    return this.#on ? j * st : (j === 0 ? n - 1 : n - 1 - j) * st * 0.7;
  }
  #start() {
    if (this.#raf || !globalThis.requestAnimationFrame) return;
    this.#last = 0;
    this.#raf = requestAnimationFrame(this.#tick);
  }
  #stop() { if (this.#raf) cancelAnimationFrame(this.#raf); this.#raf = 0; }
  #tick = (t) => {
    const dt = Math.min(0.032, this.#last ? (t - this.#last) / 1000 : 1 / 60);
    this.#last = t;
    this.#elapsed += dt * 1000;
    const goal = this.#on ? 1 : 0;
    let maxDelay = 0;
    this.#units.forEach((u, j) => {
      const dl = this.#delayOf(j); if (dl > maxDelay) maxDelay = dl;
      // before its turn a unit keeps its old target, so it holds still — and a
      // mid-flight reversal simply re-queues it from wherever it is now
      if (this.#elapsed >= dl) u.s.target = goal;
      u.s.step(dt);
    });
    this.#shell.step(dt);
    this.#render();
    const done = this.#elapsed >= maxDelay && this.#shell.settled && this.#units.every((u) => u.s.settled);
    if (done) { this.#raf = 0; this.#setTargets(this.#on, true); this.#render(); }
    else this.#raf = requestAnimationFrame(this.#tick);
  };

  // Writes only width / --c / opacity / transform / filter — no layout reads.
  #render() {
    const s = this.#shell;
    this.#btn.style.setProperty('--c', clamp01(s.x).toFixed(4));
    if (this.#wA && this.#wB) this.#btn.style.width = `${(this.#wA + (this.#wB - this.#wA) * s.x).toFixed(2)}px`;
    else this.#btn.style.width = '';
    const B = _reduced() ? 0 : this.#num('blur', 6, 0, 16);
    for (const u of this.#units) {
      const x = u.s.x;
      const vb = Math.min(B * 0.6, Math.abs(u.s.v) * 0.9 * (B / 6));
      // the outgoing half is gone by 0.6, the incoming half starts at 0.4:
      // a short overlap, which is what reads as "Copyd" mid-flight
      this.#paint(u.a, (0.6 - x) / 0.6, B, vb, u.icon, -1);
      this.#paint(u.b, (x - 0.4) / 0.6, B, vb, u.icon, 1);
    }
  }
  #paint(n, s, B, vb, isIcon, dir) {
    if (!n) return;
    const vis = clamp01(s);
    // at rest: explicit 1 (the .is-b class hides the confirmed half before JS runs)
    if (vis >= 0.999 && vb < 0.05 && s < 1.002) { n.style.opacity = '1'; n.style.filter = ''; n.style.transform = ''; return; }
    n.style.opacity = vis.toFixed(3);
    const blur = vis <= 0 ? 0 : B * (1 - vis) + vb;
    n.style.filter = blur > 0.05 ? `blur(${blur.toFixed(2)}px)` : '';
    // glyphs pop: the spring's own overshoot pushes the scale past 1 for a beat
    const sc = isIcon ? 0.45 + 0.55 * Math.min(s, 1.45) : 0.82 + 0.18 * Math.min(s, 1.25);
    const ty = isIcon ? 0 : (1 - vis) * 0.18 * dir;
    n.style.transform = `translate3d(0,${ty.toFixed(3)}em,0) scale(${Math.max(0, sc).toFixed(3)})`;
    if (vis <= 0) n.style.transform = 'scale(.6)';
  }
}
if (globalThis.customElements && !customElements.get('vs-copy-confirm-button')) customElements.define('vs-copy-confirm-button', VsCopyConfirmButton);
