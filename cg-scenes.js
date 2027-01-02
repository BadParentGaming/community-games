// The moving backdrops behind the community games stream: a painted picture whose own pixels move (clouds, leaves, water, flames, bulbs),
// steered by small motion maps made for each picture, with smoke, sparks and fireworks drawn on top.
import { visitors, paint } from './cg-visitors.js';
const X = 1920 / 1344, V = '3';
// rows: where each of the three rows of players stands, front first: [feet y, height, widest row]
const SC = {
  yard: { rows: [[930, 182, 1010], [853, 164, 960], [788, 146, 880]], night: 0, warm: '255,190,110' },
  pier: { rows: [[886, 182, 1010], [810, 164, 980], [742, 146, 900]], night: 1, warm: '255,170,90' },
  castle: { rows: [[940, 182, 1000], [866, 164, 780], [797, 146, 620]], night: 1, warm: '255,150,60' },
  ship: { rows: [[866, 182, 1040], [788, 164, 960], [716, 146, 860]], night: 1, warm: '90,240,230' },
  base: { rows: [[938, 182, 1010], [874, 164, 960], [800, 146, 840]], night: 0, warm: '255,190,110' },
  /* one for each big game, used from the moment the host picks it until its results are done */
  cult: { rows: [[926, 182, 1010], [861, 164, 860], [800, 146, 700]], night: 0 }, dookie: { rows: [[938, 182, 760], [874, 164, 740], [809, 146, 610]], night: 0 }, member: { rows: [[936, 182, 1010], [869, 164, 920], [806, 146, 760]], night: 0 },
  corner: { rows: [[931, 182, 1010], [860, 164, 940], [780, 146, 760]], night: 0 }, spark: { rows: [[921, 182, 1010], [844, 164, 1000], [764, 146, 920]], night: 0 }, bowl: { rows: [[910, 182, 1010], [844, 164, 1000], [768, 146, 960]], night: 0 },
  farm: { rows: [[935, 182, 1010], [842, 164, 1010], [764, 146, 880]], night: 0 }, train: { rows: [[944, 182, 1010], [889, 164, 980], [806, 146, 900]], night: 0 }, blvd: { rows: [[886, 182, 960], [842, 164, 860], [774, 146, 720]], night: 0 }
};
export const NAMES = ['yard', 'pier', 'castle', 'ship', 'base'];
const GAME = { 'cult-domination': 'cult', 'who-dookied': 'dookie', 'which-cult-member': 'member', cornered: 'corner', 'corrupt-sparkles': 'spark', bowling: 'bowl' };
/* the place that belongs to a game, or null when it has none of its own */
export const sceneOf = (id, o) => (id === 'bad-parent-party' ? { 'The Streak Express': 'train', 'Bad Parent Boulevard': 'blvd', 'Dukie Boo’s Mansion': 'castle', 'Captain Bustin’s Boardwalk': 'pier' }[(o || {}).board] || 'farm' : GAME[id] || null);
let SZ = [1920, 1080]; export const small = (w, h) => { SZ = [w, h]; };
const VS = 'attribute vec2 p;varying vec2 u;void main(){u=vec2(p.x*.5+.5,.5-p.y*.5);gl_Position=vec4(p,0.,1.);}';
const FS = `precision highp float;varying vec2 u;uniform sampler2D T,S,A,B,C;uniform float t,n;
float h(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
void main(){
  vec3 a=texture2D(A,u).rgb,b=texture2D(B,u).rgb,c=texture2D(C,u).rgb;vec2 d=vec2(0.);
  float g=.7+.6*ns(vec2(t*.25,u.x*1.5));
  d+=a.g*g*vec2(sin(t*.9+u.y*7.+u.x*11.)*.0022+sin(t*2.3+u.x*41.+u.y*29.)*.0009,sin(t*1.15+u.x*15.+u.y*5.)*.0019+sin(t*2.7+u.x*35.-u.y*21.)*.0008);
  d+=a.b*vec2(sin(u.y*430.+t*1.9+ns(u*40.+t*.4)*5.)*.0016,sin(u.x*55.+t*1.4)*.0013);
  float fn=ns(vec2(u.x*70.,u.y*42.+t*3.2))-.5,f2=ns(vec2(u.x*150.+9.,u.y*80.+t*5.5))-.5;
  d+=b.g*vec2(fn*.0085+f2*.004,fn*.013);
  vec3 k=texture2D(T,u+d).rgb;
  float v=(c.b*255.-128.)/128.*.075,p1=fract(t/26.),p2=fract(p1+.5),w=1.-abs(2.*p1-1.);
  vec3 s=mix(texture2D(S,u-vec2(v*(p2-.5),0.)).rgb,texture2D(S,u-vec2(v*(p1-.5),0.)).rgb,w);
  vec2 o=vec2(.0042,.0074);vec3 y=vec3(.3,.59,.11);float l=dot(s,y)-.25*(dot(texture2D(S,u+o).rgb,y)+dot(texture2D(S,u-o).rgb,y)+dot(texture2D(S,u+vec2(o.x,-o.y)).rgb,y)+dot(texture2D(S,u-vec2(o.x,-o.y)).rgb,y));s*=1.+n*smoothstep(.08,.26,l)*(1.5*ns(u*vec2(260.,150.)+vec2(t*.9,-t*.7))-.55);
  k=mix(k,s,a.r);
  k+=a.b*pow(ns(vec2(u.x*170.,u.y*330.+t*1.6)),7.)*smoothstep(.16,.5,dot(k,vec3(.333)))*.9;
  float id=c.r,m=floor(c.g*255./25.+.5),q=1.;
  if(m<1.5)q=.86+.3*sin(t*(.6+id*1.2)+id*43.);
  else if(m<2.5)q=mix(.34,1.35,smoothstep(.25,.62,.5+.5*sin(6.2832*(id-t*.42))));
  else if(m<3.5)q=.76+.55*ns(vec2(t*6.+id*90.,id*17.));
  else if(m<4.5)q=.9+.16*sin(t*1.2+id*6.);
  else if(m<5.5)q=.5+1.05*pow(.5+.5*sin(6.2832*(id-t*.3)),2.);
  else if(m<6.5)q=1.+1.9*pow(max(0.,sin(t*.9+id*70.)),24.);
  else if(m<7.5)q=.68+.75*pow(.5+.5*sin(6.2832*(id-t*.26)),3.);
  else if(m>8.5){float z=t/6.+id*7.,e=h(vec2(floor(z),id*31.));q=1.+.05*sin(t*21.+id*9.);if(e<.42&&fract(z)<.11)q=mix(.22,1.1,step(.45,h(vec2(floor(t*17.),id))));}
  else q=.42+.85*step(.34,h(vec2(id*91.,floor(t*1.5+id*7.))));
  if(m>.5){k*=mix(1.,q,b.r);k+=k*b.r*max(0.,q-1.)*.45;}
  gl_FragColor=vec4(k,1.);}`;
