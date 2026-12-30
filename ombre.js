
const OMBRE = (() => {
  const INIZIO = `#version 300 es
precision highp float; precision highp int; precision highp sampler2D; precision highp sampler2DShadow; precision highp usampler2D;
`;
  const COMUNE = `
const vec3 CARTA = vec3(241., 232., 212.) / 255., INCHIOSTRO = vec3(27., 21., 18.) / 255., ROSSO = vec3(176., 34., 28.) / 255.;
const vec3 ORO_S = vec3(158., 105., 24.) / 255., ORO_M = vec3(211., 162., 56.) / 255., ORO_C = vec3(248., 222., 142.) / 255.;
uint mescola(uint x) { x ^= x >> 16; x *= 0x7feb352dU; x ^= x >> 15; x *= 0x846ca68bU; x ^= x >> 16; return x; }
float caso(int n) { return float(mescola(uint(n)) & 0xffffU) / 65535.; }
float caso3(ivec3 p) { return float(mescola(uint(p.x) * 73856093U ^ uint(p.y) * 19349663U ^ uint(p.z) * 83492791U) & 0xffffU) / 65535.; }
float rumore(vec3 p) {
  vec3 i = floor(p), f = p - i; f = f * f * (3. - 2. * f); ivec3 q = ivec3(i);
  vec4 a = vec4(caso3(q), caso3(q + ivec3(1, 0, 0)), caso3(q + ivec3(0, 1, 0)), caso3(q + ivec3(1, 1, 0)));
  q.z += 1;
  vec4 b = vec4(caso3(q), caso3(q + ivec3(1, 0, 0)), caso3(q + ivec3(0, 1, 0)), caso3(q + ivec3(1, 1, 0)));
  vec4 c = mix(a, b, f.z);
  return mix(mix(c.x, c.y, f.x), mix(c.z, c.w, f.x), f.y) * 2. - 1.;
}
`;
  const LINEE = `
uniform float u_px;
uniform float u_aa;
const float FINO = 1. / 4096.;
float copre(float d, float w) { return clamp((min(d + .5 * u_aa, .5 * w) - max(d - .5 * u_aa, -.5 * w)) / u_aa, 0., 1.); }
float linee(float c, float a, vec2 gc, vec2 ga, vec2 gl, float t, float passo, int seme) {
  if (t < .012) return 0.;
  float m = max(length(gc), 1e-7), ml = max(length(gl), 1e-7);
  float P = passo * u_px, q = log2(P * ml / FINO), k = floor(q), f = q - k;
  float s = FINO * exp2(k), x = c / s, n = floor(x + .5);
  int ni = int(n), id = ni * (1 << int(clamp(k, 0., 30.)));
  float p = min(s / m, 1.7 * s / ml);
  float v = 1. - smoothstep(.20, .92, f);
  float w = 2. * p * t / (1. + v);
  if ((ni & 1) != 0) w *= v;
  float r = caso(id + seme);
  w *= .90 + .20 * r;
  float d = abs(x - n - (caso(id + seme + 917) - .5) * .13) * p;
  float mi = .95 * u_px, D = min(w / mi, 1.);
  if (D < .995) {
    vec2 tg = vec2(-gc.y, gc.x) / m;
    float g = max(abs(dot(ga, tg)), 1e-7);
    float q2 = log2(26. * u_px * g / FINO), k2 = floor(q2), f2 = q2 - k2, s2 = FINO * exp2(k2);
    float y = a / s2 + r * 4096. / s2 * 8., j = floor(y + .5);
    float v2 = 1. - smoothstep(.20, .92, f2);
    float vu = 2. * (1. - D) * s2 / (1. + v2);
    if ((int(j) & 1) != 0) vu *= v2;
    float dg = (abs(y - j) * s2 - .5 * vu) / g;
    w = mi * mix(smoothstep(-.6, 5., dg / u_px), 1., smoothstep(.93, .995, D)) * smoothstep(0., .10, D);
  }
  return copre(d, w);
}
`;
  const vertice = INIZIO + `
layout(location = 0) in vec3 a_p; layout(location = 1) in vec2 a_n; layout(location = 2) in vec4 a_d; layout(location = 3) in vec2 a_h; layout(location = 4) in vec2 a_u;
uniform vec3 u_lo, u_ce; uniform float u_dim, u_D, u_fine; uniform mat3 u_R; uniform vec4 u_A; uniform vec2 u_Z;
out vec3 v_p, v_n, v_o; out vec3 v_d; out vec2 v_h; out vec2 v_u; flat out int v_m;
void main() {
  vec3 o = u_lo + a_p * u_dim;
  vec3 n = vec3(a_n, 1. - abs(a_n.x) - abs(a_n.y));
  if (n.z < 0.) n.xy = (1. - abs(n.yx)) * vec2(n.x >= 0. ? 1. : -1., n.y >= 0. ? 1. : -1.);
  v_o = o; v_p = u_R * (o - u_ce); v_n = u_R * normalize(n);
  v_d = vec3(a_d.x, a_d.y * 2. - 1., a_d.z * 2. - 1.); v_m = int(a_d.w * 255. + .5); v_h = a_h; v_u = a_u;
  float w = u_D - v_p.z;
  gl_Position = vec4(u_A.xy * v_p.xy + u_A.zw * w, u_Z.x * w + u_Z.y, w);
  if (v_m == 15 && u_fine > .15) gl_Position = vec4(0., 0., 2., 1.);
}`;
  const verticeOmbra = INIZIO + `
layout(location = 0) in vec3 a_p; layout(location = 2) in vec4 a_d;
uniform vec3 u_lo, u_ce; uniform float u_dim, u_Rb; uniform mat3 u_R, u_Lb;
void main() { vec3 p = u_Lb * (u_R * (u_lo + a_p * u_dim - u_ce)) / u_Rb; gl_Position = int(a_d.w * 255. + .5) == 15 ? vec4(0., 0., 2., 1.) : vec4(p.xy, -p.z, 1.); }`;
  const frammentoOmbra = INIZIO + `void main() {}`;
  const VERA = `
uniform sampler2D u_usura, u_sA, u_sB; uniform float u_mm;
vec3 lin(vec3 c) { return pow(c, vec3(2.2)); }
const mat3 GIRA = mat3(.36, -.80, .48, .48, .60, .64, -.80, 0., .60);
float gradino(float t) { t = clamp(t * .5 + .5, 0., 1.); return t * t * (3. - 2. * t); }
float finestra(vec3 r, vec3 c, vec3 x, vec3 y, vec2 m, float s) {
  float z = dot(r, c); if (z < .03) return 0.;
  vec2 p = vec2(dot(r, x), dot(r, y)) / z;
  vec2 e = vec2(gradino((m.x - p.x) / s) - gradino((-m.x - p.x) / s), gradino((m.y - p.y) / s) - gradino((-m.y - p.y) / s));
  return e.x * e.y * smoothstep(.03, .35, z);
}
vec3 intorno(vec3 r, float ro, float sh) {
  float s = .06 + ro * 1.15;
  vec3 c = mix(vec3(.105, .088, .070), vec3(.250, .245, .235), smoothstep(-.75 - ro, .85 + ro, r.y));
  c += vec3(.27, .258, .238) * smoothstep(.30 - ro, 1., r.z);
  c = mix(c, mix(vec3(.100, .088, .072), vec3(.270, .240, .195), clamp(dot(r.xy, u_L.xy) * .8 + .5, 0., 1.)), smoothstep(.22 + ro * .5, -.62 - ro * .3, r.z));
  vec3 x = u_Lb[0], y = u_Lb[1]; x = vec3(u_Lb[0][0], u_Lb[1][0], u_Lb[2][0]); y = vec3(u_Lb[0][1], u_Lb[1][1], u_Lb[2][1]);
  c += vec3(1., .955, .87) * 6.2 * finestra(r, u_L, x, y, vec2(.44, .56), s) * mix(.10, 1., sh);
  c += vec3(.90, .95, 1.) * 1.55 * finestra(r, vec3(.8339, .0596, .5487), vec3(-.5496, 0., .8354), vec3(-.0498, .9982, -.0327), vec2(.17, .95), s);
  c += vec3(1., .97, .92) * 1.10 * finestra(r, vec3(.1207, .9091, .3989), vec3(.9570, 0., -.2896), vec3(-.2636, .4166, -.8700), vec2(.8, .20), s);
  return c;
}
vec3 diffusa(vec3 n) {
  vec3 c = mix(vec3(.150, .128, .100), vec3(.300, .295, .285), n.y * .5 + .5);
  c += vec3(.15, .145, .135) * max(n.z, 0.) + vec3(.26, .22, .16) * max(-n.z, 0.);
  c += vec3(.26, .27, .285) * max(dot(n, vec3(.8339, .0596, .5487)), 0.);
  return c;
}
vec3 pellicola(vec3 x) { x *= 1.14; return clamp((x * (2.51 * x + .03)) / (x * (2.43 * x + .59) + .14), 0., 1.); }
vec4 strofina(vec3 o, vec3 no, float k) {
  vec3 a = pow(abs(no), vec3(5.)); a /= a.x + a.y + a.z; const mat2 S = mat2(.848, .530, -.530, .848);
  vec4 X = texture(u_usura, S * o.zy * k), Y = texture(u_usura, S * o.xz * k + .37), Z = texture(u_usura, S * o.xy * k + .71);
  vec2 x = (X.xy - .5) * S, y = (Y.xy - .5) * S, z = (Z.xy - .5) * S;
  vec3 g = vec3(0., x.y, x.x) * a.x + vec3(y.x, 0., y.y) * a.y + vec3(z.x, z.y, 0.) * a.z;
  return vec4(g * 2., dot(vec3(X.z, Y.z, Z.z), a));
}
`;
  const OMBRA = `
float ombra(vec3 p, vec3 n) {
  float s = sqrt(max(1. - pow(dot(n, u_L), 2.), 0.));
  vec3 q = u_Lo * (p + n * u_Rb * u_texel * (1.2 + 3.2 * s)) / u_Rb;
  q = vec3(q.xy, -q.z) * .5 + .5; q.z -= .00035;
  float r = u_texel * u_ombra, b = 0.;
  for (int i = 0; i < 14; i++) {
    float a = float(i) * 2.39996 + u_giro.x, k = sqrt((float(i) + .5) / 14.) * r;
    b += texture(u_buio, vec3(q.xy + vec2(cos(a), sin(a)) * k, q.z));
  }
  return b / 14.;
}
`;
  const RILIEVO = `
uniform sampler2D u_nA, u_nB, u_hA, u_hB; uniform vec4 u_ril;
vec4 morbido(sampler2D t, vec2 u) {
  vec2 d = vec2(textureSize(t, 0)); u = u * d - .5; vec2 f = fract(u), i = u - f;
  vec2 f2 = f * f, f3 = f2 * f, w0 = (1. - f) * (1. - f) * (1. - f) / 6., w1 = (4. - 6. * f2 + 3. * f3) / 6., w3 = f3 / 6., w2 = 1. - w0 - w1 - w3;
  vec2 a = w0 + w1, b = w2 + w3, p = (i - .5 + w1 / a) / d, q = (i + 1.5 + w3 / b) / d;
  return a.y * (a.x * textureLod(t, p, 0.) + b.x * textureLod(t, vec2(q.x, p.y), 0.)) + b.y * (a.x * textureLod(t, vec2(p.x, q.y), 0.) + b.x * textureLod(t, q, 0.));
}
float sopra(vec3 o, float sg) { vec2 t = vec2(o.x * sg, -o.y) / (u_ril.x * u_ril.y) + .5; return o.z * sg - u_ril.z - (v_m == 1 ? textureLod(u_hA, t, 0.).r : textureLod(u_hB, t, 0.).r); }
uniform float u_altro, u_passo; uniform vec4 u_quote;
vec3 sonda(vec3 o, vec3 Vo, float sg) {
  float vz = Vo.z * sg; if (vz < .05) return o;
  if (u_quote.z > 1.) {
    float z = o.z * sg - u_ril.z, lim = u_ril.x * 1.2 / max(length(Vo.xy), .01), a = min((u_quote.y - z) / vz, lim), b = max((u_quote.x - z) / vz, -lim), p = (a - b) / u_quote.z;
    float t = a - p * fract(u_quote.w + caso3(ivec3(gl_FragCoord.xy, 3))), f = sopra(o + Vo * t, sg);
    if (f >= 0.) for (int i = 0; i < 96; i++) {
      float t1 = t - p, f1 = sopra(o + Vo * t1, sg);
      if (f1 < 0.) {
        for (int k = 0; k < 5; k++) { float m = mix(t, t1, clamp(f / (f - f1), .12, .88)), g = sopra(o + Vo * m, sg); if (g < 0.) { t1 = m; f1 = g; } else { t = m; f = g; } }
        vec3 q = o + Vo * mix(t, t1, f / (f - f1)); return length(q.xy) < u_ril.x * 1.004 ? q : o;
      }
      if (t1 < b) return o;
      t = t1; f = f1;
    }
    return o;
  }
  float d = min(u_ril.x * .050, u_ril.x * .026 / max(length(Vo.xy), .04)), t = d, f = sopra(o + Vo * t, sg);
  for (int i = 0; i < 6 && f < 0.; i++) { t += d * .45; f = sopra(o + Vo * t, sg); }
  if (f < 0.) return o;
  float t0 = t, passo = (t + d) / 12.;
  for (int i = 1; i <= 12; i++) {
    float t1 = t0 - passo * float(i), f1 = sopra(o + Vo * t1, sg);
    if (f1 < 0.) {
      for (int k = 0; k < 4; k++) { float m = mix(t, t1, clamp(f / (f - f1), .12, .88)), g = sopra(o + Vo * m, sg); if (g < 0.) { t1 = m; f1 = g; } else { t = m; f = g; } }
      return o + Vo * mix(t, t1, f / (f - f1));
    }
    t = t1; f = f1;
  }
  return o;
}
float ombraRilievo(vec3 o, vec3 Lo, float sg) {
  float f = sopra(o, sg); if (f < 0.) o.z -= f * sg;
  float lz = Lo.z * sg, z = o.z * sg - u_ril.z, q = max(dot(Lo.xy, Lo.xy), 1e-6), b = dot(o.xy, Lo.xy), R = u_ril.x * 1.03;
  float m = (sqrt(max(b * b - q * (dot(o.xy, o.xy) - R * R), 0.)) - b) / q; if (lz > .001) m = min(m, (u_quote.y - z) / lz);
  float c = fract(u_quote.w * 7.31 + caso3(ivec3(gl_FragCoord.xy, 9))), e = u_ril.x * .0004;
  for (int i = 0; i < 26; i++) { float t = (float(i) + c + .3) / 26.; t = m * t * t + e * 2.; if (sopra(o + Lo * t, sg) < -e) return 0.; }
  return 1.;
}
`;
  const STANZA = `
float stanza(vec3 r, float liscio) {
  float a = smoothstep(mix(.30, .72, liscio), mix(1., .97, liscio), dot(r, normalize(u_L + vec3(0., 0., .10))));
  float b = .30 * smoothstep(-.35, 1., r.y);
  float c = .42 * smoothstep(mix(.70, .90, liscio), .985, dot(r, vec3(.878, .110, .466)));
  float d = .14 * smoothstep(.1, 1., r.z), e = .30 * smoothstep(-.25, .95, dot(r, vec3(.800, -.050, .598)));
  return a + b + c + d + e;
}
uint chiudi(vec4 v) { uvec4 u = uvec4(clamp(v, 0., 1.) * 255. + .5); return u.x | u.y << 8 | u.z << 16 | u.w << 24; }
`;
  const ILLUMINA = `
vec3 illumina(vec3 n, vec3 V, float ao, float sh, vec3 f0, vec3 alb, float ro) {
  float nl = max(dot(n, u_L), 0.), nv = max(dot(n, V), .02);
  vec3 r = reflect(-V, n);
  float so = clamp(pow(nv + ao, exp2(-16. * ro - 1.)) - 1. + ao, 0., 1.); so = mix(so, 1., .12);
  vec4 q = ro * vec4(-1., -.0275, -.572, .022) + vec4(1., .0425, 1.04, -.04); float t = min(q.x * q.x, exp2(-9.28 * nv)) * q.x + q.y; vec2 ab = vec2(-1.04, 1.04) * t + q.zw;
  vec3 spec = (f0 * ab.x + ab.y * clamp(f0.g * 25., 0., 1.)) * intorno(r, ro, sh) * so;
  spec *= mix(clamp(f0 * 1.25, 0., 1.), vec3(1.), .35 + .65 * ao);
  vec3 dif = alb * (vec3(1., .950, .855) * 1.78 * nl * sh + diffusa(n) * ao * .86);
  return pow(pellicola(spec + dif), vec3(1. / 2.2));
}
float fibra(vec2 h, float g) { return rumore(vec3((h.y + h.x * .55) / (.055 * g), h.x / (1.5 * g), 2.)) * .6 + rumore(vec3((h.y + h.x * .40) / (.022 * g), h.x / (.8 * g), 7.)) * .4; }
`;
  const DIPINTA = `
float legnetto(vec2 h) { return rumore(vec3(h.x / 5.2, h.y / .17, 3.)) * .55 + rumore(vec3(h.x / 2.6, h.y / .075, 8.)) * .45; }
vec3 dipinta(vec3 n, vec3 no, float ao, vec3 V, float sh, vec3 ma) {
  vec4 b = u_q[v_m * 3 + 1]; vec3 c = lin(texture(u_colore, v_u).rgb); float ro = ma.y;
  vec2 s0 = dFdx(v_h), s1 = dFdy(v_h); float mm = max(length(s0), length(s1));
  bool corda = v_m == 8 || v_m == 4, legno = v_m == 6 || v_m == 14, pelle = v_m == 7 || v_m == 9 || v_m == 13;
  float mt = mm * u_trama;
  bool testa = legno && v_h.x > 3000.;
  if ((corda || legno && !testa) && mt < .20) {
    float g = corda ? 2.6 : 1.; vec2 h = (v_m == 14 ? v_h.yx : v_h) * u_trama, e = vec2(corda ? .03 : .045, 0.);
    float f0 = corda ? fibra(h, g) : legnetto(h), fx = corda ? fibra(h + e, g) : legnetto(h + e * 6.), fy = corda ? fibra(h + e.yx, g) : legnetto(h + e.yx), k = sign(s0.x * s1.y - s1.x * s0.y);
    vec2 d = vec2(fx - f0, fy - f0) * (corda ? .42 : .30); if (v_m == 14) d = d.yx;
    vec3 q0 = dFdx(v_p), q1 = dFdy(v_p), T = normalize((q0 * s1.y - q1 * s0.y) * k + 1e-9), B = normalize((q1 * s0.x - q0 * s1.x) * k + 1e-9);
    float vic = 1. - smoothstep(corda ? .05 : .05, .20, mt);
    if (legno) {
      #define PORO(q) smoothstep(.30, .62, rumore(vec3((q).x / 3.3, (q).y / .125, 5.)))
      float p0 = PORO(h); d.y += (PORO(h + e.yx) - p0) * -.30; c *= 1. - .30 * p0 * vic; ro += .08 * p0 * vic;
    }
    n = normalize(n - (T * d.x + B * d.y) * vic * (1. - ma.z)); no = transpose(u_R) * n; c *= 1. + (corda ? .40 : .26) * f0 * vic; ro += .10 * f0 * vic;
  }
  if ((v_m == 10 || testa) && mt < .30) {
    vec3 q = GIRA * v_o * u_trama * (testa ? 5.2 : 3.1); float vic = 1. - smoothstep(.08, .30, mt);
    #define BUCHI(p) smoothstep(.24, .50, rumore(p) * .62 + rumore((p) * 2.13 + 5.) * .38)
    float b0 = BUCHI(q), e = .14; vec3 g = (vec3(BUCHI(q + vec3(e, 0., 0.)), BUCHI(q + vec3(0., e, 0.)), BUCHI(q + vec3(0., 0., e))) - b0) * GIRA;
    ivec3 a = ivec3(floor(GIRA * v_o * u_trama * 9.)), a2 = ivec3(floor(GIRA * GIRA * v_o * u_trama * 21.));
    float gr0 = caso3(a) - .5, gr2 = caso3(a2) - .5;
    n = normalize(n + u_R * (g - no * dot(g, no)) * (testa ? .40 : .46) * vic + (vec3(caso3(a2 + 7), caso3(a2 + 19), caso3(a2 + 31)) - .5) * .20 * vic); no = transpose(u_R) * n;
    c *= 1. + (gr0 * .20 + gr2 * .24 - b0 * (testa ? .34 : .26)) * vic; if (!testa && caso3(a2 + 53) > .988) { c = mix(c, vec3(.62), .5 * vic); ro = mix(ro, .30, vic); }
  }
  vec4 gr = strofina(v_o * u_mm, no, .155), gf = strofina(v_o * u_mm + 1.7, no, .61), gp = strofina(v_o * u_mm * 3.7 + 5.1, no, .61);
  float vp = 1. - smoothstep(.03, .12, mm);
  vec3 gn = (gr.xyz + gf.xyz * .75 + gp.xyz * (pelle ? 2.2 : .7) * vp) * b.w * u_ruga; n = normalize(n + u_R * (gn - no * dot(gn, no)));
  ro = clamp(ro + (gr.w * .6 + gf.w * .4 - .5) * .16, .10, 1.);
  c *= 1. + (gr.w * .5 + gf.w * .5 - .5) * .22 + (gp.w - .5) * .30 * vp;
  return illumina(n, V, ao, sh, mix(vec3(.04), c, ma.z), c * (1. - ma.z), ro);
}
`;
  const METALLO = `
vec3 vera(vec3 pos, vec3 n, vec3 no, float ao, float inc, vec3 V, float sh) {
  float fb = 0.;
  if (v_m == 4 || v_m == 8) {
    float g = v_m == 4 ? 1. : 4.; vec2 e = vec2(.012 * g, 0.); fb = fibra(v_h, g);
    vec2 d = vec2(fibra(v_h + e, g) - fb, fibra(v_h + e.yx, g) - fb) * .42;
    vec3 q0 = dFdx(v_p), q1 = dFdy(v_p); vec2 s0 = dFdx(v_h), s1 = dFdy(v_h); float k = sign(s0.x * s1.y - s1.x * s0.y);
    vec3 T = normalize((q0 * s1.y - q1 * s0.y) * k + 1e-9), B = normalize((q1 * s0.x - q0 * s1.x) * k + 1e-9);
    float vic = 1. - smoothstep(.010 * g, .045 * g, max(length(s0), length(s1)));
    n = normalize(n - (T * d.x + B * d.y) * vic); no = transpose(u_R) * n; fb *= vic;
  }
  int mt = (v_m == 1 || v_m == 2) && u_ril.w > .5 ? 3 : v_m;
  vec4 a = u_q[mt * 3], b = u_q[mt * 3 + 1], e = u_q[mt * 3 + 2];
  bool ril = v_m == 1 || v_m == 2; vec3 o = pos * u_mm;
  vec3 oa = GIRA * o, ob = GIRA * oa, oc = GIRA * ob;
  float g1 = rumore(oa * .13 + 3.), g2 = rumore(ob * .47 + 11.), g3 = rumore(oc * 1.9 + 5.), mac = g1 * .5 + g2 * .32 + g3 * .18;
  float fondo, lustro;
  if (ril) {
    float sg = v_m == 1 ? 1. : -1.; vec2 tx = vec2(pos.x * sg, -pos.y) / (u_ril.x * u_ril.y) + .5;
    vec4 s = (v_m == 1 ? texture(u_sA, tx) : texture(u_sB, tx)) * 2. - 1.;
    fondo = clamp(-s.x * .55, 0., .40) + clamp(-s.y * .95, 0., .62) + clamp(-s.z * .95, 0., .55) + (1. - ao) * .50;
    lustro = clamp(s.y * .75, 0., .45) + clamp(s.z * 1.15, 0., .75);
  } else { fondo = smoothstep(.04, .60, -inc) * .9 + smoothstep(.12, .80, 1. - ao) * .9; lustro = smoothstep(.03, .42, inc); }
  vec4 gr = strofina(o, no, .155), gf = strofina(o + 1.7, no, .61);
  float gz = gr.w * .6 + gf.w * .4 - .5;
  fondo = clamp(fondo * (.82 + .60 * mac) + .15 * mac, 0., 1.);
  float sporco = clamp(smoothstep(.20, .92, fondo + gz * .80 + g3 * .09) * b.z, 0., 1.);
  lustro = clamp(lustro * (1. - sporco) * (.80 + .45 * g2 + .9 * gz), 0., 1.);
  float pat = clamp(e.w * (.60 + .50 * mac + .70 * fondo - .72 * lustro + gz * .75), 0., 1.);
  vec3 gn = (gr.xyz + gf.xyz * .75) * b.w * (1. - .70 * sporco); n = normalize(n + u_R * (gn - no * dot(gn, no)));
  vec3 tinta = mix(e.rgb, vec3(dot(e.rgb, vec3(.34))), clamp(.30 + .55 * g1, 0., .7));
  vec3 f0 = mix(vec3(.04), lin(a.rgb), a.w); f0 = mix(f0, f0 * lin(tinta), pat);
  vec3 alb = lin(a.rgb) * (1. - a.w); alb = mix(alb, alb * lin(tinta), pat);
  float ro = mix(b.x, b.y, lustro) + .12 * pat + .10 * mac + .22 * gz;
  alb *= (1. + .42 * fb) * (1. - .85 * v_d.z) * 1.36;
  vec3 terra = mix(vec3(.030, .021, .014), vec3(.085, .062, .041), clamp(.5 + .6 * g3 + gr.w - .5, 0., 1.));
  if (mt == 3 || mt == 12) terra *= vec3(.60, .42, .26);
  if (v_m == 4) terra = mix(terra * vec3(.80, .50, .42), alb * .10, .45);
  f0 = mix(f0, vec3(.025), sporco * .93); alb = mix(alb, terra, sporco * .93); ro = clamp(mix(ro, .92, sporco), .12, 1.);
  return illumina(n, V, ao, sh, f0, alb, ro);
}
`;
  const PELLE = `  vec3 pe = texture(u_pelle, v_u).xyz, ma = texture(u_materia, v_u).xyz; ao = ma.x; inc = clamp(pe.z * 1.6 - .5, 0., 1.) - .6 * (1. - ao);
  { vec2 g = pe.xy * 2. - 1.; g *= abs(g);
    vec3 q0 = dFdx(v_p), q1 = dFdy(v_p); vec2 s0 = dFdx(v_u), s1 = dFdy(v_u);
    vec3 T = (q0 * s1.y - q1 * s0.y) * sign(s0.x * s1.y - s1.x * s0.y); T -= n * dot(T, n); float l = dot(T, T);
    if (l > 1e-20) { T *= inversesqrt(l); n = normalize(T * g.x + cross(n, T) * g.y + n * sqrt(max(1. - dot(g, g), .02))); }
    nob = transpose(u_R) * n; }
`;
  const INCISO = vero => `  bool ril = v_m == 1 || v_m == 2; vec3 pos = v_o, pv = v_p;
  if (ril) {
    float sg = v_m == 1 ? 1. : -1.;
    vec3 N = u_R * vec3(0., 0., sg); float vn = max(dot(V, N), .06), sp = u_passo * (u_D - v_p.z), q = 1. / (u_ril.x * u_ril.y);
    vec3 ex = transpose(u_R) * (sp * (vec3(1., 0., 0.) - V * (N.x / vn))), ey = transpose(u_R) * (sp * (vec3(0., 1., 0.) - V * (N.y / vn)));
    vec2 dx = vec2(ex.x * sg, -ex.y) * q, dy = vec2(ey.x * sg, -ey.y) * q;
    float gran = max(max(abs(dx.x), abs(dx.y)), max(abs(dy.x), abs(dy.y))) * float(textureSize(u_hA, 0).x);
    if (gran < 3.2) { pos = sonda(v_o, transpose(u_R) * V, sg); pv = v_p + u_R * (pos - v_o); }
    vec2 uv = vec2(pos.x * sg, pos.y) / u_ril.x;
    vec2 tx = vec2(uv.x, -uv.y) / u_ril.y + .5;
    bool vicino = gran < .9;
    vec4 e = v_m == 1 ? (vicino ? morbido(u_nA, tx) : textureGrad(u_nA, tx, dx, dy)) : (vicino ? morbido(u_nB, tx) : textureGrad(u_nB, tx, dx, dy));
    vec2 g = e.xy * 2. - 1.; g *= g * sign(g);
    vec3 no = vec3(g.x * sg, g.y, sg * sqrt(max(1. - dot(g, g), .02)));
    n = normalize(u_R * no); nob = no;
    ao = e.z; inc = e.w * 2. - 1.;
` + (vero ? '' : `    spig = .35;
    float hv = pos.z * sg - u_ril.z, ht = v_m == 1 ? (vicino ? morbido(u_hA, tx) : texture(u_hA, tx)).r : (vicino ? morbido(u_hB, tx) : texture(u_hB, tx)).r;
    hv = mix(ht, hv, smoothstep(1.7, 3.6, gran));
    float c0 = (uv.x * .56464 + uv.y * .82534) * u_ril.x; a = (uv.x * .82534 - uv.y * .56464) * u_ril.x;
    c = c0 + .66 * hv;
    gc = vec2(dFdx(c), dFdy(c)); ga = vec2(dFdx(a), dFdy(a)); gl = vec2(dFdx(c0), dFdy(c0));
`) + '  }\n';
  const BULINO = dipinto => `  float dif = max(nl, 0.) * sh;
  vec3 r = reflect(-V, n);
  float contro = max(dot(n, normalize(vec3(.80, -.30, -.10))), 0.), rie = max(dot(n, vec3(.757, .063, .651)), 0.);
  float opaco = 1.05 * dif * (.62 + .38 * ao) + (.115 + .055 * n.y) * ao + .17 * contro * contro * ao + .20 * rie * ao;
  float luc = .40 * dif + (stanza(r, m1.z) * (.30 + .70 * mix(sh, 1., .35)) + .05) * (.25 + .75 * ao);
  float lum = mix(opaco, luc, m1.y) * m1.x;
  lum += m2.y * max(inc, 0.) * .55 * (.3 + .7 * sh);
  lum *= 1. - m2.x * smoothstep(0., .55, -inc);
  float t = 1. - pow(clamp(lum, 0., 1.), .66);
` + (dipinto ? `
  vec2 d0 = dFdx(v_u) * vec2(textureSize(u_colore, 0)), d1 = dFdy(v_u) * vec2(textureSize(u_colore, 0)); float lv = max(.5 * log2(max(dot(d0, d0), dot(d1, d1)) + 1e-9), 0.);
  float k0 = dot(textureLod(u_colore, v_u, lv).rgb, vec3(.3, .59, .11)), k1 = dot(textureLod(u_colore, v_u, max(lv + 2.6, log2(u_segni * length(d0) / max(length(dFdx(v_p)), 1e-6)))).rgb, vec3(.3, .59, .11));
  float segno = smoothstep(.12, .27, (k1 - k0) / (k1 + .10));
  t = clamp(t + (m2.w > .5 ? .35 : .55) * (m1.x * .62 - dot(texture(u_colore, v_u).rgb, vec3(.3, .59, .11))), 0., 1.);
` : '') + `  t = clamp(t + v_d.z * .5, 0., 1.);
  t = smoothstep(.0, 1., t) * .35 + t * .65;
  float passo = m1.w;
  float t1 = t < .42 ? t : .42 + (t - .42) * .42;
  float resto = 1. - (1. - t) / (1. - t1);
  float t2 = resto < .36 ? resto : .36 + (resto - .36) * .45;
  float t3 = 1. - (1. - resto) / (1. - t2);
  float ink = linee(c, a, gc, ga, gl, t1, passo, 11);
  if (t2 > .02) {
    float c2 = c * .5 + a, a2 = c - a * .5;
    ink = max(ink, linee(c2, a2, gc * .5 + ga, gc - ga * .5, gl * .5 + ga, t2, passo, 5077));
  }
  if (t3 > .02) {
    float c3 = c * .5 - a, a3 = c + a * .5;
    ink = max(ink, linee(c3, a3, gc * .5 - ga, gc + ga * .5, gl * .5 - ga, t3, passo, 9091));
  }
` + (dipinto ? '  ink = max(ink, segno * .94);\n' : '') + `
  vec3 b = CARTA * 1.018;
  float col = ${dipinto ? 'm2.w' : 'ril ? u_ril.w : m2.w'};
  if (col > .5 && col < 1.5) {
    float f = .52 + .20 * rumore(v_o * u_grana * 3.1) + .10 * rumore(v_o * u_grana * 13.);
    f += .62 * (stanza(r, .25) - .42) * (.5 + .5 * sh);
    f = clamp(f, 0., 1.);
    b = f < .55 ? mix(ORO_S, ORO_M, f / .55) : mix(ORO_M, ORO_C, (f - .55) / .45);
  } else if (col > 1.5) b = ROSSO * (1.06 + .10 * rumore(v_o * u_grana * 9.));
  b *= 1. - .10 * t;
  o_c = uvec2(chiudi(vec4(b, ink)), chiudi(vec4(n.xy * .5 + .5, (float(v_m) + 1.) / 32., spig * m2.z)));
`;
  const forma = (dipinto, vero) => INIZIO + COMUNE + (vero ? '' : LINEE) + `
uniform vec3 u_L; uniform mat3 u_Lb, u_Lo, u_R; uniform float u_D, u_Rb, u_ombra, u_texel; uniform vec2 u_giro; uniform sampler2DShadow u_buio;
in vec3 v_p, v_n, v_o; in vec3 v_d; in vec2 v_h; in vec2 v_u; flat in int v_m;
` + (vero ? 'out vec4 o_c; uniform vec4 u_q[48]; uniform float u_ruga, u_trama;\n' + VERA : 'out uvec2 o_c; uniform vec4 u_m[32]; uniform float u_grana, u_segni;\n') + (dipinto ? 'uniform sampler2D u_colore, u_pelle, u_materia;\n' : RILIEVO) + OMBRA + (vero ? ILLUMINA + (dipinto ? DIPINTA : METALLO) : STANZA) + `
void main() {
  vec3 n = normalize(v_n), nob = normalize(transpose(u_R) * n), V = normalize(vec3(0., 0., u_D) - v_p);
  float ao = v_d.x, inc = v_d.y;
` + (vero ? '' : `  vec4 m1 = u_m[v_m * 2], m2 = u_m[v_m * 2 + 1]; float c = v_h.x, a = v_h.y, spig = 1.;
  vec2 gc = vec2(dFdx(c), dFdy(c)), ga = vec2(dFdx(a), dFdy(a)), gl = gc;
`) + (dipinto ? PELLE : INCISO(vero)) + `  if (!gl_FrontFacing) n = -n;
  float nl = dot(n, u_L), sh = 0.;
` + (dipinto ? `  if (nl > -.05) sh = ombra(v_p, n);
` : `
  bool fine_ = ril && u_quote.z > 1.;
  if (nl > -.05) sh = fine_ && u_altro < .5 ? 1. : ombra(ril ? pv + (n * .7 + u_L * (fine_ ? 7. : .6)) * u_ril.x * .010 : pv, n);
  if (fine_) sh *= nl > 0. ? ombraRilievo(pos, transpose(u_R) * u_L, v_m == 1 ? 1. : -1.) : 0.;
`) + (vero ? (dipinto ? '  o_c = vec4(dipinta(n, nob, ao, V, sh, ma), 1.);\n' : '  o_c = vec4(vera(pos, n, nob, ao, inc, V, sh), 1.);\n') : BULINO(dipinto)) + '}';
  const quadro = INIZIO + `out vec2 v_u; void main() { vec2 p = vec2(gl_VertexID == 1 ? 3. : -1., gl_VertexID == 2 ? 3. : -1.); v_u = p * .5 + .5; gl_Position = vec4(p, 0., 1.); }`;
  const foglio = INIZIO + COMUNE + `
in vec2 v_u; out vec4 o; uniform vec2 u_dim; uniform vec4 u_cornice; uniform float u_dpr;
float fb(vec2 p, float z) { return (rumore(vec3(p, z)) + .5 * rumore(vec3(p * 2.03 + 7., z + 3.)) + .25 * rumore(vec3(p * 4.1 + 3., z + 5.))) / 1.75; }
float riga(float d, float w) { return clamp(.5 + .5 * w - abs(d), 0., 1.); }
void main() {
  vec2 p = v_u * u_dim; p.y = u_dim.y - p.y; vec2 q = p / u_dpr;
  float v = fb(q / 210., 1.) * 3.4 + fb(q / 21., 9.) * 1.3 + rumore(vec3(q / 2.1, 4.)) * .9;
  vec3 c = CARTA * 255. + v * vec3(1., 1.05, 1.25);
  float fi = smoothstep(.62, .95, rumore(vec3(q.x / 46. + rumore(vec3(q / 31., 2.)) * 1.4, q.y / 2.6, 3.))); c -= fi * vec3(1.6, 1.9, 2.4);
  vec2 e = min(p, u_dim - p) / min(u_dim.x, u_dim.y);
  float d = min(e.x, e.y), k = clamp(1. - d / .13, 0., 1.);
  c -= k * k * (.75 + .30 * fb(q / 90., 5.)) * vec3(17., 24., 38.);
  vec2 m = max(u_cornice.xy - p, p - u_cornice.zw); float b = max(m.x, m.y), w = max(1., floor(u_dpr * 1.25));
  float s = riga(b + .5 * w, w) + .85 * riga(b - 5. * u_dpr + .5, max(1., floor(u_dpr * .75)));
  o = vec4(mix(c / 255., INCHIOSTRO, clamp(s, 0., 1.) * .92), 1.);
}`;
  const insieme = vero => INIZIO + COMUNE + (vero ? '' : LINEE) + `
in vec2 v_u; out vec4 o;
uniform ${vero ? 'sampler2D u_c, ' : 'usampler2D u_c; uniform sampler2D u_z, '}u_foglio, u_medio; uniform sampler2DShadow u_buio;
uniform vec2 u_dim; uniform vec4 u_A; uniform vec2 u_Z; uniform float u_D, u_Rb, u_zp, u_texel, u_svela, u_meta, u_taglio; uniform mat3 u_Lb; uniform vec3 u_L; uniform vec2 u_giro; uniform vec2 u_jit; uniform vec4 u_cornice; uniform vec4 u_piatto;
${vero ? 'uniform float u_px;' : `float inv(vec2 u) { return (texture(u_z, u).r * 2. - 1. - u_Z.x) / u_Z.y; }
vec4 apri(uint u) { return vec4(u & 255u, u >> 8 & 255u, u >> 16 & 255u, u >> 24) / 255.; }`}
bool disegno(vec2 f, float t, float px) { return f.x + px * (9. * rumore(vec3(f.y / (46. * px), 3.3, 1.)) + 3. * rumore(vec3(f.y / (9. * px), 7.7, 2.))) < t; }
float ombraFoglio(vec2 u) {
  vec2 nd = u * 2. - 1.; float w = u_D - u_zp; vec3 p = vec3((nd - u_A.zw) * w / u_A.xy, u_zp);
  vec3 q = u_Lb * p / u_Rb; vec2 s = q.xy * .5 + .5; float z = -q.z * .5 + .5;
  if (s.x < -.05 || s.y < -.05 || s.x > 1.05 || s.y > 1.05) return 0.;
  vec2 m = texture(u_medio, s).rg; if (m.g < .002) return 0.;
  float lon = max(z - m.r / m.g, 0.), forza = mix(1., .58, smoothstep(.0, .55, lon)); if (m.g > .9995) return forza;
  float r = clamp(.0016 + lon * .085, .0016, .05), b = 0., gz = 6.2832 * fract(52.9829 * fract(dot(gl_FragCoord.xy, vec2(.06711, .00584)))), gr = fract(gz * .7548 + u_giro.x * .6180);
  for (int i = 0; i < 40; i++) {
    float a = float(i) * 2.39996 + u_giro.y + gz, k = sqrt((float(i) + gr) / 40.) * r;
    b += texture(u_buio, vec3(s + vec2(cos(a), sin(a)) * k, min(z, .9999)));
  }
  return (1. - b / 40.) * forza;
}
void main() {
  if (u_meta > .5 && ${vero ? '' : '!'}disegno(gl_FragCoord.xy, u_taglio, u_px)) discard;
  vec2 px = 1. / u_dim, u = v_u; vec3 carta = texture(u_foglio, u - u_jit * px).rgb;
  vec2 pf = u * u_dim; pf.y = u_dim.y - pf.y;
  if (any(lessThan(pf, u_cornice.xy)) || any(greaterThan(pf, u_cornice.zw))) { o = vec4(carta, 1.); return; }
` + (vero ? `  vec4 c = texture(u_c, u); bool dentro = c.a > .5;
  if (u_piatto.w > .5) { o = vec4(dentro ? c.rgb : u_piatto.rgb, 1.); return; }
  if (dentro) { o = vec4(mix(carta, c.rgb, u_svela), 1.); return; }
  o = vec4(carta * mix(vec3(1.), vec3(.385, .325, .265), ombraFoglio(u) * u_svela), 1.);
` : `  uvec2 qui = texture(u_c, u).rg; vec4 c = apri(qui.r), g = apri(qui.g); bool dentro = g.z > .02;
  float i0 = inv(u), w0 = 1. / i0;
  vec3 n0 = vec3(g.xy * 2. - 1., 0.); n0.z = sqrt(max(1. - dot(n0.xy, n0.xy), 0.));
  float pieno = 0., fino = 0., alone = 0., mm = 2. * w0 / (u_A.x * u_dim.x);
  for (int i = 0; i < 12; i++) {
    float a = (float(i) + .5) * .5236; vec2 dir = vec2(cos(a), sin(a));
    float lato = clamp(.5 + .8 * dot(dir, normalize(u_L.xy)), 0., 1.);
    float r = u_px * (i % 2 == 0 ? .55 : 1.05) * (dentro ? 1. : .8 + .95 * lato);
    vec2 q = u + dir * r * px; vec4 h = apri(texture(u_c, q).g);
    float i1 = inv(q); bool d1 = h.z > .02;
    if (d1 != dentro) pieno += 1.;
    else if (dentro) {
      float i2 = inv(u - dir * r * px), lap = (i1 + i2 - 2. * i0) * w0 * w0, dd = (i1 - i0) * w0 * w0;
      float so = mm * r * 2.2 + u_Rb * .0022;
      pieno += smoothstep(so, so * 2.4, abs(lap)) * step(0., dd * sign(lap) + so);
      vec3 n1 = vec3(h.xy * 2. - 1., 0.); n1.z = sqrt(max(1. - dot(n1.xy, n1.xy), 0.));
      float cr = min(g.w, h.w);
      fino += smoothstep(.12, .40, 1. - dot(n0, n1)) * cr;
      if (abs(h.z - g.z) > .02) fino += .55 * cr;
    }
    if (dentro) { vec2 qa = u + dir * 3.1 * u_px * px; float ia = inv(qa); if (apri(texture(u_c, qa).g).z > .02 && (ia - i0) * w0 * w0 > u_Rb * .070 + mm * 16.) alone += 1.; }
  }
  pieno = smoothstep(.10, .55, pieno / 12.); fino = smoothstep(.12, .62, fino / 12.) * .85; alone = smoothstep(.0, .3, alone / 12.);
  float ink; vec3 b;
  if (dentro) { b = c.rgb; ink = c.a * (1. - alone); }
  else {
    b = carta; float s = ombraFoglio(u) * u_svela;
    vec2 p = (u - u_jit * px) * u_dim; p.y = u_dim.y - p.y; p /= u_px;
    float y = p.y + .55 * rumore(vec3(p.x / 90., p.y / 40., 1.));
    vec2 gy = vec2(0., 1. / u_px), gx = vec2(1. / u_px, 0.);
    ink = linee(y, p.x, gy, gx, gy, s * .60, 6.4, 77);
  }
  ink = max(ink, max(pieno, fino)) * u_svela + (dentro ? 0. : ink * 0.);
  b = mix(b, INCHIOSTRO, ink * .955);
  o = vec4(dentro || pieno > 0. ? mix(carta, b, u_svela) : b, 1.);
`) + '}';
  const medio = INIZIO + `in vec2 v_u; out vec4 o; uniform sampler2D u_buioN;
void main() {
  float t = 0., n = 0.;
  for (int i = 0; i < 72; i++) { float a = float(i) * 2.39996, d = texture(u_buioN, v_u + vec2(cos(a), sin(a)) * sqrt((float(i) + .5) / 72.) * .054).r; if (d < .9999) { t += d; n += 1.; } }
  o = vec4(t / 72., n / 72., 0., 1.);
}`;
  const copia = INIZIO + `in vec2 v_u; out vec4 o; uniform sampler2D u_c; uniform float u_liscia;
float lu(vec3 c) { return dot(c, vec3(.299, .587, .114)); }
void main() {
  vec3 m = texture(u_c, v_u).rgb; o = vec4(m, 1.); if (u_liscia < .5) return;
  vec2 p = 1. / vec2(textureSize(u_c, 0));
  float a = lu(texture(u_c, v_u + vec2(-.5, -.5) * p).rgb), b = lu(texture(u_c, v_u + vec2(.5, -.5) * p).rgb), c = lu(texture(u_c, v_u + vec2(-.5, .5) * p).rgb), d = lu(texture(u_c, v_u + vec2(.5, .5) * p).rgb), l = lu(m);
  float mi = min(l, min(min(a, b), min(c, d))), ma = max(l, max(max(a, b), max(c, d))); if (ma - mi < max(.035, ma * .10)) return;
  vec2 v = vec2(-((a + b) - (c + d)), (a + c) - (b + d)); v /= min(abs(v.x), abs(v.y)) + max((a + b + c + d) * .03, .008); v = clamp(v, -6., 6.) * p;
  vec3 A = .5 * (texture(u_c, v_u + v * (1. / 3. - .5)).rgb + texture(u_c, v_u + v * (2. / 3. - .5)).rgb), B = A * .5 + .25 * (texture(u_c, v_u - v * .5).rgb + texture(u_c, v_u + v * .5).rgb);
  float q = lu(B); o = vec4(q < mi || q > ma ? A : B, 1.);
}`;
  const ALTEZZA = `float H(ivec2 p) { return float(texelFetch(u_h, clamp(p, ivec2(0), textureSize(u_h, 0) - 1), 0).r); }
float V(ivec2 p, ivec2 d, float h) { float a = H(p + d); if (a > .5) return a; a = H(p - d); return a > .5 ? 2. * h - a : h; }
`;
  const rilievo = INIZIO + `
in vec2 v_u; out vec4 o; uniform usampler2D u_h; uniform sampler2D u_l; uniform vec3 u_k;
` + ALTEZZA + `void main() {
  ivec2 p = ivec2(gl_FragCoord.xy); float g[5] = float[5](1., 4., 6., 4., 1.), d[5] = float[5](-1., -2., 0., 2., 1.); vec2 s = vec2(0.);
  for (int j = 0; j < 5; j++) for (int i = 0; i < 5; i++) { float h = H(p + ivec2(i - 2, j - 2)); s += h * vec2(d[i] * g[j], -d[j] * g[i]); }
  s *= u_k.x / (128. * u_k.y);
  float m = 0., h0 = H(p); for (int i = 0; i < 24; i++) { float a = float(i) * 2.39996, r = sqrt((float(i) + .5) / 24.) * u_k.z; m += V(p, ivec2(round(vec2(cos(a), sin(a)) * r)), h0); }
  float c = (h0 - m / 24.) * u_k.x / (u_k.y * u_k.z * .5);
  vec2 n = -s / sqrt(1. + dot(s, s)); n = sign(n) * sqrt(abs(n));
  o = vec4(n * .5 + .5, texture(u_l, v_u).r, clamp(c, -1., 1.) * .5 + .5);
}`;
  const incavi = INIZIO + `
in vec2 v_u; out vec4 o; uniform usampler2D u_h; uniform vec3 u_k; uniform vec3 u_r;
` + ALTEZZA + `float media(ivec2 p, float h, float r) { float m = 0.; for (int i = 0; i < 40; i++) { float a = float(i) * 2.39996, q = sqrt((float(i) + .5) / 40.) * r / u_k.y; m += V(p, ivec2(round(vec2(cos(a), sin(a)) * q)), h); } return m / 40.; }
void main() {
  ivec2 p = ivec2(v_u * vec2(textureSize(u_h, 0))); float h = (H(p) + H(p + ivec2(1, 0)) + H(p + ivec2(0, 1)) + H(p + ivec2(1, 1))) * .25;
  o = vec4(clamp(vec3(h - media(p, h, u_r.x), h - media(p, h, u_r.y), h - media(p, h, u_r.z)) * u_k.x / (u_r * vec3(.45, .34, .26)), -1., 1.) * .5 + .5, 1.);
}`;
  const usura = INIZIO + COMUNE + `
in vec2 v_u; out vec4 o;
float R(int i, int k) { return caso(i * 7 + k); }
void main() {
  vec2 g = vec2(0.); float gr = 0.;
  for (int i = 0; i < 300; i++) {
    vec2 c = vec2(R(i, 0), R(i, 1)); float a = R(i, 2) * 3.14159, l = .02 + .30 * pow(R(i, 3), 3.), w = .0011 + .0016 * R(i, 4) * R(i, 4), f = .35 + .65 * R(i, 5), cu = (R(i, 6) - .5) * 1.6;
    vec2 d = v_u - c; d -= floor(d + .5); vec2 e = vec2(cos(a), sin(a)); float x = dot(d, e), y = dot(d, vec2(-e.y, e.x)) - cu * x * x;
    float t = 1. - x * x / (l * l); if (t <= 0.) continue;
    float q = y / w; if (abs(q) > 4.) continue;
    float h = exp(-q * q) * f * t; g += vec2(-e.y, e.x) * (q * h); gr = max(gr, h);
  }
  float z = 0., am = .5; for (int k = 0; k < 4; k++) { float n = 5. * exp2(float(k)); vec2 p = v_u * n + .37 * float(k), i = floor(p), f = p - i, q = f * f * f * (f * (f * 6. - 15.) + 10.);
    ivec2 a = ivec2(i), m = ivec2(n); a = a % m; ivec2 b = (a + 1) % m; int s = k * 911;
    #define PEND(c, d) dot(vec2(cos(6.2832 * caso3(ivec3(c, s))), sin(6.2832 * caso3(ivec3(c, s)))), d)
    z += am * mix(mix(PEND(a, f), PEND(ivec2(b.x, a.y), f - vec2(1., 0.)), q.x), mix(PEND(ivec2(a.x, b.y), f - vec2(0., 1.)), PEND(b, f - 1.), q.x), q.y); am *= .5; }
  z = z * .95 + .5 * .9375;
  for (int k = 0; k < 3; k++) { float n = 90. * exp2(float(k)), am = .34 / (1. + .5 * float(k)); vec2 p = v_u * n, i = floor(p), f = p - i, d = 30. * f * f * (f * (f - 2.) + 1.); f = f * f * f * (f * (f * 6. - 15.) + 10.);
    ivec2 a = ivec2(i), m = ivec2(n); a = a % m; ivec2 b = (a + 1) % m; int q = 5000 + k * 77;
    float A = caso3(ivec3(a, q)), B = caso3(ivec3(b.x, a.y, q)), C = caso3(ivec3(a.x, b.y, q)), D = caso3(ivec3(b, q));
    g += am * vec2(d.x * mix(B - A, D - C, f.y), d.y * mix(C - A, D - B, f.x)); }
  o = vec4(clamp(g * .55, -1., 1.) * .5 + .5, clamp(z / .9375, 0., 1.), gr);
}`;
  return { ombra: [verticeOmbra, frammentoOmbra], veroR: [vertice, forma(false, true)], veroD: [vertice, forma(true, true)], disR: [vertice, forma(false, false)], disD: [vertice, forma(true, false)], insiemeV: [quadro, insieme(true)], insiemeD: [quadro, insieme(false)], foglio: [quadro, foglio], medio: [quadro, medio], copia: [quadro, copia], rilievo: [quadro, rilievo], incavi: [quadro, incavi], usura: [quadro, usura] };
})();
