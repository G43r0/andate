
(() => {
'use strict';
const $ = s => document.querySelector(s);
const tela = $('#tela'), PACCHI = {}, ATTESE = {};
window.OGGETTO = (nome, dati) => { PACCHI[nome] = dati; ATTESE[nome]?.(dati); };
const calmo = matchMedia('(prefers-reduced-motion: reduce)').matches;
const tatto = matchMedia('(pointer: coarse)').matches;
const OSPITE = /[?&]ospite/.test(location.search), FINESTRA = /[?&]finestra/.test(location.search), PORTALE = window.PORTALE || null;
if (OSPITE) document.documentElement.classList.add('ospite'); if (FINESTRA) document.documentElement.classList.add('finestra');
const nav = navigator, chiesto = k => new RegExp('[?&]' + k).test(location.search);
const SCHEDA = (() => { try { const g = document.createElement('canvas').getContext('webgl2'), e = g?.getExtension('WEBGL_debug_renderer_info'), n = g ? String(g.getParameter(e ? e.UNMASKED_RENDERER_WEBGL : g.RENDERER)) : ''; g?.getExtension('WEBGL_lose_context')?.loseContext(); return n; } catch { return ''; } })();
const DEBOLE = chiesto('debole') || nav.deviceMemory <= 3 || nav.hardwareConcurrency <= 2 || nav.connection?.saveData || /swiftshader|llvmpipe|basic render|software|mali-(4|t|g5[12]\b|g3)|adreno \(tm\) ([345]|61\d)|powervr|intel\(r\) (hd|uhd) graphics( [2-6]\d\d)?\b/i.test(SCHEDA);
const LEGGERO = DEBOLE || chiesto('leggero') || tatto || nav.deviceMemory <= 4;
const di = d => { if (OSPITE || FINESTRA) window.parent.postMessage(d, '*'); }, cerca = id => ELENCO.find(e => e.id === id);
const MATERIALI = [
  [1.02, .80, .55, 6.0, .42, .90, .80, 0],
  [1.02, .80, .55, 6.0, .42, .90, .80, 0],
  [1.02, .80, .55, 6.0, .42, .90, .80, 0],
  [1.10, .78, .55, 6.0, .45, .90, .80, 1],
  [.98, .00, .20, 4.6, .55, .20, .80, 2],
  [.80, .85, .62, 5.6, .40, .95, .90, 0],
  [.80, .06, .20, 5.8, .50, .45, .80, 0],
  [.52, .18, .30, 5.4, .45, .55, .80, 0],
  [.98, .00, .20, 4.8, .60, .25, .70, 0],
  [1.10, .10, .30, 6.2, .40, .30, .70, 0],
  [.92, .00, .20, 6.2, .50, .45, .80, 0],
  [.38, .60, .35, 5.2, .45, .85, .90, 0],
  [.95, .70, .50, 5.0, .55, .95, .90, 1],
  [.70, .02, .20, 5.4, .50, .35, .70, 0],
  [1.12, .02, .20, 5.6, .45, .30, .70, 0],
  [1.02, .80, .55, 6.0, .42, .90, .80, 0],
];
const ARGENTO = [.93, .905, .86, 1, .64, .43, 1, .50, .60, .515, .43, .92], ORO = [.985, .800, .430, 1, .46, .26, .95, .26, .78, .58, .38, .60];
const VERE = [
  ARGENTO, ARGENTO, ARGENTO, ORO,
  [.50, .092, .078, 0, .96, .88, .95, 0, .46, .44, .44, .95],
  [.72, .715, .70, 1, .40, .22, .95, .30, .50, .44, .38, .80],
  [.47, .335, .215, 0, .78, .50, .85, .10, .55, .47, .40, .60],
  [.33, .215, .140, 0, .66, .36, .80, .12, .55, .48, .42, .55],
  [.74, .640, .465, 0, .95, .85, .90, 0, .62, .52, .42, .50],
  [.885, .820, .690, 0, .62, .40, .85, .10, .74, .60, .42, .55],
  [.665, .640, .590, 0, .94, .80, .95, .05, .62, .56, .48, .55],
  [.33, .315, .30, .85, .62, .32, .90, .25, .62, .46, .34, .75],
  ORO,
  [.27, .225, .19, 0, .95, .85, .60, 0, .7, .6, .5, .4],
  [.70, .565, .385, 0, .66, .42, .85, .10, .60, .48, .36, .55],
  [.80, .70, .50, 0, .9, .9, 0, 0, .6, .5, .4, .1],
];
const per = (a, b) => { const o = new Array(9); for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) o[i * 3 + j] = a[i * 3] * b[j] + a[i * 3 + 1] * b[3 + j] + a[i * 3 + 2] * b[6 + j]; return o; };
const giro = (x, y, z, a) => { const l = Math.hypot(x, y, z) || 1, c = Math.cos(a), s = Math.sin(a), t = 1 - c; x /= l; y /= l; z /= l; return [t * x * x + c, t * x * y - s * z, t * x * z + s * y, t * x * y + s * z, t * y * y + c, t * y * z - s * x, t * x * z - s * y, t * y * z + s * x, t * z * z + c]; };
const volta = m => [m[0], m[3], m[6], m[1], m[4], m[7], m[2], m[5], m[8]];
const applica = (m, x, y, z) => [m[0] * x + m[1] * y + m[2] * z, m[3] * x + m[4] * y + m[5] * z, m[6] * x + m[7] * y + m[8] * z];
function raddrizza(m) {
  let [a, b, c, d, e, f] = m; let l = Math.hypot(a, b, c); a /= l; b /= l; c /= l;
  const k = a * d + b * e + c * f; d -= k * a; e -= k * b; f -= k * c; l = Math.hypot(d, e, f); d /= l; e /= l; f /= l;
  return [a, b, c, d, e, f, b * f - c * e, c * d - a * f, a * e - b * d];
}
function asseAngolo(m) {
  const a = Math.acos(Math.min(1, Math.max(-1, (m[0] + m[4] + m[8] - 1) / 2)));
  if (a < 1e-5) return [0, 1, 0, 0];
  if (Math.PI - a < 1e-3) { const x = Math.sqrt(Math.max(0, (m[0] + 1) / 2)), y = Math.sqrt(Math.max(0, (m[4] + 1) / 2)), z = Math.sqrt(Math.max(0, (m[8] + 1) / 2)); return x >= y && x >= z ? [x, m[1] / (2 * x), m[2] / (2 * x), a] : y >= z ? [m[1] / (2 * y), y, m[5] / (2 * y), a] : [m[2] / (2 * z), m[5] / (2 * z), z, a]; }
  return [m[7] - m[5], m[2] - m[6], m[3] - m[1], a];
}
const DRITTO = [1, 0, 0, 0, 1, 0, 0, 0, 1];
const posa = (su = 0, gira = 0, rolla = 0) => per(giro(1, 0, 0, su * Math.PI / 180), per(giro(0, 1, 0, gira * Math.PI / 180), giro(0, 0, 1, rolla * Math.PI / 180)));
const unita = v => { const l = Math.hypot(...v); return v.map(x => x / l); };
const daTesto = s => { const b = atob(s), n = b.length, a = new Uint8Array(n); for (let i = 0; i < n; i++) a[i] = b.charCodeAt(i); return a; };
const gonfia = async s => new Uint8Array(await new Response(new Blob([daTesto(s)]).stream().pipeThrough(new DecompressionStream('deflate'))).arrayBuffer());
const respiro = () => new Promise(r => setTimeout(r));
function leggiMaglia(t, b) {
  const n = t.n, m = t.t * 3, P = t.uv ? 28 : 24, buf = new ArrayBuffer(n * P), u16 = new Uint16Array(buf), i16 = new Int16Array(buf), u8 = new Uint8Array(buf), f32 = new Float32Array(buf), h = P / 2, w = P / 4;
  let o = 0;
  const strato = (byte, metti) => {
    let v = 0; const o1 = o + n, o2 = o1 + n;
    if (byte === 3) for (let i = 0; i < n; i++) { const d = b[o + i] | b[o1 + i] << 8 | b[o2 + i] << 16; v += (d >>> 1) ^ -(d & 1); metti(i, v); }
    else for (let i = 0; i < n; i++) { const d = b[o + i] | b[o1 + i] << 8; v += (d >>> 1) ^ -(d & 1); metti(i, v); }
    o += n * byte;
  };
  for (let k = 0; k < 3; k++) strato(3, (i, v) => { u16[i * h + k] = v; });
  for (let k = 0; k < 2; k++) strato(2, (i, v) => { i16[i * h + 4 + k] = v * 4; });
  for (let k = 0; k < 2; k++) { const l = t.hl[k], d = t.hd[k] / 1048575; strato(3, (i, v) => { f32[i * w + 4 + k] = l + v * d; }); }
  for (let k = 0; k < 4; k++) strato(2, (i, v) => { u8[i * P + 12 + k] = v; });
  if (t.uv) for (let k = 0; k < 2; k++) strato(3, (i, v) => { u16[i * h + 12 + k] = v; });
  const idx = new Uint32Array(m); let alto = -1;
  for (let i = 0; i < m; i++) { const d = b[o + i] | b[o + m + i] << 8 | b[o + 2 * m + i] << 16, v = alto + 1 - d; idx[i] = v; if (v > alto) alto = v; }
  return { dati: buf, idx, n, m, P };
}
function leggiAltezze(t, b) {
  const { w, h } = t, n = w * h, out = new Uint16Array(n);
  for (let y = 0, i = 0; y < h; y++) for (let x = 0; x < w; x++, i++) {
    const d = b[i] | b[n + i] << 8, e = (d >>> 1) ^ -(d & 1);
    out[i] = e + (y && x ? out[i - 1] + out[i - w] - out[i - w - 1] : x ? out[i - 1] : y ? out[i - w] : 0);
  }
  return out;
}
function leggiGrigi(t, b) {
  const { w, h } = t, out = new Uint8Array(w * h);
  for (let y = 0, i = 0; y < h; y++) for (let x = 0; x < w; x++, i++) out[i] = b[i] + (y && x ? out[i - 1] + out[i - w] - out[i - w - 1] : x ? out[i - 1] : y ? out[i - w] : 0);
  return out;
}
const _f = new Float32Array(1), _u = new Uint32Array(_f.buffer);
const mezzo = x => { _f[0] = x; const v = _u[0], s = v >>> 16 & 0x8000, e = (v >>> 23 & 255) - 112, m = v & 0x7fffff; if (e <= 0) return e < -10 ? s : s | (m | 0x800000) >> 14 - e; return e > 30 ? s | 0x7bff : s | e << 10 | m >> 13; };
let usuraT, gl, P = {}, vuoto, buio, T = {}, TELE = {}, mezzaPrec = false, parallelo = null, attuale = null, voluto = null;
const LATO_OMBRA = DEBOLE ? 1024 : tatto ? 1536 : 2048, dorme = ms => new Promise(r => setTimeout(r, ms));
const SEMPRE = ['ombra', 'medio', 'foglio', 'copia', 'insiemeV', 'insiemeD', 'usura'], perTipo = t => t === 'R' ? ['disR', 'veroR', 'rilievo', 'incavi'] : ['disD', 'veroD'], tipo = s => s.segni ? 'D' : 'R';
function chiedi(nomi) {
  for (const n of nomi) if (!P[n]) {
    const p = gl.createProgram(), s = OMBRE[n].map((testo, i) => { const h = gl.createShader(i ? gl.FRAGMENT_SHADER : gl.VERTEX_SHADER); gl.shaderSource(h, testo); gl.compileShader(h); gl.attachShader(p, h); return h; });
    gl.linkProgram(p); P[n] = { p, s, u: null };
  }
  gl.flush();
}
async function pronti(nomi) {
  chiedi(nomi);
  for (const n of nomi) {
    const x = P[n]; while (!x.u && parallelo && !gl.isContextLost() && !gl.getProgramParameter(x.p, parallelo.COMPLETION_STATUS_KHR)) { await dorme(8); if (P[n] !== x) return false; }
    if (gl.isContextLost()) return false; if (x.u) continue;
    if (!gl.getProgramParameter(x.p, gl.LINK_STATUS)) { if (gl.isContextLost()) return false; throw new Error(n + ': ' + x.s.map(h => gl.getShaderInfoLog(h)).join('\n') + gl.getProgramInfoLog(x.p)); }
    x.u = {}; for (let i = 0, q = gl.getProgramParameter(x.p, gl.ACTIVE_UNIFORMS) || 0; i < q; i++) { const a = gl.getActiveUniform(x.p, i); x.u[a.name.replace('[0]', '')] = gl.getUniformLocation(x.p, a.name); }
  }
  return true;
}
const finito = async () => { const f = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0); gl.flush(); while (f && !gl.isContextLost() && gl.clientWaitSync(f, 0, 0) === gl.TIMEOUT_EXPIRED) await dorme(6); if (f) gl.deleteSync(f); };
function tessuto(w, h, dentro, formato, tipo, filtro, dati = null) {
  const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t);
  gl.texImage2D(gl.TEXTURE_2D, 0, dentro, w, h, 0, formato, tipo, dati);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, filtro); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, filtro === gl.LINEAR_MIPMAP_LINEAR ? gl.LINEAR : filtro);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  return t;
}
function cavalletto(colori, prof) {
  const f = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, f);
  colori.forEach((t, i) => gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0 + i, gl.TEXTURE_2D, t, 0));
  if (prof) gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.TEXTURE_2D, prof, 0);
  gl.drawBuffers(colori.length ? colori.map((_, i) => gl.COLOR_ATTACHMENT0 + i) : [gl.NONE]);
  return f;
}
function accendi() {
  gl = tela.getContext('webgl2', { alpha: false, antialias: false, depth: false, stencil: false, powerPreference: 'high-performance', preserveDrawingBuffer: false });
  if (!gl) return false;
  mezzaPrec = !!(gl.getExtension('EXT_color_buffer_float') || gl.getExtension('EXT_color_buffer_half_float')); parallelo = gl.getExtension('KHR_parallel_shader_compile');
  orologio = gl.getExtension('EXT_disjoint_timer_query_webgl2'); domanda = null; misure = []; P = {}; T = {}; TELE = {}; buio = null; vuoto = gl.createVertexArray(); return true;
}
function basi() {
  const t = tessuto(LATO_OMBRA, LATO_OMBRA, gl.DEPTH_COMPONENT24, gl.DEPTH_COMPONENT, gl.UNSIGNED_INT, gl.NEAREST);
  const sc = gl.createSampler(), sn = gl.createSampler();
  for (const [k, v] of [[gl.TEXTURE_COMPARE_MODE, gl.COMPARE_REF_TO_TEXTURE], [gl.TEXTURE_COMPARE_FUNC, gl.LEQUAL], [gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.samplerParameteri(sc, k, v);
  for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.NEAREST], [gl.TEXTURE_MAG_FILTER, gl.NEAREST], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.samplerParameteri(sn, k, v);
  buio = { t, f: cavalletto([], t), sc, sn, m: tessuto(128, 128, mezzaPrec ? gl.RGBA16F : gl.RGBA8, gl.RGBA, mezzaPrec ? gl.HALF_FLOAT : gl.UNSIGNED_BYTE, gl.LINEAR), R: null, eta: 0 }; buio.fm = cavalletto([buio.m]);
  const nu = LEGGERO ? 512 : 1024, us = tessuto(nu, nu, gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE, gl.LINEAR), fu = cavalletto([us]);
  gl.viewport(0, 0, nu, nu); gl.disable(gl.DEPTH_TEST); gl.disable(gl.BLEND); gl.disable(gl.CULL_FACE); usa(P.usura, {}); stendi(); gl.deleteFramebuffer(fu); mipmap(us, gl.REPEAT); usuraT = us;
}
function mipmap(t, bordo) {
  gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, t); gl.generateMipmap(gl.TEXTURE_2D);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, bordo); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, bordo);
  const an = gl.getExtension('EXT_texture_filter_anisotropic'); if (an) gl.texParameterf(gl.TEXTURE_2D, an.TEXTURE_MAX_ANISOTROPY_EXT, 8);
}
const butta = o => { if (!o) return; for (const v of Object.values(o)) if (v instanceof WebGLTexture) gl.deleteTexture(v); else if (v instanceof WebGLFramebuffer) gl.deleteFramebuffer(v); else if (v instanceof WebGLBuffer) gl.deleteBuffer(v); else if (v instanceof WebGLVertexArrayObject) gl.deleteVertexArray(v); };
function tele(w, h, k) {
  if (T.w === w && T.h === h) return T;
  for (const a of Object.values(TELE)) if (a.w === w && a.h === h) return T = a;
  butta(TELE[k]); T = TELE[k] = { w, h };
  T.z = tessuto(w, h, gl.DEPTH_COMPONENT24, gl.DEPTH_COMPONENT, gl.UNSIGNED_INT, gl.NEAREST);
  T.s = mezzaPrec ? tessuto(w, h, gl.RGBA16F, gl.RGBA, gl.HALF_FLOAT, gl.LINEAR) : tessuto(w, h, gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE, gl.LINEAR);
  T.fs = cavalletto([T.s]);
  T.p = tessuto(w, h, gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE, gl.LINEAR); T.fp = cavalletto([T.p]); T.carta = null;
  return T;
}
function telaPer(vero) {
  if (vero) { if (!T.fv) { T.v = tessuto(T.w, T.h, gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE, gl.NEAREST); T.fv = cavalletto([T.v], T.z); } return [T.fv, T.v]; }
  if (!T.fi) { T.i = tessuto(T.w, T.h, gl.RG32UI, gl.RG_INTEGER, gl.UNSIGNED_INT, gl.NEAREST); T.fi = cavalletto([T.i], T.z); } return [T.fi, T.i];
}
const NIENTE = new Uint32Array(4);
const usa = (p, un) => { gl.useProgram(p.p); for (const k in un) { const l = p.u[k]; if (l == null) continue; const v = un[k]; if (typeof v === 'number') gl.uniform1f(l, v); else if (v.length === 2) gl.uniform2fv(l, v); else if (v.length === 3) gl.uniform3fv(l, v); else if (v.length === 4) gl.uniform4fv(l, v); else if (v.length === 9) gl.uniformMatrix3fv(l, true, v); else gl.uniform4fv(l, v); } };
const lega = (p, nome, unita, t, campione = null) => { if (p.u[nome] == null) return; gl.activeTexture(gl.TEXTURE0 + unita); gl.bindTexture(gl.TEXTURE_2D, t); gl.bindSampler(unita, campione); gl.uniform1i(p.u[nome], unita); };
const stendi = () => { gl.bindVertexArray(vuoto); gl.drawArrays(gl.TRIANGLES, 0, 3); };
function carica(o) {
  const g = {}; const m = o.maglia;
  g.va = gl.createVertexArray(); gl.bindVertexArray(g.va);
  g.v = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, g.v); gl.bufferData(gl.ARRAY_BUFFER, m.dati, gl.STATIC_DRAW);
  g.i = gl.createBuffer(); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, g.i); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, m.idx, gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 3, gl.UNSIGNED_SHORT, true, m.P, 0);
  gl.enableVertexAttribArray(1); gl.vertexAttribPointer(1, 2, gl.SHORT, true, m.P, 8);
  gl.enableVertexAttribArray(2); gl.vertexAttribPointer(2, 4, gl.UNSIGNED_BYTE, true, m.P, 12);
  gl.enableVertexAttribArray(3); gl.vertexAttribPointer(3, 2, gl.FLOAT, false, m.P, 16);
  if (o.t.maglia.uv) { gl.enableVertexAttribArray(4); gl.vertexAttribPointer(4, 2, gl.UNSIGNED_SHORT, true, m.P, 24); }
  gl.bindVertexArray(null);
  for (const k of ['colore', 'pelle', 'materia']) if (o[k]) {
    const t = g[k] = gl.createTexture(); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, t);
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false); gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL, gl.NONE);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE, o[k]); mipmap(t, gl.CLAMP_TO_EDGE);
  }
  g.quote = [0, 0];
  for (const f of ['A', 'B']) {
    const r = o['alt' + f]; if (!r) continue; g.quote = [Math.min(g.quote[0], r.t.basso ?? r.t.lo), Math.max(g.quote[1], r.t.hi)];
    const { w, h, lo, hi } = r.t, k = (hi - lo) / 4095, mm = 2 * 0 + o.t.rilievo.R * o.t.rilievo.lato / w;
    gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1);
    const int = tessuto(w, h, gl.R16UI, gl.RED_INTEGER, gl.UNSIGNED_SHORT, gl.NEAREST, r.d);
    const lu = tessuto(o['luce' + f].t.w, o['luce' + f].t.h, gl.R8, gl.RED, gl.UNSIGNED_BYTE, gl.LINEAR, o['luce' + f].d);
    const n = tessuto(w, h, gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE, gl.LINEAR), fb = cavalletto([n]);
    gl.viewport(0, 0, w, h); gl.disable(gl.DEPTH_TEST); gl.disable(gl.CULL_FACE); gl.disable(gl.BLEND);
    usa(P.rilievo, { u_k: [k, mm, .16 / mm] }); lega(P.rilievo, 'u_h', 0, int); lega(P.rilievo, 'u_l', 1, lu); stendi();
    mipmap(n, gl.CLAMP_TO_EDGE);
    const ns = w >> 1, s = tessuto(ns, ns, gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE, gl.LINEAR), fs = cavalletto([s]);
    gl.viewport(0, 0, ns, ns); usa(P.incavi, { u_k: [k, mm, 0], u_r: [.17, .46, 1.15] }); lega(P.incavi, 'u_h', 0, int); stendi(); gl.deleteFramebuffer(fs); mipmap(s, gl.CLAMP_TO_EDGE); g['s' + f] = s;
    const tav = new Uint16Array(4096); for (let i = 0; i < 4096; i++) tav[i] = mezzo(lo + i * k);
    const half = new Uint16Array(w * h); for (let i = 0; i < half.length; i++) half[i] = tav[r.d[i]];
    g['h' + f] = tessuto(w, h, gl.R16F, gl.RED, gl.HALF_FLOAT, gl.LINEAR, half);
    g['n' + f] = n; gl.deleteTexture(int); gl.deleteTexture(lu); gl.deleteFramebuffer(fb);
  }
  return g;
}
const V = { R: DRITTO.slice(), casa: DRITTO.slice(), zoom: 1, x: 0, y: 0, cx: 0, cy: 0, svela: 1, inciso: 0 };
let larga = 1, alta = 1, dpr = 1, area = { x: 0, y: 0, r: 100 }, qualita = tatto && devicePixelRatio > 2.1 ? Math.max(.62, 2.1 / Math.min(3, devicePixelRatio)) : 1, attivo = false, sporco = true, fermi = 0, prima = 0;
const QUATTRO = { 2: [[-.25, .25], [.25, -.25]], 3: [[-.33, -.08], [.08, .33], [.25, -.25]], 4: [[-.125, -.375], [.375, -.125], [.125, .375], [-.375, .125]] };
const FERMI = DEBOLE ? 8 : tatto ? 16 : 24, salti = Array.from({ length: 32 }, (_, i) => { const f = (n, b) => { let r = 0, k = 1; while (n) { k /= b; r += k * (n % b); n = n / b | 0; } return r; }; const a = f(i + 1, 2), b = f(i + 1, 3), r = .46 * Math.sqrt(-2 * Math.log(1 - a * .86)); return i ? [r * Math.cos(b * 6.2832), r * Math.sin(b * 6.2832)] : [0, 0]; });
function misura() {
  dpr = Math.min(window.devicePixelRatio || 1, DEBOLE ? 1.75 : 3); larga = tela.clientWidth; alta = tela.clientHeight;
  const c = cornice(); area.x = (c[0] + c[2]) / 2; area.y = (c[1] + c[3]) / 2; area.w = c[2] - c[0]; area.h = c[3] - c[1];
  for (const a of Object.values(TELE)) a.carta = null; misure = []; if (attuale) { const a = alCasa(); inquadra(); if (a) { V.R = V.casa.slice(); V.x = V.cx; V.y = V.cy; } } else if (gl) foglioVuoto(); sporco = true; sveglia();
}
const scala = () => attuale.scala;
function inquadra() {
  const o = attuale, s = o.scheda, m = larga < 600 ? 14 : 34, R = V.casa = posa(...(area.w > area.h * 1.15 && s.larga || s.posa || [0, 0, 0])), D = o.raggio * 4.6, p = o.punti, c = o.centro;
  let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9;
  for (let i = 0; i < p.length; i += 9) {
    const a = p[i] - c[0], b = p[i + 1] - c[1], e = p[i + 2] - c[2], k = D / (D - (R[6] * a + R[7] * b + R[8] * e)), x = (R[0] * a + R[1] * b + R[2] * e) * k, y = (R[3] * a + R[4] * b + R[5] * e) * k;
    if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y;
  }
  const w = area.w - 2 * m, h = area.h - 2 * m; o.scala = Math.min(w / (x1 - x0), h / (y1 - y0), 1.45 * Math.min(w, h) / (2 * o.raggio)) * (s.stretto || 1);
  V.cx = -(x0 + x1) / 2 * o.scala; V.cy = (y0 + y1) / 2 * o.scala;
}
function grandezza() {
  const W = Math.round(larga * dpr), H = Math.round(alta * dpr);
  if (tela.width !== W || tela.height !== H) { tela.width = W; tela.height = H; for (const a of Object.values(TELE)) butta(a); TELE = {}; T = {}; }
  return [W, H];
}
function pergamena(q) {
  if (T.carta) return; gl.disable(gl.DEPTH_TEST); gl.disable(gl.CULL_FACE); gl.disable(gl.BLEND); gl.bindFramebuffer(gl.FRAMEBUFFER, T.fp); gl.viewport(0, 0, T.w, T.h);
  usa(P.foglio, { u_dim: [T.w, T.h], u_dpr: dpr * q, u_cornice: cornice().map(v => v * dpr * q) }); stendi(); T.carta = true;
}
function sulVideo(t, liscia, W, H) { gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(0, 0, W, H); usa(P.copia, { u_liscia: liscia }); lega(P.copia, 'u_c', 0, t); stendi(); tela.classList.add('accesa'); }
async function foglioVuoto() {
  if (!await pronti(['foglio', 'copia']) || attuale || !larga) return;
  const [W, H] = grandezza(); tele(W, H, 'fermo'); pergamena(1); gl.disable(gl.DEPTH_TEST); sulVideo(T.p, 0, W, H);
}
function disegna(muove, passata, quante = 1) {
  const o = attuale, g = o.g, [W, H] = grandezza();
  const q = muove ? qualita : 1, w = Math.round(W * q), h = Math.round(H * q);
  tele(w, h, muove ? 'gira' : 'fermo');
  const Rb = o.raggio * 1.02, D = o.raggio * 4.6, S = scala() * V.zoom, vic = D - Rb * 1.03, lon = D + Rb * 1.03;
  const j = muove ? (quante > 1 ? QUATTRO[quante][passata] : [0, 0]) : salti[passata % salti.length];
  const A = [2 * S * D / larga, 2 * S * D / alta, 2 * (area.x + V.x) / larga - 1 + 2 * j[0] / w, 1 - 2 * (area.y + V.y) / alta + 2 * j[1] / h];
  const Z = [(lon + vic) / (lon - vic), -2 * lon * vic / (lon - vic)];
  let L = unita(o.scheda.luce || [-.55, .62, .60]);
  const n = passata / FERMI, ang = passata * 2.39996, ra = muove ? 0 : .035 * Math.sqrt(n);
  const La = unita([L[1], -L[0], 0]), Lb = [L[1] * La[2] - L[2] * La[1], L[2] * La[0] - L[0] * La[2], L[0] * La[1] - L[1] * La[0]];
  L = unita(L.map((v, i) => v + (La[i] * Math.cos(ang) + Lb[i] * Math.sin(ang)) * ra));
  const X = unita([L[1], -L[0], 0]), Y = [L[1] * X[2] - L[2] * X[1], L[2] * X[0] - L[0] * X[2], L[0] * X[1] - L[1] * X[0]], Lm = [...X, ...Y, ...L];
  let zp = 1e9; const sg = o.sagoma, c = o.centro; for (let i = 0; i < sg.length; i += 3) { const z = V.R[6] * (sg[i] - c[0]) + V.R[7] * (sg[i + 1] - c[1]) + V.R[8] * (sg[i + 2] - c[2]); if (z < zp) zp = z; }
  zp = Math.max(zp - o.raggio * .03, -Rb);
  gl.disable(gl.BLEND); gl.enable(gl.DEPTH_TEST); gl.depthFunc(gl.LEQUAL); gl.bindVertexArray(g.va);
  if (!muove || !buio.R || !passata && ++buio.eta >= ogni) {
    gl.bindFramebuffer(gl.FRAMEBUFFER, buio.f); gl.viewport(0, 0, LATO_OMBRA, LATO_OMBRA); gl.clearDepth(1); gl.clear(gl.DEPTH_BUFFER_BIT);
    gl.disable(gl.CULL_FACE); gl.enable(gl.POLYGON_OFFSET_FILL); gl.polygonOffset(1.5, 2);
    usa(P.ombra, { u_lo: o.lo, u_ce: c, u_dim: o.dim, u_Rb: Rb, u_R: V.R, u_Lb: Lm }); gl.drawElements(gl.TRIANGLES, o.maglia.m, gl.UNSIGNED_INT, 0);
    gl.disable(gl.POLYGON_OFFSET_FILL); gl.disable(gl.DEPTH_TEST);
    gl.bindFramebuffer(gl.FRAMEBUFFER, buio.fm); gl.viewport(0, 0, 128, 128); usa(P.medio, {}); lega(P.medio, 'u_buioN', 0, buio.t, buio.sn); stendi(); gl.enable(gl.DEPTH_TEST);
    buio.R = V.R.slice(); buio.eta = 0;
  }
  const ritaglio = cornice().map(v => v * dpr * q); pergamena(q);
  const meta = V.inciso > 0 && V.inciso < 1, taglio = (V.inciso * 1.06 - .03) * w, px = Math.max(1, dpr / 1.75) * q, ri = o.t.rilievo, qui = ri ? 'R' : 'D';
  const comuni = { u_px: px, u_aa: muove ? (quante > 2 ? .7 : 1) : .55, u_D: D, u_A: A, u_Z: Z, u_L: L, u_Lb: Lm, u_Lo: buio.eta ? per(per(Lm, buio.R), volta(V.R)) : Lm, u_Rb: Rb, u_texel: 2 / LATO_OMBRA, u_taglio: taglio, u_giro: [ang, ang * .7] };
  for (const vero of [true, false]) {
    if (vero ? V.inciso >= 1 : V.inciso <= 0) continue;
    const da = meta && vero ? Math.max(0, Math.floor(taglio - 13 * px)) : 0, a = meta && !vero ? Math.min(w, Math.ceil(taglio + 13 * px)) : w; if (a <= da) continue;
    const [fb, img] = telaPer(vero), p = P[(vero ? 'vero' : 'dis') + qui], pi = P[vero ? 'insiemeV' : 'insiemeD'];
    gl.bindFramebuffer(gl.FRAMEBUFFER, fb); gl.viewport(0, 0, w, h); if (meta) { gl.enable(gl.SCISSOR_TEST); gl.scissor(da, 0, Math.min(w, a + Math.ceil(vero ? 0 : 6 * px)) - da, h); }
    if (vero) { gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT); } else { gl.clearBufferuiv(gl.COLOR, 0, NIENTE); gl.clear(gl.DEPTH_BUFFER_BIT); }
    gl.disable(gl.BLEND); gl.enable(gl.DEPTH_TEST); gl.enable(gl.CULL_FACE); gl.cullFace(gl.BACK); gl.bindVertexArray(g.va);
    usa(p, { ...comuni, u_lo: o.lo, u_ce: c, u_dim: o.dim, u_R: V.R, u_ombra: 2.6, u_grana: 1 / (o.raggio * .22), u_ruga: o.scheda.ruga ?? 1, u_trama: o.scheda.trama || 1, u_segni: o.scheda.segni || o.raggio * .02, u_m: MAT, u_q: QUA, u_mm: o.scheda.graffi || 1, u_ril: ri ? [ri.R, ri.lato, ri.mezzo, ri.oro || 0] : [1, 1, 0, 0], u_altro: o.altro, u_fine: vero ? 1 / (S * dpr * q * (o.scheda.peli || 1)) : 9, u_passo: 2 / (A[0] * w), u_quote: [...g.quote, muove ? 0 : DEBOLE ? 28 : tatto ? 44 : 72, passata * .61803 % 1] });
    lega(p, 'u_buio', 0, buio.t, buio.sc); ['nA', 'nB', 'hA', 'hB', 'sA', 'sB', 'colore', 'pelle', 'materia'].forEach((k, i) => lega(p, 'u_' + k, i + 1, g[k])); lega(p, 'u_usura', 10, usuraT);
    gl.drawElements(gl.TRIANGLES, o.maglia.m, gl.UNSIGNED_INT, 0);
    gl.disable(gl.CULL_FACE); gl.disable(gl.DEPTH_TEST); gl.bindFramebuffer(gl.FRAMEBUFFER, T.fs); if (meta) gl.scissor(da, 0, a - da, h);
    if (passata > 0) { gl.enable(gl.BLEND); gl.blendEquation(gl.FUNC_ADD); gl.blendFunc(gl.CONSTANT_ALPHA, gl.ONE_MINUS_CONSTANT_ALPHA); gl.blendColor(0, 0, 0, 1 / (passata + 1)); }
    usa(pi, { ...comuni, u_dim: [w, h], u_zp: zp, u_svela: V.svela, u_meta: meta ? 1 : 0, u_piatto: V.piatto || [0, 0, 0, 0], u_jit: j, u_cornice: ritaglio });
    lega(pi, 'u_c', 0, img); lega(pi, 'u_z', 1, T.z); lega(pi, 'u_foglio', 2, T.p); lega(pi, 'u_medio', 3, buio.m); lega(pi, 'u_buio', 4, buio.t, buio.sc); stendi();
  }
  gl.disable(gl.BLEND); gl.disable(gl.SCISSOR_TEST); if (muove && passata < quante - 1) return;
  sulVideo(T.s, muove && quante < 4 ? 1 : 0, W, H);
  for (let i = 0; i < 11; i++) gl.bindSampler(i, null);
}
const MAT = new Float32Array(128); MATERIALI.forEach((m, i) => MAT.set(m, i * 8));
const QUA = new Float32Array(192); VERE.forEach((m, i) => QUA.set(m, i * 12));
const cornice = () => { const p = larga < 600 || alta < 520, m = p ? 12 : 30, su = $('#testa').offsetHeight, giu = $('#margine').offsetHeight || m; return [m, su, larga - m, alta - giu]; };
const MINIMO = DEBOLE ? .4 : tatto ? .45 : .5; let orologio = null, domanda = null, misure = [], giri = LEGGERO ? 1 : 2, ogni = 1, cadenza = 16.7;
function mentreGira() {
  if (domanda?.chiusa && gl.getQueryParameter(domanda.q, gl.QUERY_RESULT_AVAILABLE)) {
    const t = gl.getQueryParameter(domanda.q, gl.QUERY_RESULT) / 1e6 / domanda.n, buona = !gl.getParameter(orologio.GPU_DISJOINT_EXT) && t > 0 && domanda.a === tela.width * qualita; gl.deleteQuery(domanda.q); domanda = null;
    if (buona) { misure.push(t); if (misure.length > 5) misure.shift(); if (misure.length > 2) regola([...misure].sort((a, b) => a - b)[misure.length >> 1]); }
  }
  const n = mezzaPrec ? giri : 1, mia = orologio && !domanda; if (mia) { domanda = { q: gl.createQuery(), n, a: tela.width * qualita, chiusa: false }; gl.beginQuery(orologio.TIME_ELAPSED_EXT, domanda.q); }
  for (let k = 0; k < n; k++) disegna(true, k, n);
  if (mia) { gl.endQuery(orologio.TIME_ELAPSED_EXT); domanda.chiusa = true; }
}
function regola(t) {
  if (t > 12 && qualita > MINIMO) { qualita = Math.max(MINIMO, qualita * Math.max(.6, Math.sqrt(9 / t))); giri = 1; misure = []; }
  else { if (t > 14) ogni = 2; giri = Math.max(1, Math.min(4, Math.floor(Math.min(8, cadenza * .85) / t))); }
}
const moto = { wx: 0, wy: 0, wz: 0, anim: null, perno: null, passa: null, via: null }; let sparito = false;
function togli() { if (!attuale || sparito) return; sparito = true; dita.clear(); gesto = null; document.body.classList.remove('preso'); moto.anim = null; moto.wx = moto.wy = moto.wz = 0; moto.via = { da: V.svela }; tocca(); }
function gira(dx, dy, dz, a) { V.R = raddrizza(per(giro(dx, dy, dz, a), V.R)); }
function dove(p) {
  const o = attuale, v = applica(V.R, p[0] - o.centro[0], p[1] - o.centro[1], p[2] - o.centro[2]), D = o.raggio * 4.6, k = scala() * V.zoom * D / (D - v[2]);
  return [area.x + V.x + v[0] * k, area.y + V.y - v[1] * k];
}
function ruota(fa) {
  const p = moto.perno, k = p ? Math.min(1, Math.max(0, (V.zoom - 1.15) / .9)) : 0, a = k ? dove(p) : null; fa();
  if (k) { const b = dove(p); V.x += (a[0] - b[0]) * k; V.y += (a[1] - b[1]) * k; limita(); }
}
function limita() {
  V.zoom = Math.min(attuale.scheda.vicino || 14, Math.max(.55, V.zoom));
  const r = scala() * V.zoom * attuale.raggio * .92, lx = r + area.w * .08, ly = r + area.h * .08;
  V.x = Math.min(lx, Math.max(-lx, V.x)); V.y = Math.min(ly, Math.max(-ly, V.y));
}
function ingrandisci(k, x, y) {
  const z = V.zoom, n = Math.min(attuale.scheda.vicino || 14, Math.max(.55, z * k)), f = n / z;
  V.x = x - area.x - (x - area.x - V.x) * f; V.y = y - area.y - (y - area.y - V.y) * f; V.zoom = n; limita(); tocca();
}
function vai(R, ms = 620, zoom = 1, x = 0, y = 0) {
  moto.wx = moto.wy = moto.wz = 0; const [ax, ay, az, a] = asseAngolo(per(R, volta(V.R)));
  moto.anim = { t0: 0, ms: calmo ? 1 : ms, R0: V.R, R, ax, ay, az, a, z0: V.zoom, z1: zoom, x0: V.x, x1: x, y0: V.y, y1: y }; tocca();
}
const casa = () => vai(V.casa, 620, 1, V.cx, V.cy);
const tocca = () => { sporco = true; sveglia(); };
const sveglia = () => { if (!attivo && attuale) { attivo = true; prima = 0; requestAnimationFrame(passo); } };
let lenti = 0;
function passo(t) {
  if (!attuale?.g || !buio) { attivo = false; return; }
  const dt = prima ? Math.min(t - prima, 60) : 16.7, vero = prima ? t - prima : 0; prima = t; let muove = false;
  const m = moto.anim;
  if (m) {
    if (!m.t0) m.t0 = t; const k = Math.min(1, (t - m.t0) / m.ms), e = 1 - Math.pow(1 - k, 3.2);
    V.R = k >= 1 ? m.R.slice() : raddrizza(per(giro(m.ax, m.ay, m.az, m.a * e), m.R0));
    V.zoom = Math.exp(Math.log(m.z0) + (Math.log(m.z1) - Math.log(m.z0)) * e); V.x = m.x0 + (m.x1 - m.x0) * e; V.y = m.y0 + (m.y1 - m.y0) * e;
    if (m.svela) V.svela = Math.min(1, (t - m.t0) / 420);
    if (k >= 1) { moto.anim = null; V.svela = 1; } muove = true;
  } else if (!dita.size && (moto.wx || moto.wy || moto.wz)) {
    const v = Math.hypot(moto.wx, moto.wy, moto.wz), f = Math.exp(-dt / 330);
    if (v < .00006) moto.wx = moto.wy = moto.wz = 0;
    else { ruota(() => gira(moto.wx, moto.wy, moto.wz, v * dt)); moto.wx *= f; moto.wy *= f; moto.wz *= f; muove = true; }
  }
  if (moto.via) { const a = moto.via; if (!a.t0) a.t0 = t; const k = Math.min(1, (t - a.t0) / (calmo ? 1 : 240)); V.svela = a.da * (1 - k); if (k >= 1) moto.via = null; muove = true; }
  const p = moto.passa;
  if (p) { if (!p.t0) p.t0 = t + (p.dopo || 0); const k = Math.min(1, Math.max(0, (t - p.t0) / p.ms)), e = k * k * (3 - 2 * k); V.inciso = p.da + (p.a - p.da) * e; if (k >= 1) moto.passa = null; muove = true; }
  if (tasti.size) { const k = dt * .0021; let x = 0, y = 0; for (const s of tasti) { if (s === 'ArrowLeft') y -= 1; if (s === 'ArrowRight') y += 1; if (s === 'ArrowUp') x -= 1; if (s === 'ArrowDown') x += 1; } if (x || y) { ruota(() => gira(x, y, 0, k * Math.hypot(x, y))); muove = true; } }
  if (sporco || muove) {
    mentreGira(); racconta(); fermi = 0; sporco = false;
    if (vero > 2.5 && vero < cadenza) cadenza = vero;
    if (vero > 0 && misure.length < 3) {
      if (vero > 27) lenti++; else if (vero < 18.5) lenti = Math.max(0, lenti - 1);
      if (lenti > 5) { lenti = 0; if (giri > 1) giri = 1; else if (qualita > MINIMO) qualita = Math.max(MINIMO, qualita * .82); else ogni = Math.min(3, ogni + 1); }
    }
  } else if (mezzaPrec && fermi < FERMI && !window.VISORE.mosso) { disegna(false, fermi++); if (fermi === FERMI) { document.documentElement.dataset.fermo = '1'; chiedi([...perTipo('D'), ...perTipo('R')]); } }
  else { attivo = false; return; }
  if (fermi < FERMI) delete document.documentElement.dataset.fermo;
  requestAnimationFrame(passo);
}
let copia = null;
function racconta() { if (OSPITE && attuale && !sparito) di({ tipo: 'vista', id: attuale.scheda.id, R: V.R, zoom: V.zoom, x: (V.x - V.cx) / scala(), y: (V.y - V.cy) / scala(), inciso: moto.passa ? moto.passa.a : V.inciso }); }
function segui(d, ms = 0) {
  copia = d; if (!attuale?.g || sparito || attuale.scheda.id !== d.id) return;
  const x = V.cx + d.x * scala(), y = V.cy + d.y * scala();
  if (ms) vai(d.R, ms, d.zoom, x, y); else if (!moto.anim?.svela) { moto.anim = null; Object.assign(V, { R: d.R, zoom: d.zoom, x, y }); }
  const ora = moto.passa ? moto.passa.a : V.inciso; if (Math.abs(ora - d.inciso) > .01) moto.passa = { da: V.inciso, a: d.inciso, ms: 900 }; tocca();
}
function indica(p) {
  const c = document.createElement('i'), t0 = performance.now(); c.className = 'segno'; document.querySelectorAll('.segno').forEach(s => s.remove()); document.body.append(c);
  const muovi = () => { if (!attuale || performance.now() - t0 > 3200) return c.remove(); const [x, y] = dove(p); c.style.transform = `translate(${x}px, ${y}px)`; requestAnimationFrame(muovi); }; muovi();
}
if (OSPITE || FINESTRA) addEventListener('message', e => {
  const d = e.data; if (e.source !== window.parent || !d) return;
  if (d.tipo === 'mostra' && cerca(d.id)) { copia = d.vista || null; if (d.id !== voluto) mostra(d.id); }
  else if (d.tipo === 'vista') segui(d); else if (d.tipo === 'segno') indica(d.p); else if (d.tipo === 'racconta') racconta();
});
const dita = new Map(), tasti = new Set(); let gesto = null, colpo = { t: 0, x: 0, y: 0 }, spinta = [], unSolo = 0;
function cercaPerno(x, y) { if (V.zoom < 1.2) moto.perno = null; else moto.perno = puntoSotto(x, y) || moto.perno; }
function puntoSotto(x, y) {
  const o = attuale, D = o.raggio * 4.6, S = scala() * V.zoom; let best = null, bz = -1e9;
  const m = o.punti, R = V.R, c = o.centro, X = x - area.x - V.x, Y = -(y - area.y - V.y), rr = 26 * 26;
  for (let k = 0; k < m.length; k += 3) {
    const a = m[k] - c[0], d = m[k + 1] - c[1], e = m[k + 2] - c[2], z = R[6] * a + R[7] * d + R[8] * e; if (z < bz) continue;
    const s = S * D / (D - z), u = (R[0] * a + R[1] * d + R[2] * e) * s - X, v = (R[3] * a + R[4] * d + R[5] * e) * s - Y;
    if (u * u + v * v < rr) { bz = z; best = [m[k], m[k + 1], m[k + 2]]; }
  }
  return best;
}
const raggioGiro = () => Math.min(460, Math.max(130, scala() * attuale.raggio * .62)) * (1 + .28 * Math.log2(Math.max(1, V.zoom)));
const sposta = e => { const r = tela.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
tela.addEventListener('pointerdown', e => {
  if (!attuale || sparito || dita.size >= 2) return;
  const [x, y] = sposta(e); tela.setPointerCapture(e.pointerId); moto.anim = null; V.svela = 1; moto.wx = moto.wy = moto.wz = 0;
  dita.set(e.pointerId, { x, y, x0: x, y0: y, t: e.timeStamp }); spinta = [];
  gesto = dita.size === 2 ? 'due' : e.button === 2 || e.button === 1 || e.shiftKey ? 'sposta' : 'gira';
  if (gesto === 'gira') cercaPerno(x, y);
  document.body.classList.add('preso'); e.preventDefault(); via();
});
tela.addEventListener('pointermove', e => {
  const d = dita.get(e.pointerId); if (!d) return;
  const ev = e.getCoalescedEvents?.().length ? e.getCoalescedEvents().at(-1) : e, [x, y] = sposta(ev), dx = x - d.x, dy = y - d.y;
  if (gesto === 'due' && dita.size === 2) {
    const [a, b] = [...dita.values()], altro = a === d ? b : a, l0 = Math.hypot(d.x - altro.x, d.y - altro.y), l1 = Math.hypot(x - altro.x, y - altro.y);
    const a0 = Math.atan2(d.y - altro.y, d.x - altro.x), a1 = Math.atan2(y - altro.y, x - altro.x); let da = a1 - a0; if (da > Math.PI) da -= 2 * Math.PI; if (da < -Math.PI) da += 2 * Math.PI;
    const mx = (x + altro.x) / 2, my = (y + altro.y) / 2;
    V.x += dx / 2; V.y += dy / 2;
    if (l0 > 12) ingrandisci(l1 / l0, mx, my);
    if (Math.abs(da) < .5) { const ox = V.x + area.x - mx, oy = V.y + area.y - my, c = Math.cos(da), s = Math.sin(da); gira(0, 0, 1, -da); V.x = mx - area.x + ox * c - oy * s; V.y = my - area.y + ox * s + oy * c; }
    limita();
  } else if (gesto === 'sposta') { V.x += dx; V.y += dy; limita(); }
  else if (gesto === 'gira') {
    const l = Math.hypot(dx, dy); if (l) { const a = l / raggioGiro(); ruota(() => gira(dy, dx, 0, a)); spinta.push({ t: ev.timeStamp, dx, dy }); while (spinta.length && ev.timeStamp - spinta[0].t > 90) spinta.shift(); }
  }
  d.x = x; d.y = y; tocca(); e.preventDefault();
});
function molla(e) {
  const d = dita.get(e.pointerId); if (!d) return; dita.delete(e.pointerId);
  if (gesto === 'due') { gesto = dita.size ? 'gira' : null; spinta = []; if (dita.size) { const r = [...dita.values()][0]; r.t = -1e9; } }
  else if (e.type === 'pointerup') {
    const fermo = Math.hypot(d.x - d.x0, d.y - d.y0) < 9 && e.timeStamp - d.t < 320;
    if (gesto === 'gira' && fermo) {
      if (e.timeStamp - colpo.t < 360 && Math.hypot(d.x - colpo.x, d.y - colpo.y) < 34) { colpo.t = 0; clearTimeout(unSolo); doppio(d.x, d.y); }
      else { colpo = { t: e.timeStamp, x: d.x, y: d.y }; if (OSPITE) { const p = puntoSotto(d.x, d.y); clearTimeout(unSolo); if (p) unSolo = setTimeout(() => di({ tipo: 'segno', p }), 370); } }
    } else if (gesto === 'gira' && spinta.length > 1 && !calmo) {
      const s = spinta.filter(p => e.timeStamp - p.t < 90), tt = Math.max(24, e.timeStamp - (s[0]?.t ?? e.timeStamp)); let x = 0, y = 0; for (const p of s) { x += p.dx; y += p.dy; }
      const k = 1 / (tt * raggioGiro()); moto.wx = y * k; moto.wy = x * k; const v = Math.hypot(moto.wx, moto.wy), mx = .011; if (v > mx) { moto.wx *= mx / v; moto.wy *= mx / v; } if (v < .0004) moto.wx = moto.wy = 0;
    }
  }
  if (!dita.size) { gesto = null; document.body.classList.remove('preso'); } tocca();
}
for (const k of ['pointerup', 'pointercancel', 'lostpointercapture']) tela.addEventListener(k, molla);
const alCasa = () => { const [, , , a] = asseAngolo(per(V.casa, volta(V.R))); return a < .02 && Math.abs(V.zoom - 1) < .02 && Math.hypot(V.x - V.cx, V.y - V.cy) < 3; };
function doppio(x, y) { if (alCasa()) { const k = 2.6; vai(V.R, 420, k, V.x + (area.x + V.x - x) * (k - 1), V.y + (area.y + V.y - y) * (k - 1)); } else casa(); }
tela.addEventListener('contextmenu', e => e.preventDefault());
tela.addEventListener('wheel', e => { e.preventDefault(); if (!attuale || sparito) return; moto.anim = null; V.svela = 1; const [x, y] = sposta(e), d = e.deltaY * (e.deltaMode === 1 ? 32 : e.deltaMode === 2 ? 400 : 1); ingrandisci(Math.exp(-Math.max(-240, Math.min(240, d)) * (e.ctrlKey ? .010 : .0016)), x, y); via(); }, { passive: false });
for (const k of ['gesturestart', 'gesturechange']) document.addEventListener(k, e => e.preventDefault());
addEventListener('keydown', e => {
  if (e.key === 'Escape') return di({ tipo: 'chiudi' }); if (/^(INPUT|TEXTAREA)$/.test(e.target.tagName)) return;
  if (!attuale || sparito || e.ctrlKey || e.metaKey || e.altKey) return;
  if (e.key.startsWith('Arrow')) { tasti.add(e.key); moto.anim = null; moto.perno = null; sveglia(); via(); }
  else if (e.key === '+' || e.key === '=') ingrandisci(1.18, area.x, area.y); else if (e.key === '-') ingrandisci(1 / 1.18, area.x, area.y);
  else if (e.key === '0' || e.key === 'Home') casa(); else if (e.key === 'd' || e.key === 'D') cambiaVeste(); else return; e.preventDefault();
});
addEventListener('keyup', e => { tasti.delete(e.key); tocca(); }); addEventListener('blur', () => tasti.clear());
let indizio = 0; const via = () => { if (indizio < 2 && indizio) { indizio = 2; $('#aiuto').classList.add('via'); } };
const riempi = (nome, k) => { if (nome !== voluto) return; PORTALE?.arriva(k); document.body.classList.toggle('conta', k > 0); $('#attesa').style.setProperty('--k', k); };
async function aPezzi(url, signal, conta, chiave, stretto) {
  const r = await fetch(url, { signal }); if (!r.ok || !r.body) throw new Error('manca ' + url);
  const l = r.body.getReader(), p = []; for (;;) { const { done, value } = await l.read(); if (done) return chiave ? PORTALE.apri(new Blob(p), chiave, stretto) : new Blob(p); p.push(value); conta(value.length); }
}
const cartella = () => LEGGERO && !PORTALE ? 'leggeri/' : 'dati/';
async function scarica(nome, signal) {
  const intero = cerca(nome), e = LEGGERO && intero.leggero || intero, tutto = e.peso * 1e6; let n = 0; const conta = b => riempi(nome, Math.min(1, (n += b) / tutto));
  const [forma, ...colori] = await Promise.all([aPezzi(e.forma || cartella() + nome + '.js', signal, conta, intero.chiave, true), ...Object.values(e.colori || {}).map(u => aPezzi(u, signal, conta, intero.chiave))]);
  const t = await forma.text(), o = JSON.parse(t.slice(t.indexOf('{'), t.lastIndexOf('}') + 1)); Object.keys(e.colori || {}).forEach((k, i) => { o[k].dati = colori[i]; });
  return PACCHI[nome] = o;
}
const inCorso = {}, inRete = /^http/.test(location.protocol);
function aspettaPacco(nome) {
  for (const k in inCorso) if (k !== nome) inCorso[k].ferma.abort();
  if (PACCHI[nome]) return Promise.resolve(PACCHI[nome]); if (inCorso[nome]) return inCorso[nome].p;
  const ferma = new AbortController(), p = (inRete ? scarica(nome, ferma.signal).catch(e => { if (ferma.signal.aborted || PORTALE) throw e; return daScript(nome); }) : daScript(nome)).finally(() => { if (inCorso[nome]?.p === p) delete inCorso[nome]; });
  inCorso[nome] = { p, ferma }; return p;
}
const daScript = nome => new Promise((si, no) => { ATTESE[nome] = si; const s = document.createElement('script'); s.src = cartella() + nome + '.js'; s.onerror = () => { delete ATTESE[nome]; s.remove(); no(new Error('manca ' + nome)); }; document.head.append(s); });
const letti = new Map(); let turno = 0;
async function leggi(nome) {
  if (letti.has(nome)) { const o = letti.get(nome); letti.delete(nome); letti.set(nome, o); return o; }
  const t = await aspettaPacco(nome), o = { t, scheda: cerca(nome) };
  const pezzi = await Promise.all(['maglia', 'altA', 'altB', 'luceA', 'luceB'].filter(k => t[k]).map(async k => [k, await gonfia(t[k].dati)]));
  for (const [k, b] of pezzi) { await respiro(); if (k === 'maglia') o.maglia = leggiMaglia(t.maglia, b); else o[k] = { t: t[k], d: (k[0] === 'a' ? leggiAltezze : leggiGrigi)(t[k], b) }; }
  const grande = Math.min(gl.getParameter(gl.MAX_TEXTURE_SIZE), LEGGERO ? 2048 : 4096);
  await Promise.all(['colore', 'pelle', 'materia'].filter(k => t[k]).map(async k => {
    const l = Math.min(t[k].w, k === 'materia' ? grande / 2 : grande), op = { premultiplyAlpha: 'none', colorSpaceConversion: 'none' }; if (l < t[k].w) Object.assign(op, { resizeWidth: l, resizeHeight: l, resizeQuality: 'high' });
    o[k] = await createImageBitmap(t[k].dati instanceof Blob ? t[k].dati : new Blob([daTesto(t[k].dati)], { type: 'image/webp' }), op);
  }));
  Object.assign(o, { lo: t.maglia.lo, dim: t.maglia.dim, centro: t.maglia.centro, raggio: t.maglia.raggio, sagoma: t.maglia.sagoma });
  const u = new Uint16Array(o.maglia.dati), n = o.maglia.n, s = Math.max(1, Math.floor(n / 60000)), p = new Float32Array(Math.ceil(n / s) * 3); const h = o.maglia.P / 2; for (let i = 0, k = 0; i < n; i += s, k += 3) for (let a = 0; a < 3; a++) p[k + a] = o.lo[a] + u[i * h + a] / 65535 * o.dim; o.punti = p;
  o.altro = 0; const b8 = new Uint8Array(o.maglia.dati); for (let i = 15; i < b8.length; i += o.maglia.P) if (b8[i] > 3) { o.altro = 1; break; }
  letti.set(nome, o); return o;
}
function sgombra() {
  for (const [k, o] of letti) { if (letti.size <= (LEGGERO ? 1 : 3)) break; if (o === attuale) continue; for (const c of ['colore', 'pelle', 'materia']) o[c]?.close(); letti.delete(k); }
}
async function mostra(nome, subito, scoperta) {
  const mio = ++turno, s = cerca(nome), mia = () => mio === turno && !gl.isContextLost(); if (!s) return;
  voluto = nome; document.body.classList.remove('conta'); document.body.classList.add('aspetta'); segna(nome); const servono = [...SEMPRE, ...perTipo(tipo(s))]; chiedi(servono);
  avviso(''); const lento = setTimeout(() => { if (mio === turno) togli(); }, 300);
  let o; try { o = await leggi(nome); if (!mia() || !await pronti(servono) || !mia()) return; }
  catch (e) { if (mio !== turno) return; document.body.classList.remove('aspetta', 'conta'); togli(); avviso(inRete ? 'Questo oggetto non è arrivato. Controllate la connessione e toccatelo di nuovo.' : 'Questo oggetto non si apre. Ricaricate la pagina.'); PORTALE?.pronto(); throw e; }
  finally { clearTimeout(lento); }
  document.body.classList.remove('conta'); if (!buio) basi();
  if (attuale && attuale !== o) { butta(attuale.g); attuale.g = null; }
  if (!o.g) o.g = carica(o);
  attuale = o; sgombra(); avviso(''); buio.R = null; misure = [];
  inquadra(); V.R = V.casa.slice(); V.zoom = 1; V.x = V.cx; V.y = V.cy; V.svela = 0; sparito = false; moto.anim = moto.via = null; moto.wx = moto.wy = moto.wz = 0; moto.perno = null;
  const primo = !indizio, esce = (primo || scoperta) && !subito && !calmo; if (primo) indizio = 1; if (esce) { V.inciso = 1; moto.passa = null; segnaVeste(0); }
  const v = V.inciso; if (esce) V.inciso = .5; disegna(true, 0, 2); V.inciso = v; await finito(); if (!mia() || attuale !== o) return;
  const aspetta = PORTALE?.pronto() || 0; di({ tipo: 'acceso', id: nome });
  document.body.classList.remove('aspetta'); if (primo) setTimeout(via, 9000); prima = 0;
  if (calmo || subito || dita.size) { V.svela = 1; tocca(); }
  else if (esce) { vai(V.casa, 500, 1, V.cx, V.cy); moto.anim.svela = true; moto.passa = { da: 1, a: 0, ms: 1500, dopo: 900 + aspetta }; }
  else { V.R = per(giro(.35, 1, 0, -1.15), V.casa); vai(V.casa, 1250, 1, V.cx, V.cy); moto.anim.svela = true; }
  if (FINESTRA && copia?.id === nome) segui(copia, 900);
}
function segna(nome) {
  const s = cerca(nome), t = $('#titolo'); t.innerHTML = window.TITOLI?.[nome] || ''; if (!t.firstChild) t.textContent = s.nome; t.setAttribute('aria-label', s.nome); tela.setAttribute('aria-label', s.nome + ', da girare'); document.title = 'Andate · ' + s.nome;
  for (const b of $('#fila').children) { const si = b.dataset.id === nome; b.setAttribute('aria-pressed', si); if (si) b.scrollIntoView({ block: 'nearest', inline: 'center', behavior: calmo ? 'auto' : 'smooth' }); }
}
function cambiaVeste() {
  if (!attuale) return; const a = $('#veste').getAttribute('aria-pressed') === 'true' ? 0 : 1; via(); segnaVeste(a);
  if (calmo) { V.inciso = a; moto.passa = null; tocca(); } else { moto.passa = { da: V.inciso, a, ms: 900 }; tocca(); }
}
function segnaVeste(a) { const b = $('#veste'), t = a ? 'Guardalo vero' : 'Guardalo disegnato'; b.setAttribute('aria-pressed', !!a); b.title = t; b.setAttribute('aria-label', t); }
const avviso = t => { const a = $('#avviso'); a.textContent = t; a.hidden = !t; };
const daIndirizzo = () => { if (PORTALE) return null; let h = location.hash.slice(1); try { h = decodeURIComponent(h); } catch {} return cerca(h) ? h : null; };
function bottone(e) {
  const f = $('#fila'), b = document.createElement('button'), i = new Image(); b.type = 'button'; b.dataset.id = e.id; b.title = e.nome; b.setAttribute('aria-label', e.nome);
  i.src = e.figurina || 'figurine/' + e.id + '.webp'; i.alt = ''; i.draggable = false; b.append(i); if (e.titolo) (window.TITOLI ||= {})[e.id] = e.titolo;
  b.onclick = () => { if (voluto === e.id && attuale?.scheda === e && !sparito) return casa(); if (!PORTALE) history.replaceState(null, '', '#' + e.id); mostra(e.id).catch(() => {}); }; f.insertBefore(b, f.querySelector('.altro'));
}
function aggiungi(schede) { for (const e of schede) if (!cerca(e.id)) { ELENCO.push(e); bottone(e); } }
function avvia() {
  const f = $('#fila');
  ELENCO.forEach(bottone);
  if (ELENCO.length < 2 && !PORTALE) f.classList.add('sola');
  $('#casa').onclick = () => attuale && !sparito && casa(); $('#veste').onclick = cambiaVeste;
  $('#aiuto').textContent = tatto ? 'Trascina per girarlo · due dita per ingrandire' : 'Trascina per girarlo · rotellina per ingrandire · doppio clic per rimetterlo a posto';
  if (!accendi()) { document.body.classList.add('spento'); return avviso('Questo browser non riesce a mostrare gli oggetti in 3D. Provate con Chrome aggiornato.'); }
  tela.addEventListener('webglcontextlost', e => { e.preventDefault(); attivo = false; if (attuale) attuale.g = null; });
  tela.addEventListener('webglcontextrestored', async () => {
    accendi(); const v = attuale?.scheda.id === voluto ? { R: V.R, zoom: V.zoom, x: V.x, y: V.y } : null; await mostra(voluto, true); if (v && attuale?.scheda.id === voluto) { Object.assign(V, v); tocca(); }
  });
  chiedi(SEMPRE); new ResizeObserver(misura).observe(tela); addEventListener('resize', misura); misura();
  addEventListener('hashchange', () => { const n = daIndirizzo(); if (n && n !== attuale?.scheda.id) mostra(n); });
  if (PORTALE) return true; if (OSPITE || FINESTRA) { di({ tipo: 'pronto' }); if (!daIndirizzo()) return; }
  mostra(daIndirizzo() || ELENCO[0].id);
}
window.VISORE = { disegnato: 0, SCHEDA, DEBOLE, LEGGERO, aggiungi, sparito: () => sparito, V, moto, posa, vai, casa, mostra, tocca, ingrandisci, MATERIALI, MAT, VERE, QUA, stato: () => ({ attivo, fermi, qualita: +qualita.toFixed(2), giri, ogni, cadenza: +cadenza.toFixed(1), costo: +([...misure].sort((a, b) => a - b)[misure.length >> 1] || 0).toFixed(2), nome: attuale?.scheda.id, n: attuale?.maglia.n, w: T.w, h: T.h }), imposta(su, gi, ro, z = 1, x = V.cx, y = V.cy) { moto.anim = moto.passa = null; V.inciso = this.disegnato; moto.wx = moto.wy = 0; V.R = posa(su, gi, ro); V.zoom = z; V.x = x; V.y = y; V.svela = 1; tocca(); },
  quadro: () => { const c = cornice(); return [c[0], c[1], c[2] - c[0], c[3] - c[1]]; },
  mira(su, gi, ro, z, ...p) { this.imposta(su, gi, ro, z, 0, 0); const [x, y] = dove(p); V.x = area.x - x; V.y = area.y - y; tocca(); } };
avvia();
})();