let G = null, cv = null, L = {}, cur = null, want = null, bad = false, fade = 1, last = 0, P = [], T0 = 0;
function boot() {
  if (cv || bad) return; cv = document.createElement('canvas'); cv.width = SZ[0]; cv.height = SZ[1]; const g = cv.getContext('webgl', { alpha: false, antialias: false, powerPreference: 'high-performance' }); if (!g) { bad = true; return; }
  const sh = (k, s) => { const o = g.createShader(k); g.shaderSource(o, s); g.compileShader(o); if (!g.getShaderParameter(o, g.COMPILE_STATUS)) throw new Error(g.getShaderInfoLog(o)); return o; };
  try { const p = g.createProgram(); g.attachShader(p, sh(g.VERTEX_SHADER, VS)); g.attachShader(p, sh(g.FRAGMENT_SHADER, FS)); g.linkProgram(p); g.useProgram(p); g.bindBuffer(g.ARRAY_BUFFER, g.createBuffer()); g.bufferData(g.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), g.STATIC_DRAW); const a = g.getAttribLocation(p, 'p'); g.enableVertexAttribArray(a); g.vertexAttribPointer(a, 2, g.FLOAT, false, 0, 0); ['T', 'S', 'A', 'B', 'C'].forEach((n, i) => g.uniform1i(g.getUniformLocation(p, n), i)); G = { g, t: g.getUniformLocation(p, 't'), n: g.getUniformLocation(p, 'n') }; } catch (e) { console.warn('scenes', e); bad = true; }
  cv.addEventListener('webglcontextlost', (e) => { e.preventDefault(); bad = true; });
}
function load(n) {
  if (L[n]) return L[n]; boot(); const o = L[n] = { n, im: [], left: bad ? 1 : 5, tx: null, ok: false };
  (bad ? [''] : ['', '_s', '_a', '_b', '_c']).forEach((s, i) => { const m = new Image(); m.onload = () => { if (!--o.left) o.ok = true; }; m.onerror = () => { o.err = true; delete L[n]; }; m.src = 'img/scn_' + n + s + '.webp?v=' + V; o.im[i] = m; }); return o;
}
const FORCE = new URLSearchParams(location.search).get('scene');
/* a different place every time: never the same one twice in a row */
export function nextScene() { const pool = NAMES.filter((n) => n !== (want || cur)), n = SC[FORCE] ? FORCE : pool[Math.floor(Math.random() * pool.length)]; if (n === cur && cur) return; want = n; load(n); }
export function setScene(n) { if (!SC[n] || n === (want || cur)) return; want = n; load(n); }
export const rowsOf = () => (SC[cur] || SC.yard).rows;
export const sceneName = () => cur;
function pix(o, t) {
  if (bad || !G) return o.im[0]; const g = G.g;
  if (!o.tx) { o.tx = o.im.map((m, i) => { const x = g.createTexture(); g.activeTexture(g.TEXTURE0 + i); g.bindTexture(g.TEXTURE_2D, x); g.pixelStorei(g.UNPACK_COLORSPACE_CONVERSION_WEBGL, g.NONE); g.texImage2D(g.TEXTURE_2D, 0, g.RGB, g.RGB, g.UNSIGNED_BYTE, m); g.texParameteri(g.TEXTURE_2D, g.TEXTURE_WRAP_S, g.CLAMP_TO_EDGE); g.texParameteri(g.TEXTURE_2D, g.TEXTURE_WRAP_T, g.CLAMP_TO_EDGE); const f = i === 4 ? g.NEAREST : g.LINEAR; g.texParameteri(g.TEXTURE_2D, g.TEXTURE_MIN_FILTER, f); g.texParameteri(g.TEXTURE_2D, g.TEXTURE_MAG_FILTER, f); return x; }); o.bound = 0; }
  if (G.on !== o.n) { o.tx.forEach((x, i) => { g.activeTexture(g.TEXTURE0 + i); g.bindTexture(g.TEXTURE_2D, x); }); G.on = o.n; g.uniform1f(G.n, SC[o.n].night); }
  g.uniform1f(G.t, t); g.drawArrays(g.TRIANGLES, 0, 3); return cv;
}
/* ---- the little things on top ---- */
const SP = {}; const glow = (c) => { if (SP[c]) return SP[c]; const k = document.createElement('canvas'); k.width = k.height = 64; const x = k.getContext('2d'), q = x.createRadialGradient(32, 32, 0, 32, 32, 32); q.addColorStop(0, `rgba(${c},1)`); q.addColorStop(.25, `rgba(${c},.55)`); q.addColorStop(1, `rgba(${c},0)`); x.fillStyle = q; x.fillRect(0, 0, 64, 64); return SP[c] = k; };
const dot = (g, c, x, y, r, a) => { if (a <= 0) return; g.globalAlpha = Math.min(1, a); g.drawImage(glow(c), x - r, y - r, r * 2, r * 2); }, rn = (a, b) => a + Math.random() * (b - a);
const TOR = [[80, 262], [275, 335], [466, 312], [877, 312], [1068, 335], [1263, 262], [374, 368], [969, 368]];
const WIN = [[[0, 0], [100, 0], [195, 78], [120, 145], [0, 104]], [[155, 165], [240, 98], [325, 155], [268, 204]], [[125, 196], [246, 232], [220, 392], [96, 396]], [[1344, 0], [1244, 0], [1149, 78], [1230, 145], [1344, 104]], [[1190, 165], [1105, 98], [1019, 155], [1077, 204]], [[1218, 196], [1098, 232], [1124, 392], [1248, 396]]];
/* the basement: what is on the arcade screens and the TV. Each is painted small and blocky, then laid into the glass */
const TVS = [[[39, 343], [110, 348], [117, 427], [48, 429]], [[157, 346], [206, 351], [212, 414], [164, 417]], [[244, 350], [285, 354], [291, 407], [250, 409]], [[1037, 351], [1143, 351], [1143, 429], [1037, 429]]], TC = {}, LOGO = new Image(); LOGO.src = 'img/logo.webp';
const screens = [(g, t) => { /* a space shooter */ g.fillStyle = '#04122a'; g.fillRect(0, 0, 64, 64); g.fillStyle = '#9fd8ff'; for (let i = 0; i < 18; i++) g.fillRect((i * 23) % 64, (i * 37 + t * (8 + i % 3 * 7)) % 64, 1, 1); const ox = Math.round(Math.sin(t * .8) * 8), st = Math.floor(t * 2) % 2, sx = Math.round(32 + Math.sin(t * 1.1) * 22), dead = Math.floor(t / 1.1) % 22; for (let r = 0; r < 3; r++) for (let c = 0; c < 6; c++) { if ((r * 6 + c) < dead && r * 6 + c < 18) continue; const x = 8 + c * 9 + ox, y = 8 + r * 8; g.fillStyle = ['#ff5fae', '#ffe14a', '#5dff9a'][r]; g.fillRect(x, y, 5, 3); g.fillRect(x + st, y + 3, 1, 2); g.fillRect(x + 4 - st, y + 3, 1, 2); g.fillStyle = '#04122a'; g.fillRect(x + 1, y + 1, 1, 1); g.fillRect(x + 3, y + 1, 1, 1); } g.fillStyle = '#7ff6ff'; g.fillRect(sx - 3, 56, 7, 3); g.fillRect(sx, 53, 1, 3); const b = (t * 1.6) % 1; g.fillStyle = '#fff'; g.fillRect(sx, 52 - b * 46, 1, 4); },
  (g, t) => { /* bricks and a ball */ g.fillStyle = '#1b0830'; g.fillRect(0, 0, 64, 64); const T = (v, a) => { const m = ((v % (2 * a)) + 2 * a) % (2 * a); return m < a ? m : 2 * a - m; }, bx = 3 + T(t * 31, 57), by = 26 + T(t * 27, 28), gone = Math.floor(t / .9) % 30; for (let r = 0; r < 4; r++) for (let c = 0; c < 7; c++) { if (((r * 7 + c) * 11) % 28 < gone) continue; g.fillStyle = ['#ff5f8a', '#ff9a3c', '#ffe14a', '#4ff0dc'][r]; g.fillRect(1 + c * 9, 5 + r * 5, 8, 4); } g.fillStyle = '#fff'; g.fillRect(bx, by, 3, 3); g.fillStyle = '#d3b2ff'; g.fillRect(Math.max(0, Math.min(50, bx - 6)), 57, 14, 3); },
  (g, t) => { /* a road race */ g.fillStyle = '#ffb347'; g.fillRect(0, 0, 64, 26); g.fillStyle = '#ff6b5b'; g.beginPath(); g.arc(32, 26, 11, 3.14, 6.29); g.fill(); g.fillStyle = '#3a7a3a'; g.fillRect(0, 26, 64, 38); for (let y = 26; y < 64; y++) { const k = (y - 26) / 38, w = 4 + k * 42, cx = 32 + Math.sin(t * .7) * 18 * (1 - k) * (1 - k), s = Math.floor(5 / (k + .12) + t * 9) % 2; g.fillStyle = s ? '#fff' : '#d8322a'; g.fillRect(cx - w / 2 - 2 * k - 1, y, w + 4 * k + 2, 1); g.fillStyle = '#4a4650'; g.fillRect(cx - w / 2, y, w, 1); if (s) { g.fillStyle = '#ffe9a0'; g.fillRect(cx - .5 - k, y, 1 + 2 * k, 1); } } const x = Math.round(32 + Math.sin(t * .9 + 1) * 11); g.fillStyle = '#2f7fff'; g.fillRect(x - 7, 53, 14, 6); g.fillRect(x - 4, 49, 8, 4); g.fillStyle = '#111'; g.fillRect(x - 7, 58, 4, 3); g.fillRect(x + 3, 58, 4, 3); g.fillStyle = '#ff4a3a'; g.fillRect(x - 6, 54, 2, 2); g.fillRect(x + 4, 54, 2, 2); },
  (g, t) => { /* the logo bouncing round the TV */ g.fillStyle = '#0b1030'; g.fillRect(0, 0, 128, 92); const T = (v, a) => { const m = v % (2 * a); return m < a ? m : 2 * a - m; }, z = 40, x = T(t * 17, 128 - z), y = T(t * 13, 92 - z); if (LOGO.complete && LOGO.naturalWidth) g.drawImage(LOGO, x, y, z, z); g.fillStyle = 'rgba(160,190,255,.07)'; g.fillRect(0, (t * 30) % 110 - 14, 128, 14); },
  (g, t) => { /* a score sheet filling itself in */ g.fillStyle = '#071a3a'; g.fillRect(0, 0, 96, 60); const f = Math.floor(t * 1.6) % 34; g.font = '8px "Lilita One",sans-serif'; g.textAlign = 'center'; for (let r = 0; r < 4; r++) { g.fillStyle = ['#ff7fc8', '#4ff0dc', '#ffe14a', '#a98bff'][r]; g.fillRect(3, 5 + r * 14, 9, 9); for (let c = 0; c < 7; c++) { g.strokeStyle = 'rgba(160,200,255,.55)'; g.lineWidth = 1; g.strokeRect(16.5 + c * 11, 4.5 + r * 14, 10, 10); if (c * 4 + r < f) { g.fillStyle = '#fff'; g.fillText(['X', '/', '9', '8', 'X', '7', '-'][(r * 3 + c * 5) % 7], 22 + c * 11, 13 + r * 14); } } } },
  (g, t) => { /* the replay: ball, pins, boom */ g.fillStyle = '#2a1145'; g.fillRect(0, 0, 96, 60); g.fillStyle = '#d59a5a'; g.beginPath(); g.moveTo(38, 12); g.lineTo(58, 12); g.lineTo(80, 60); g.lineTo(16, 60); g.fill(); const u = t % 4, k = Math.min(1, u / 1.6), h = Math.max(0, u - 1.6); for (let i = 0; i < 10; i++) { const r = i < 4 ? 0 : i < 7 ? 1 : i < 9 ? 2 : 3, c = i - [0, 4, 7, 9][r], x = 48 + (c - (3 - r) / 2) * 5, a = i * 2.4; g.fillStyle = '#fff'; g.fillRect(x - 1 + Math.cos(a) * h * 40, 6 + r * 2.4 + Math.sin(a) * h * 22 + h * h * 12, 2.4, 7); } if (h < .3) { g.fillStyle = '#ff4fae'; g.beginPath(); g.arc(48 + Math.sin(k * 3) * 5, 58 - k * 42, 7 - k * 4, 0, 7); g.fill(); } if (h > .4 && Math.floor(t * 6) % 3) { g.font = '19px "Lilita One",sans-serif'; g.textAlign = 'center'; g.fillStyle = '#ffe14a'; g.fillText('STRIKE!', 48, 40); } }];
