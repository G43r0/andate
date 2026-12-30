
(() => {
'use strict';
const $ = s => document.querySelector(s), porta = $('#porta'), tela = $('#soglia'), campo = $('#parola');
const calmo = matchMedia('(prefers-reduced-motion: reduce)').matches, tatto = matchMedia('(pointer: coarse)').matches;
const dorme = ms => new Promise(r => setTimeout(r, ms));
const RICORDO = 'andate.parole', ULTIMO = 'andate.ultimo';
const ricorda = (k, v) => { try { localStorage.setItem(k, v); } catch {} }, ricordo = k => { try { return localStorage.getItem(k); } catch { return null; } };
let trovate = []; try { trovate = JSON.parse(ricordo(RICORDO) || '[]').filter(p => typeof p === 'string'); } catch {}
const pulita = t => t.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]/g, '');
const sigillo = crypto.subtle, byte = t => Uint8Array.from(atob(t), c => c.charCodeAt(0));
async function apri(dati, chiave, stretto) {
  const b = await dati.arrayBuffer(), k = await sigillo.importKey('raw', typeof chiave === 'string' ? byte(chiave) : chiave, 'AES-GCM', false, ['decrypt']);
  const chiaro = new Blob([await sigillo.decrypt({ name: 'AES-GCM', iv: b.slice(0, 12) }, k, b.slice(12))]);
  return stretto ? new Response(chiaro.stream().pipeThrough(new DecompressionStream('gzip'))).blob() : chiaro;
}
async function chiede(parola) {
  const m = await sigillo.importKey('raw', new TextEncoder().encode(parola), 'PBKDF2', false, ['deriveBits']);
  const b = await sigillo.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', salt: new TextEncoder().encode('andate/la porta'), iterations: 200000 }, m, 352);
  const r = await fetch('c/' + [...new Uint8Array(b, 0, 12)].map(x => x.toString(16).padStart(2, '0')).join('') + '.bin');
  if (!r.ok) { if (r.status !== 404) throw new Error(r.status); return null; }
  return JSON.parse(await (await apri(await r.blob(), b.slice(12), true)).text()).oggetti;
}
const FS = `#version 300 es
precision highp float;
uniform vec2 u_dim; uniform vec3 u_cam; uniform vec4 u_rm, u_ra; uniform sampler2D u_m, u_s, u_d;
uniform float u_ap, u_t, u_vela, u_fondo, u_forza; uniform vec2 u_luce; uniform vec4 u_testo; out vec4 o;
const float L = .690, H = .340, I = .085, D = 2.3;
const vec3 CARTA = vec3(.945, .910, .831), INK = vec3(.106, .082, .071);
float arco(vec2 p) { return p.y < I ? L - abs(p.x) : L - length(vec2(p.x, (p.y - I) * L / H)); }
float hash(vec2 p) { p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
float nube(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x), mix(hash(i + vec2(0, 1)), hash(i + 1.), f.x), f.y); }
float tratto(sampler2D t, vec4 r, vec2 p) { vec2 q = (p - r.xy) / (r.zw - r.xy); return any(lessThan(q, vec2(0))) || any(greaterThan(q, vec2(1))) ? 0. : texture(t, vec2(q.x, 1. - q.y)).r; }
vec3 stampa(float ink, float luce, float grana) { float l = clamp(luce, 1e-5, 1.); return mix(CARTA * grana, INK, ink * .965) * vec3(pow(l, .92), pow(l, 1.10), pow(l, 1.42)); }
void main() {
  vec2 q = vec2(gl_FragCoord.x, gl_FragCoord.y), p = u_cam.xy + (q - .5 * u_dim) / u_cam.z; float px = 1. / u_cam.z;
  float grana = .985 + .030 * nube(q * .55) + .035 * (nube(p * 9.) - .5), a = arco(p), ap = u_ap;
  float dentro = clamp(a / px + .5, 0., 1.) * clamp((p.y - u_fondo) / px + .5, 0., 1.);
  float lume = u_forza * (.055 + .74 * exp(-pow(length((p - u_luce) * vec2(1., u_testo.w > .3 ? .62 : .92)) / .66, 2.) * .9));
  float te = ap * 1.52, c = cos(te), s = sin(te), x = abs(p.x), l = (L - x) / (c + x * s / D), v = u_cam.y + (p.y - u_cam.y) * (1. + l * s / D);
  vec2 w = vec2((p.x < 0. ? -1. : 1.) * (L - l), v); float orlo = (L - L * c) / (1. + L * s / D);
  float anta = clamp((x - orlo) / px + .5, 0., 1.) * clamp(arco(w) / px + 1.5, 0., 1.) * (l < L + 2. * px ? 1. : 0.);
  float ink = p.x < 0. ? tratto(u_s, u_ra, w) : tratto(u_d, vec4(0., u_ra.y, -u_ra.x, u_ra.w), w);
  float ombra = exp(-pow(length((w - u_testo.xy) / u_testo.zw), 4.)) * (1. - min(1., ap * 6.)); ink = mix(ink, .84, ombra * .9);
  float da = max(x - orlo, 0.), k = min(1., ap / .10), filo = .92 * exp(-pow(da / (.060 + .190 * ap), 1.2)) * pow(k, .7);
  vec3 legno = stampa(ink, filo + lume * .80 * (1. - .75 * ap) * mix(1., .55, smoothstep(.10, 0., a)), grana);
  float fu = max(-a, 0.), sb = pow(ap, 1.1) * (.80 * exp(-fu / .062) + .20 * exp(-fu / .260));
  vec3 muro = stampa(tratto(u_m, u_rm, p), sb + lume * .86, grana);
  float taglio = p.y < u_fondo ? .55 + .45 * smoothstep(0., .5, abs(p.x)) : 1.; muro *= mix(1., taglio, .5) * (p.y < u_rm.y + .02 ? 0. : 1.);
  vec3 la = vec3(1., .965, .875); float al = 1. - u_vela;
  float fes = exp(-pow(x / (.0022 + .30 * ap), 1.4)) * (1. - smoothstep(.02, .10, ap)) * smoothstep(0., .004, ap);
  vec4 fuori = vec4(la * al, al), dentroC = mix(fuori, vec4(legno, 1.), anta);
  o = mix(vec4(muro, 1.), dentroC, dentro); o.rgb += vec3(1., .86, .56) * fes * dentro * .95;
  o.rgb += (hash(q + u_t) - .5) * .012 * o.a;
}`;
const RETTI = { largo: { m: [-1.28, -.80, 1.28, .80], a: [-.70, -.80, 0, .44], fondo: -9 }, alto: { m: [-1, -2.36, 1, .86], a: [-.70, -2.02, 0, .44], fondo: -2.02 } };
const S = { gl: null, u: {}, t: {}, forma: '', ap: 0, meta: 0, vela: 0, zoom: 1, forza: 0, luce: [0, 0], mira: [0, 0], cam: [0, 0, 1], viva: false, trema: 0, prima: 0, arrivo: 0 };
function accendi() {
  const gl = S.gl = tela.getContext('webgl2', { alpha: true, premultipliedAlpha: true, antialias: false, depth: false }); if (!gl) return false;
  const p = gl.createProgram(); [[gl.VERTEX_SHADER, '#version 300 es\nvoid main() { vec2 p = vec2((gl_VertexID << 1) & 2, gl_VertexID & 2); gl_Position = vec4(p * 2. - 1., 0., 1.); }'], [gl.FRAGMENT_SHADER, FS]].forEach(([t, s]) => { const h = gl.createShader(t); gl.shaderSource(h, s); gl.compileShader(h); gl.attachShader(p, h); });
  gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) { console.error(gl.getProgramInfoLog(p)); S.gl = null; return false; }
  gl.useProgram(p); for (let i = 0, n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); i < n; i++) { const a = gl.getActiveUniform(p, i).name; S.u[a] = gl.getUniformLocation(p, a); }
  gl.uniform1i(S.u.u_m, 0); gl.uniform1i(S.u.u_s, 1); gl.uniform1i(S.u.u_d, 2); gl.bindVertexArray(gl.createVertexArray()); S.t = {}; return true;
}
const foto = src => new Promise((si, no) => { const i = new Image(); i.onload = () => i.decode ? i.decode().then(() => si(i), () => si(i)) : si(i); i.onerror = no; i.src = src; });
async function veste(forma) {
  if (S.t[forma]) return; const gl = S.gl, imm = await Promise.all(['muro', 'anta-s', 'anta-d'].map(n => foto(`porta/${n}-${forma}.webp`))); if (S.gl !== gl) return;
  S.t[forma] = imm.map(i => { const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1); gl.texImage2D(gl.TEXTURE_2D, 0, gl.R8, gl.RED, gl.UNSIGNED_BYTE, i); gl.generateMipmap(gl.TEXTURE_2D);
    for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, v);
    const an = gl.getExtension('EXT_texture_filter_anisotropic'); if (an) gl.texParameterf(gl.TEXTURE_2D, an.TEXTURE_MAX_ANISOTROPY_EXT, 4); return t; });
}
let righe = 0;
function misura() {
  const w = porta.clientWidth, h = porta.clientHeight; if (!w) return; const q = Math.min(devicePixelRatio || 1, 3); tela.width = Math.round(w * q); tela.height = Math.round(h * q);
  const forma = S.forma = w / h > .85 ? 'largo' : 'alto', s = forma === 'largo' ? Math.max(Math.min(w / 1.5, h / 1.08), w / 2.56) : Math.max(w / 1.56, h / 3.2), y = forma === 'largo' ? Math.min(0, .52 - h / s / 2) : .425 + .20 - h / s / 2;
  S.scritte = $('#detta').offsetHeight ? 1 : 0; S.cam = [0, y, s * q]; righe = forma === 'largo' ? 0 : -.44; S.riga = h / 2 + (y - righe) * s; if (tatto && document.activeElement === campo) S.riga = Math.min(h * .3, S.riga); porta.style.setProperty('--riga', S.riga + 'px'); S.mira = S.luce = [0, righe + .02]; sveglia();
  if (S.gl) veste(forma).then(() => { tela.classList.add('accesa'); sveglia(); }, () => {});
}
const sveglia = () => { if (!S.viva && S.gl && !porta.hidden) { S.viva = true; S.prima = 0; requestAnimationFrame(passo); } };
function passo(t) {
  if (porta.hidden || !S.gl) { S.viva = false; return; }
  requestAnimationFrame(passo); const fermo = Math.abs(S.meta - S.ap) < 1e-4 && !S.anim && !S.trema; if (S.prima && t - S.prima < (fermo ? 30 : 7)) return;
  const dt = S.prima ? Math.min(60, t - S.prima) : 16; S.prima = t; const T = S.t[S.forma]; if (!T) return;
  S.forza += (1 - S.forza) * (1 - Math.exp(-dt / 500)); S.luce = S.luce.map((v, i) => v + (S.mira[i] - v) * (1 - Math.exp(-dt / 260)));
  if (S.anim) S.anim(t); else S.ap += (S.meta - S.ap) * (1 - Math.exp(-dt / 420));
  let ap = S.ap; if (S.trema) { const e = (t - S.trema) / 1000; if (e > .5) S.trema = 0; else ap += .010 * Math.abs(Math.sin(e * 26)) * Math.exp(-e / .12); }
  const gl = S.gl, u = S.u, r = RETTI[S.forma], tr = calmo ? 1 : 1 + .030 * Math.sin(t * .0031) + .022 * Math.sin(t * .0083 + 1) + .016 * Math.sin(t * .0171 + 2);
  gl.viewport(0, 0, tela.width, tela.height); T.forEach((x, i) => { gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, x); });
  gl.uniform2f(u.u_dim, tela.width, tela.height); const z = S.zoom, f = righe; gl.uniform3f(u.u_cam, 0, f + (S.cam[1] - f) / z, S.cam[2] * z); gl.uniform4f(u.u_rm, ...r.m); gl.uniform4f(u.u_ra, ...r.a);
  gl.uniform1f(u.u_ap, ap); gl.uniform1f(u.u_t, calmo ? 0 : t % 997); gl.uniform1f(u.u_vela, S.vela); gl.uniform1f(u.u_fondo, r.fondo); gl.uniform1f(u.u_forza, S.forza * tr); gl.uniform2f(u.u_luce, ...S.luce); { const k = S.cam[2] / (tela.width / porta.clientWidth); gl.uniform4f(u.u_testo, 0, S.cam[1] + (porta.clientHeight / 2 - S.riga - 42) / k, S.scritte * Math.min(300, porta.clientWidth * .47) / k + 1e-4, S.scritte * 150 / k + 1e-4); } gl.drawArrays(gl.TRIANGLES, 0, 3);
}
const liscio = (a, b, x) => { const k = Math.min(1, Math.max(0, (x - a) / (b - a))); return k * k * (3 - 2 * k); };
function spalanca() {
  porta.classList.add('via'); document.body.classList.remove('alla-porta'); const da = S.ap; let t0 = 0;
  const fine = () => { S.anim = null; porta.hidden = true; porta.classList.remove('via', 'sta-aprendo'); tela.style.opacity = ''; Object.assign(S, { ap: 0, meta: 0, vela: 0, zoom: 1 }); risposta(''); $('#tela').focus({ preventScroll: true }); };
  if (!S.gl || calmo) { porta.style.transition = 'opacity .3s'; porta.style.opacity = 0; setTimeout(() => { porta.style.cssText = ''; fine(); }, 320); return 0; }
  S.anim = t => { t0 ||= t; const e = (t - t0) / 1000; S.ap = da + (1 - da) * Math.pow(liscio(0, 1.7, e), .8); S.vela = liscio(.25, 1.25, e); S.zoom = 1 + 1.5 * Math.pow(liscio(.55, 2.3, e), 1.5); tela.style.opacity = 1 - liscio(1.65, 2.25, e); if (e >= 2.3) fine(); };
  sveglia(); return 1500;
}
const risposta = t => { $('#risposta').textContent = t; }, PRIMA = 'La prima la sapete già: è il nome della campagna.';
let inCorso = false, scoperto = false, partita = 0;
function chiusa(messaggio, riprova) { inCorso = false; S.meta = 0; porta.classList.remove('sta-aprendo'); risposta(messaggio); if (riprova) { porta.classList.remove('no'); void porta.offsetWidth; porta.classList.add('no'); S.trema = performance.now(); sveglia(); } if (!tatto) { campo.focus(); campo.select(); } }
function dimentica() {
  trovate = []; ricorda(RICORDO, '[]'); ELENCO.length = 0; $('#fila').replaceChildren(); $('#torna').hidden = true; campo.value = ''; risposta('Tutto dimenticato. ' + PRIMA); if (!tatto) campo.focus();
}
async function di(testo, daLink) {
  const p = pulita(testo); if (inCorso) return; if (!p) return campo.focus(); if (p === 'dimentica') return dimentica(); inCorso = true; risposta(''); const da = performance.now(); let oggetti;
  try { oggetti = await chiede(p); } catch (e) { return chiusa('Non riesco a sentirvi. Controllate la connessione e riprovate.'); }
  if (!oggetti) return chiusa(daLink ? 'Questo collegamento non apre niente. Scrivete la parola a mano.' : 'La porta resta chiusa. Controllate come è scritta la parola.', true);
  if (!trovate.includes(p)) { trovate.push(p); ricorda(RICORDO, JSON.stringify(trovate)); }
  campo.blur(); if (daLink) await dorme(Math.max(0, 1100 - (performance.now() - da)));
  VISORE.aggiungi(oggetti); porta.classList.add('sta-aprendo'); scoperto = true; partita = performance.now(); S.meta = .012; sveglia(); campo.value = '';
  const lento = setTimeout(() => scoperto && risposta('Un momento…'), 2500);
  VISORE.mostra(oggetti[0].id, false, true).then(() => ricorda(ULTIMO, oggetti[0].id), () => {}).finally(() => clearTimeout(lento));
}
window.PORTALE = {
  apri,
  arriva(k) { if (scoperto) S.meta = .012 + .055 * k; },
  pronto() { inCorso = false; if (!scoperto) return 0; scoperto = false; return spalanca(); },
};
function allaPorta() { porta.hidden = false; document.body.classList.add('alla-porta'); $('#torna').hidden = !ELENCO.length; S.forza = 0; risposta(''); misura(); if (!tatto) campo.focus(); }
function indietro() { if (!ELENCO.length || inCorso) return; porta.hidden = true; document.body.classList.remove('alla-porta'); }
const daIndirizzo = () => { const p = pulita(location.hash.slice(1)); if (location.hash) try { history.replaceState(null, '', location.pathname + location.search); } catch { location.hash = ''; } return p; };
window.VISORE_PRONTO = async () => {
  $('#margine').insertAdjacentHTML('beforeend', '<button type="button" class="altro" title="Scrivete un’altra parola" aria-label="Scrivete un’altra parola"><svg viewBox="0 0 24 24"><path d="M5 21.5V10.5a7 7 0 0 1 14 0v11zM12 3.6v17.9M5 14.5h14"/></svg></button>');
  $('.altro').onclick = allaPorta; $('#torna').onclick = indietro; $('#fila').addEventListener('click', e => { const b = e.target.closest('[data-id]'); if (b) ricorda(ULTIMO, b.dataset.id); });
  $('#detta').addEventListener('submit', e => { e.preventDefault(); di(campo.value); });
  campo.addEventListener('focus', misura); campo.addEventListener('blur', misura); campo.addEventListener('input', () => { if ($('#risposta').textContent && !inCorso) risposta(''); });
  addEventListener('keydown', e => { if (e.key === 'Escape' && !porta.hidden) indietro(); });
  porta.addEventListener('pointermove', e => { if (e.pointerType !== 'mouse' || inCorso) return; const q = tela.width / porta.clientWidth, s = S.cam[2] / q; S.mira = [(e.clientX - porta.clientWidth / 2) / s * .55, S.cam[1] - (e.clientY - porta.clientHeight / 2) / s * .55 + (righe - S.cam[1]) * .45]; });
  porta.addEventListener('pointerdown', e => { if (e.target === tela && !tatto) { e.preventDefault(); campo.focus(); } });
  tela.addEventListener('webglcontextlost', e => { e.preventDefault(); S.gl = null; S.viva = false; }); tela.addEventListener('webglcontextrestored', () => { accendi(); misura(); });
  accendi(); new ResizeObserver(misura).observe(porta); misura();
  addEventListener('hashchange', () => { const p = daIndirizzo(); if (p) { allaPorta(); di(p, true); } });
  const p = daIndirizzo(); if (!document.fonts || p) await 0;
  if (trovate.length) {
    const e = await Promise.all(trovate.map(x => chiede(x).catch(() => undefined))); e.forEach(o => o && VISORE.aggiungi(o));
    if (e.some(o => o === null)) { trovate = trovate.filter((_, i) => e[i] !== null); ricorda(RICORDO, JSON.stringify(trovate)); }
    if (ELENCO.length && !p) { porta.hidden = true; document.body.classList.remove('alla-porta'); const u = ricordo(ULTIMO); VISORE.mostra(ELENCO.some(x => x.id === u) ? u : ELENCO[0].id).catch(() => {}); return; }
  }
  if (p) di(p, true); else { risposta(PRIMA); if (!tatto) campo.focus(); }
};
})();