const BTV = [[[-2, 197], [65, 198], [71, 238], [4, 238]], [[184, 198], [251, 198], [256, 238], [190, 238]], [[266, 198], [335, 198], [338, 238], [270, 238]], [[1008, 198], [1078, 198], [1074, 238], [1004, 238]], [[1092, 198], [1159, 198], [1153, 238], [1088, 238]], [[1279, 198], [1346, 197], [1341, 238], [1273, 238]]];
const tubes = (g, t, quads, kinds, key, cols) => { kinds.forEach((kd, i) => { const f = screens[kd], q = quads[i], tv = kd >= 3; let c = TC[key + i]; if (!c) { c = TC[key + i] = document.createElement('canvas'); c.width = [64, 64, 64, 128, 96, 96][kd]; c.height = [64, 64, 64, 92, 60, 60][kd]; } if (!c.at || t - c.at > .045 || t < c.at) { c.at = t; f(c.getContext('2d'), t + i * 13); } const P_ = q.map(([x, y]) => [x * X, y * X]), [a, b, d, e] = P_, path = () => { g.beginPath(); const r = key ? 5 : tv ? 16 : 9; g.moveTo((a[0] + b[0]) / 2, (a[1] + b[1]) / 2); g.arcTo(b[0], b[1], d[0], d[1], r); g.arcTo(d[0], d[1], e[0], e[1], r); g.arcTo(e[0], e[1], a[0], a[1], r); g.arcTo(a[0], a[1], b[0], b[1], r); g.closePath(); };
    g.save(); path(); g.clip(); const ux = ((b[0] - a[0]) + (d[0] - e[0])) / 2 / c.width, uy = ((b[1] - a[1]) + (d[1] - e[1])) / 2 / c.width, vx = ((e[0] - a[0]) + (d[0] - b[0])) / 2 / c.height, vy = ((e[1] - a[1]) + (d[1] - b[1])) / 2 / c.height, mx = (a[0] + b[0] + d[0] + e[0]) / 4, my = (a[1] + b[1] + d[1] + e[1]) / 4; g.save(); g.transform(ux * 1.04, uy * 1.04, vx * 1.04, vy * 1.04, mx, my); g.imageSmoothingEnabled = tv; g.drawImage(c, -c.width / 2, -c.height / 2); g.fillStyle = 'rgba(0,0,0,.16)'; for (let y = 0; y < c.height; y += 2) g.fillRect(-c.width / 2, y - c.height / 2, c.width, .8); g.restore();
    const h = g.createLinearGradient(a[0], a[1], d[0], d[1]); h.addColorStop(0, 'rgba(255,255,255,.34)'); h.addColorStop(.34, 'rgba(255,255,255,.06)'); h.addColorStop(.5, 'rgba(255,255,255,0)'); h.addColorStop(1, 'rgba(0,0,20,.35)'); g.fillStyle = h; g.fillRect(a[0] - 20, a[1] - 20, d[0] - a[0] + 60, d[1] - a[1] + 60); g.restore(); path(); g.lineWidth = 3; g.strokeStyle = 'rgba(10,6,24,.75)'; g.stroke();
    g.globalCompositeOperation = 'lighter'; dot(g, cols[i % cols.length], mx, my, tv ? 150 : 120, .13 + .05 * Math.sin(t * 9 + i * 2) * Math.sin(t * 3.1 + i)); g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1; }); };
const basement = (g, t) => { tubes(g, t, TVS, [0, 1, 2, 3], '', ['90,190,255', '220,110,255', '255,180,90', '120,150,255']);
  /* the lava lamp */
  g.save(); g.beginPath(); g.moveTo(1198 * X, 363 * X); g.lineTo(1211 * X, 363 * X); g.lineTo(1218 * X, 411 * X); g.lineTo(1190 * X, 411 * X); g.closePath(); g.clip(); const l = g.createLinearGradient(0, 362 * X, 0, 412 * X); l.addColorStop(0, '#c2307a'); l.addColorStop(.6, '#f0504e'); l.addColorStop(1, '#ffb03c'); g.fillStyle = l; g.fillRect(1185 * X, 360 * X, 40 * X, 54 * X); g.fillStyle = '#ffd95a'; g.shadowColor = '#ffec9a'; g.shadowBlur = 9; g.beginPath(); g.ellipse(1204 * X, 412 * X, 13 * X, (4 + Math.sin(t * .7)) * X, 0, 0, 7); g.fill(); for (let i = 0; i < 6; i++) { const u = .5 - .5 * Math.cos(t * (.17 + i * .031) + i * 2.1), y = 408 - u * 42, w = 3 + (1 - u) * 6, r = 2.2 + (i % 3) * 1.1; g.beginPath(); g.ellipse((1204 + Math.sin(t * .3 + i * 2.7) * w) * X, y * X, r * X, r * (1.15 + .4 * Math.sin(t * .5 + i)) * X, 0, 0, 7); g.fill(); } g.restore();
  g.globalCompositeOperation = 'lighter'; dot(g, '255,110,70', 1204 * X, 390 * X, 120, .2 + .05 * Math.sin(t * .9)); for (let i = 0; i < 26; i++) { const s = i * 6.17; dot(g, '255,214,160', ((s * 173 + t * (3 + i % 4 * 2)) % 1344) * X, (120 + ((s * 61) % 420) + Math.sin(t * .4 + s) * 14) * X, 3, .22 + .2 * Math.sin(t * .8 + s)); } g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1; };
let E = { fw: 2, sm: 0, em: 0, ss: 3, lf: 0, fl: 4 };
const FIRE = { castle: TOR, cult: [[217, 285], [389, 295], [955, 295], [1125, 285]] };
/* the windmill's wheel: one clean blade copied round, so the whole wheel can turn */
let WH = null; const wheel = (g, im, t) => { const cx = 1073 * X, cy = 223.3 * X, R = 24.4 * X; if (!WH) { WH = document.createElement('canvas'); WH.width = WH.height = 80; const q = WH.getContext('2d'); for (let i = 0; i < 12; i++) { q.save(); q.translate(40, 40); q.rotate(i * Math.PI / 6); q.beginPath(); q.moveTo(0, 0); q.arc(0, 0, R, -Math.PI / 2 - .267, -Math.PI / 2 + .267); q.closePath(); q.clip(); q.drawImage(im, cx - 40, cy - 40, 80, 80, -40, -40, 80, 80); q.restore(); } } g.save(); g.translate(cx, cy); g.rotate(t * .8 + Math.sin(t * .23) * 1.2); g.drawImage(WH, -40, -40); g.restore(); };
const motes = (g, t, n, c, y0, y1, a = .26) => { g.globalCompositeOperation = 'lighter'; for (let i = 0; i < n; i++) { const s = i * 5.31; dot(g, c, ((s * 173 + t * (5 + i % 4 * 2)) % 1344) * X, (y0 + ((s * 61) % (y1 - y0)) + Math.sin(t * .4 + s) * 16) * X, 3.4, a + a * Math.sin(t * .8 + s)); } g.globalCompositeOperation = 'source-over'; };
const CONF = ['#ff5f8a', '#ffd23c', '#4ff0dc', '#8f6bff', '#ff8a3c', '#5dd66a'];
function extras(g, n, t, dt) {
  const add = (o) => { if (P.length < 260) P.push(o); };
  if (n === 'yard') {
    if ((E.sm -= dt) < 0) { E.sm = .16; add({ k: 'smoke', x: 157 * X + rn(-8, 8), y: 446 * X, vx: rn(4, 14), vy: rn(-46, -34), r: rn(14, 20), g: 15, l: 0, m: rn(4, 6) }); }
    if ((E.lf -= dt) < 0) { E.lf = rn(1.2, 3); const l = Math.random() < .5; add({ k: 'leaf', x: (l ? rn(20, 330) : rn(1040, 1320)) * X, y: rn(120, 300) * X, vx: rn(-14, 26), vy: rn(26, 44), r: rn(4, 7), a: rn(0, 6), l: 0, m: 9, c: ['#c8782a', '#b85a24', '#d6a23c'][Math.floor(rn(0, 3))] }); }
    g.globalCompositeOperation = 'lighter'; for (let i = 0; i < 16; i++) { const s = i * 7.13, x = (((s * 211) % 1344) + Math.sin(t * .31 + s) * 60 + Math.sin(t * .83 + s * 2) * 18) * X, y = (430 + ((s * 97) % 270) + Math.cos(t * .42 + s) * 30) * X, b = Math.max(0, Math.sin(t * (.7 + (i % 5) * .13) + s)); dot(g, '225,255,120', x, y, 15, b * .55); dot(g, '255,255,220', x, y, 4, b); } g.globalCompositeOperation = 'source-over';
  } else if (n === 'pier') {
    if ((E.fw -= dt) < 0) { E.fw = rn(1.6, 4.2); const z = [[400, 860, 40, 105], [975, 1230, 50, 150], [330, 385, 40, 90]][Math.random() < .5 ? 1 : Math.random() < .8 ? 0 : 2]; const c = ['255,110,160', '110,240,230', '255,214,110', '176,130,255', '150,255,140'][Math.floor(rn(0, 5))]; add({ k: 'rise', x: rn(z[0], z[1]) * X, y: 250 * X, ty: rn(z[2], z[3]) * X, l: 0, m: .9, c }); }
    g.globalCompositeOperation = 'lighter'; for (let i = 0; i < 22; i++) { const s = i * 3.77, b = Math.pow(Math.max(0, Math.sin(t * (1.3 + (i % 4) * .4) + s * 5)), 6), y = 424 + (i % 11) * 5.6; dot(g, '215,232,255', (735 + Math.sin(s * 9) * (12 + (y - 424) * .9)) * X, y * X, 6, b * .8); } g.globalCompositeOperation = 'source-over';
  } else if (n === 'castle' || n === 'cult') {
    if ((E.em -= dt) < 0) { E.em = .09; const q = FIRE[n][Math.floor(rn(0, FIRE[n].length))]; add({ k: 'ember', x: (q[0] + rn(-6, 6)) * X, y: q[1] * X, vx: rn(-10, 10), vy: rn(-70, -38), r: rn(2.5, 5), l: 0, m: rn(1.2, 2.6), s: rn(0, 6) }); }
    g.globalCompositeOperation = 'lighter'; for (let i = 0; i < 40; i++) { const s = i * 5.31, x = ((s * 173 + t * (5 + i % 4 * 2)) % 1344) * X, y = (80 + ((s * 61) % 520) + Math.sin(t * .4 + s) * 16) * X; dot(g, '255,214,150', x, y, 3.4, .28 + .28 * Math.sin(t * .8 + s)); } g.globalCompositeOperation = 'source-over';
  } else if (n === 'base') basement(g, t);
  else if (n === 'dookie') {
    if ((E.sm -= dt) < 0) { E.sm = .2; add({ k: 'smoke', c: '150,220,70', al: .3, x: (674 + rn(-34, 34)) * X, y: (400 + rn(-20, 10)) * X, vx: rn(-26, 22), vy: rn(-46, -20), r: rn(9, 18), g: 17, l: 0, m: rn(3, 5) }); }
    if ((E.bb = (E.bb || 0) - dt) < 0) { E.bb = rn(.25, .8); add({ k: 'bub', x: rn(1070, 1190) * X, y: 494 * X, vx: rn(-8, 8), vy: rn(-44, -24), r: rn(4, 10), l: 0, m: rn(2, 3.6), s: rn(0, 6) }); }
    /* rain on the glass, and lightning that lights up the whole bathroom */
    g.save(); g.beginPath(); g.moveTo(836 * X, 204 * X); g.lineTo(836 * X, 86 * X); g.quadraticCurveTo(842 * X, 48 * X, 868 * X, 28 * X); g.quadraticCurveTo(896 * X, 48 * X, 901 * X, 86 * X); g.lineTo(901 * X, 204 * X); g.closePath(); g.clip(); g.strokeStyle = 'rgba(200,225,255,.4)'; g.lineWidth = 1.6; g.beginPath(); for (let i = 0; i < 26; i++) { const x = 838 + (i * 37) % 70, y = 20 + (i * 53 + t * (190 + i % 5 * 30)) % 200; g.moveTo(x * X, y * X); g.lineTo((x - 3) * X, (y + 13) * X); } g.stroke();
    if ((E.fl -= dt) < -.7) { E.fl = rn(4, 9); } const u = -E.fl, F = u > 0 ? Math.max(Math.exp(-u * 14), u > .16 ? Math.exp(-(u - .16) * 7) * .9 : 0) : 0; if (F > .02) { g.fillStyle = `rgba(225,238,255,${F * .75})`; g.fillRect(830 * X, 20 * X, 80 * X, 190 * X); } g.restore(); if (F > .02) { g.fillStyle = `rgba(175,205,255,${F * .2})`; g.fillRect(-60, -60, 2040, 1200); }
    motes(g, t, 18, '200,220,170', 60, 560, .16);
  } else if (n === 'member') {
    /* the stage lights sweep about */
    g.globalCompositeOperation = 'lighter'; [[238, 50, '190,110,255'], [312, 90, '190,110,255'], [494, 118, '200,120,255'], [546, 118, '255,214,120'], [798, 118, '200,120,255'], [850, 118, '190,110,255'], [1030, 92, '255,220,130'], [1104, 50, '255,214,120']].forEach(([x, y, c], i) => { const a = (x < 672 ? -.45 : .45) * .55 + Math.sin(t * .55 + i * 1.3) * .42; g.save(); g.translate(x * X, y * X); g.rotate(a); const q = g.createLinearGradient(0, 0, 0, 620); q.addColorStop(0, `rgba(${c},.26)`); q.addColorStop(1, `rgba(${c},0)`); g.fillStyle = q; g.globalAlpha = .75 + .25 * Math.sin(t * 1.4 + i * 2); g.beginPath(); g.moveTo(-9, 0); g.lineTo(9, 0); g.lineTo(96, 620); g.lineTo(-96, 620); g.fill(); g.restore(); }); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; motes(g, t, 34, '215,170,255', 60, 600, .22);
  } else if (n === 'corner') motes(g, t, 26, '255,240,200', 60, 600, .2);
  else if (n === 'spark') {
    g.globalCompositeOperation = 'lighter'; for (let i = 0; i < 26; i++) { const s = i * 6.7, b = Math.pow(Math.max(0, Math.sin(t * (.9 + i % 4 * .25) + s)), 3), x = ((s * 151 + t * 7) % 660) * X, y = (60 + (s * 83) % 640 - Math.sin(t * .3 + s) * 14) * X; dot(g, i % 3 ? '255,250,200' : '255,170,230', x, y, 13, b * .55); g.globalAlpha = b; g.strokeStyle = '#fff'; g.lineWidth = 1.8; g.beginPath(); g.moveTo(x - 8 * b, y); g.lineTo(x + 8 * b, y); g.moveTo(x, y - 8 * b); g.lineTo(x, y + 8 * b); g.stroke(); } g.globalAlpha = 1; g.globalCompositeOperation = 'source-over';
    if ((E.bb = (E.bb || 0) - dt) < 0) { E.bb = rn(.3, .8); const q = [[700, 1000, 436, 462], [1090, 1230, 590, 640], [900, 1120, 690, 730]][Math.floor(rn(0, 3))]; add({ k: 'goo', x: rn(q[0], q[1]) * X, y: rn(q[2], q[3]) * X, r: rn(7, 15), l: 0, m: rn(1.4, 2.4) }); }
    if ((E.lf -= dt) < 0) { E.lf = rn(.4, 1); add({ k: 'drip', x: [888, 830, 800, 912][Math.floor(rn(0, 4))] * X, y: 345 * X, l: 0, m: .7, r: rn(3, 5) }); }
    for (let i = 0; i < 11; i++) { const s = i * 4.7, x = (720 + (s * 97) % 580 + Math.sin(t * 1.7 + s) * 40 + Math.sin(t * 4.3 + s * 2) * 15) * X, y = (90 + (s * 59) % 470 + Math.cos(t * 2.1 + s) * 26 + Math.sin(t * 6 + s) * 6) * X; g.fillStyle = 'rgba(220,235,255,.6)'; g.beginPath(); g.ellipse(x - 4, y - 4, 5, 2.4, .7, 0, 7); g.ellipse(x + 4, y - 4, 5, 2.4, -.7, 0, 7); g.fill(); g.fillStyle = '#15111a'; g.beginPath(); g.ellipse(x, y, 4, 3, 0, 0, 7); g.fill(); }
  } else if (n === 'bowl') {
    tubes(g, t, BTV, [4, 5, 4, 5, 4, 5], 'b', ['110,170,255', '255,110,200']);
    /* light thrown off the mirror ball */
    g.globalCompositeOperation = 'lighter'; const c = ['255,120,210', '110,240,230', '190,130,255', '255,225,130']; for (let i = 0; i < 64; i++) { const la = (i % 8) / 7, a = (i * .785 + Math.floor(i / 8) * .37 + t * .22) % 6.283, x = 672 + Math.sin(a) * (260 + la * 560), y = 60 + la * 660 + Math.cos(a) * 26, d = Math.cos(a) * .5 + .5; if (Math.abs(x - 672) < 190 && y > 150 && y < 290) continue; g.save(); g.translate(x * X, y * X); g.rotate(-.3); g.scale(1.5, .8); dot(g, c[i % 4], 0, 0, 11 + la * 8, .2 + d * .3); g.restore(); } for (let i = 0; i < 6; i++) { const a = t * .5 + i * 1.047, q = Math.max(0, Math.sin(t * 2 + i * 2)); dot(g, '255,255,255', (672 + Math.cos(a) * 34) * X, (81 + Math.sin(a * 1.3) * 32) * X, 26, q * .8); } g.globalAlpha = 1; g.globalCompositeOperation = 'source-over';
  } else if (n === 'farm') {
    if (L.farm.im[0]) wheel(g, L.farm.im[0], t);
    if ((E.sm -= dt) < 0) { E.sm = .5; add({ k: 'smoke', c: '235,240,245', al: .34, x: 397 * X, y: 286 * X, vx: rn(2, 12), vy: rn(-40, -26), r: rn(5, 8), g: 9, l: 0, m: rn(2, 3) }); }
    if ((E.lf -= dt) < 0) { E.lf = rn(.7, 1.6); add({ k: 'leaf', x: rn(-20, 1200) * X, y: rn(180, 420) * X, vx: rn(24, 60), vy: rn(8, 26), r: rn(3.5, 6), a: rn(0, 6), l: 0, m: 9, c: ['#ffffff', '#ffd9e6', '#fff0a8', '#8fce5a'][Math.floor(rn(0, 4))] }); }
    /* a light hops along the board path */
    const pt = [[253, 352], [295, 360], [336, 366], [374, 370], [416, 374], [485, 385], [519, 401], [539, 430], [580, 454], [629, 433], [690, 423], [745, 410], [793, 399], [842, 392], [932, 380], [975, 373], [1018, 365], [1057, 357], [1095, 349], [1129, 339]], u = (t * 3.2) % 30; g.globalCompositeOperation = 'lighter'; pt.forEach(([x, y], i) => { const b = Math.max(0, 1 - Math.abs(u - i) / 2.2); if (b > 0) { g.save(); g.translate(x * X, y * X); g.scale(1, .5); dot(g, '255,245,170', 0, 0, 46, b * .85); g.restore(); } }); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over';
  } else if (n === 'train') {
    if ((E.sm -= dt) < 0) { E.sm = .17; add({ k: 'smoke', c: '255,240,226', al: .42, x: (854 + rn(-5, 5)) * X, y: 302 * X, vx: rn(-34, -14), vy: rn(-58, -40), r: rn(12, 19), g: 21, l: 0, m: rn(2.6, 4) }); }
    if ((E.bb = (E.bb || 0) - dt) < 0) { E.bb = .3; add({ k: 'smoke', c: '255,255,255', al: .22, x: rn(690, 900) * X, y: 478 * X, vx: rn(-24, 24), vy: rn(-22, -8), r: rn(10, 18), g: 16, l: 0, m: rn(1.5, 2.6) }); }
    /* the station clock tells the real time */
    const D = new Date(), m = D.getMinutes() + D.getSeconds() / 60, hand = (a, l, w, c) => { g.strokeStyle = c; g.lineWidth = w; g.lineCap = 'round'; g.beginPath(); g.moveTo(407.4 * X - Math.sin(a) * 4, 295 * X + Math.cos(a) * 4); g.lineTo(407.4 * X + Math.sin(a) * l * X, 295 * X - Math.cos(a) * l * X); g.stroke(); }; hand((D.getHours() % 12 + m / 60) * .5236, 10.5, 5, '#2a1a12'); hand(m * .10472, 16.5, 3.6, '#2a1a12'); hand(D.getSeconds() * .10472, 17, 1.6, '#c62f20'); g.fillStyle = '#2a1a12'; g.beginPath(); g.arc(407.4 * X, 295 * X, 4, 0, 7); g.fill(); motes(g, t, 24, '255,214,150', 230, 640, .2);
  } else if (n === 'blvd') {
    g.globalCompositeOperation = 'lighter'; for (let i = 0; i < 44; i++) { const s = i * 7.7; dot(g, '225,232,255', ((s * 131) % 1344) * X, ((s * 47) % (i % 3 ? 90 : 300)) * X, 4, i % 3 || Math.abs((s * 131) % 1344 - 672) < 200 && (s * 47) % 300 > 235 ? .25 + .5 * Math.max(0, Math.sin(t * (.8 + i % 5 * .3) + s)) : 0); } dot(g, '255,60,50', 1247 * X, 60 * X, 34, Math.max(0, Math.sin(t * 2.4)) * .9); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over';
    for (let i = 0; i < 70; i++) { const s = i * 3.91, v = 22 + i % 5 * 7, y = ((s * 71 + t * v) % 800) - 20, x = (s * 157) % 1344 + Math.sin(t * .9 + s) * 16; g.save(); g.translate(x * X, y * X); g.rotate(t * (1 + i % 3 * .5) + s); g.scale(1, Math.cos(t * 3.2 + s)); g.fillStyle = CONF[i % 6]; g.fillRect(-6, -3, 12, 6); g.restore(); }
  }
  else if (n === 'ship') {
    if ((E.ss -= dt) < 0) { E.ss = rn(1.8, 5); const w = WIN[Math.floor(rn(0, 6))], r = w[0][0] > 672 || w[1][0] > 672; add({ k: 'shoot', w, x: (r ? rn(1010, 1200) : rn(150, 330)) * X, y: rn(10, 260) * X, vx: (r ? 1 : -1) * rn(700, 1100), vy: rn(120, 320), l: 0, m: .75 }); }
    const y = (142 + ((t * 38) % 248)) * X, q = g.createLinearGradient(0, y - 40, 0, y + 6); q.addColorStop(0, 'rgba(120,255,245,0)'); q.addColorStop(1, 'rgba(120,255,245,.10)'); g.save(); g.beginPath(); g.roundRect(448 * X, 142 * X, 446 * X, 244 * X, 14); g.clip(); g.fillStyle = q; g.fillRect(448 * X, y - 40, 446 * X, 46); g.fillStyle = 'rgba(0,0,0,.10)'; for (let i = 0; i < 88; i++) g.fillRect(448 * X, 142 * X + i * 4, 446 * X, 1); g.restore();
  }
  P = P.filter((o) => { o.l += dt; const k = o.l / o.m; if (k >= 1) { if (o.k === 'rise') for (let i = 0, N = 46; i < N; i++) { const a = i / N * 6.283 + rn(-.05, .05), v = rn(70, 150) * (i % 3 ? 1 : .55); add({ k: 'spark', x: o.x, y: o.ty, vx: Math.cos(a) * v, vy: Math.sin(a) * v, l: 0, m: rn(1, 1.7), c: o.c }); } return false; }
    if (o.vx != null) { o.x += o.vx * dt; o.y += o.vy * dt; }
    if (o.k === 'smoke') { o.vx += 5 * dt; o.r += o.g * dt; dot(g, o.c || '236,226,236', o.x, o.y, o.r, (o.al || .2) * Math.sin(Math.min(1, k * 3) * 1.57) * (1 - k)); }
    else if (o.k === 'leaf') { o.a += dt * 2; g.globalAlpha = Math.min(1, (1 - k) * 4); g.save(); g.translate(o.x + Math.sin(o.l * 2.2 + o.a) * 16, o.y); g.rotate(o.a); g.scale(1, .45 + .5 * Math.abs(Math.sin(o.l * 2.6))); g.fillStyle = o.c; g.beginPath(); g.ellipse(0, 0, o.r, o.r * .6, 0, 0, 7); g.fill(); g.restore(); }
    else if (o.k === 'bub') { const x = o.x + Math.sin(o.l * 2 + o.s) * 9; g.globalAlpha = .85 * Math.min(1, (1 - k) * 5); g.strokeStyle = '#e8f6ff'; g.lineWidth = 1.8; g.fillStyle = 'rgba(190,225,255,.18)'; g.beginPath(); g.arc(x, o.y, o.r, 0, 7); g.fill(); g.stroke(); g.fillStyle = '#fff'; g.beginPath(); g.arc(x - o.r * .35, o.y - o.r * .35, o.r * .2, 0, 7); g.fill(); }
    else if (o.k === 'goo') { const q = k < .8 ? k / .8 : 1, r = o.r * q; if (k < .8) { g.globalAlpha = .95; g.fillStyle = '#86b83a'; g.strokeStyle = '#33480f'; g.lineWidth = 2; g.beginPath(); g.arc(o.x, o.y, r, 3.14, 6.29); g.ellipse(o.x, o.y, r, r * .3, 0, 0, 3.15); g.fill(); g.stroke(); g.fillStyle = 'rgba(235,255,170,.85)'; g.beginPath(); g.ellipse(o.x - r * .35, o.y - r * .5, r * .22, r * .15, -.6, 0, 7); g.fill(); } else { g.globalAlpha = (1 - k) * 5; g.strokeStyle = '#c4ec74'; g.lineWidth = 2.4; g.beginPath(); g.ellipse(o.x, o.y, r * (1 + (k - .8) * 6), r * .3 * (1 + (k - .8) * 6), 0, 0, 7); g.stroke(); } }
    else if (o.k === 'drip') { g.globalAlpha = 1 - k * .3; g.fillStyle = '#8fc03c'; g.beginPath(); g.ellipse(o.x, o.y + k * k * 230, o.r, o.r * 1.7, 0, 0, 7); g.fill(); }
    else { g.globalCompositeOperation = 'lighter';
      if (o.k === 'ember') dot(g, k < .4 ? '255,190,90' : '255,110,40', o.x + Math.sin(o.l * 4 + o.s) * 9, o.y, o.r, (1 - k) * 1.1);
      else if (o.k === 'rise') { const y = o.y + (o.ty - o.y) * (1 - (1 - k) * (1 - k)); if (k > .15) dot(g, '255,230,190', o.x, y, 5, .8 * (1 - k * .5)); }
      else if (o.k === 'spark') { o.vx *= 1 - 1.5 * dt; o.vy = o.vy * (1 - 1.5 * dt) + 38 * dt; const a = (1 - k) * (k > .6 ? .5 + .5 * Math.sin(o.l * 40) : 1); dot(g, o.c, o.x, o.y, 9, a * .7); dot(g, '255,255,255', o.x, o.y, 3, a); }
      else if (o.k === 'shoot') { g.save(); g.beginPath(); o.w.forEach(([x, y], i) => (i ? g.lineTo(x * X, y * X) : g.moveTo(x * X, y * X))); g.closePath(); g.clip(); const q = g.createLinearGradient(o.x, o.y, o.x - o.vx * .13, o.y - o.vy * .13); q.addColorStop(0, `rgba(230,250,255,${.95 * (1 - k)})`); q.addColorStop(1, 'rgba(120,220,255,0)'); g.globalAlpha = 1; g.strokeStyle = q; g.lineWidth = 3; g.beginPath(); g.moveTo(o.x, o.y); g.lineTo(o.x - o.vx * .13, o.y - o.vy * .13); g.stroke(); g.restore(); }
      g.globalCompositeOperation = 'source-over'; }
    return true; });
  g.globalAlpha = 1;
}
/* paint the current place over the whole picture. dim darkens it when something has to be read on top. Returns false until a picture is there */
export function drawScene(g, w, h, dim = 0, people = null, front = true) {
  if (!want && !cur) nextScene(); const now = performance.now(), dt = Math.min(.05, (now - last) / 1000 || 0); last = now;
  if (want && want !== cur) { const o = L[want] || load(want); if (o.ok) { if (!cur) { cur = want; fade = 0; } else { fade -= dt * 2.4; if (fade <= 0) { fade = 0; cur = want; P = []; } } } } else if (fade < 1) fade = Math.min(1, fade + dt * 1.8);
  if (!cur || !L[cur]) return false; const t = now / 1000 % 5200, k = w / 1920;
  g.save(); g.scale(k, h / 1080); const z = 1.022 + .006 * Math.sin(t * .11), sx = Math.sin(t * .09) * 11, sy = Math.sin(t * .13) * 5; g.translate(960 + sx, 540 + sy); g.scale(z, z); g.translate(-960, -540);
  g.drawImage(pix(L[cur], t), 0, 0, 1920, 1080); extras(g, cur, t, dt); visitors(g, cur, t, dt, !!dim || front === 'ground'); if (people) people(g, SC[cur].rows, t); g.restore(); if (front === true) { g.save(); g.scale(k, h / 1080); paint(g, t, 1); g.restore(); }
  if (dim || fade < 1) { g.fillStyle = `rgba(10,5,26,${1 - (1 - dim) * fade})`; g.fillRect(0, 0, w, h); } return true;
}
