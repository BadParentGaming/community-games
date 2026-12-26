// The table everything is played on: solid 3D dice, the board frame, brass name plates, clocks and player rows. Used by Who Dookied? and Cult Domination.
import { rrect } from './cg-games.js';
import { panel } from './cg-paint.js';
import { L, F, OL, T, F7, man } from './cg-bowling-derby.js';

const cl = (v, a, b) => Math.max(a, Math.min(b, v)), hex = (c) => [1, 3, 5].map((i) => parseInt(c.substr(i, 2), 16)), mix = (c, d, k) => { const a = hex(c), b = hex(d); return `rgb(${a.map((v, i) => Math.round(v + (b[i] - v) * k)).join()})`; };
export { mix };
/* ---- dice: a real cube. It tumbles and then settles on the number that was rolled ---- */
const mul = (A, B) => { const o = []; for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[c + 3] + A[r * 3 + 2] * B[c + 6]); return o; };
const RX = (a) => { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }, RY = (a) => { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }, RZ = (a) => { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; };
const FC = [[1, [0, 0, 1], [1, 0, 0], [0, 1, 0]], [6, [0, 0, -1], [-1, 0, 0], [0, 1, 0]], [2, [0, 1, 0], [1, 0, 0], [0, 0, -1]], [5, [0, -1, 0], [1, 0, 0], [0, 0, 1]], [3, [1, 0, 0], [0, 0, -1], [0, 1, 0]], [4, [-1, 0, 0], [0, 0, 1], [0, 1, 0]]];
const UP = { 1: RX(0), 6: RY(Math.PI), 2: RX(Math.PI / 2), 5: RX(-Math.PI / 2), 3: RY(-Math.PI / 2), 4: RY(Math.PI / 2) };
const PIP = { 1: [[0, 0]], 2: [[-1, -1], [1, 1]], 3: [[-1, -1], [0, 0], [1, 1]], 4: [[-1, -1], [1, -1], [-1, 1], [1, 1]], 5: [[-1, -1], [1, -1], [0, 0], [-1, 1], [1, 1]], 6: [[-1, -1], [1, -1], [-1, 0], [1, 0], [-1, 1], [1, 1]] };
/* n: the number it lands on. u: 0 just thrown, 1 lying still. o: {c body, p pips, i which die, dim, win} */
export const die3 = (g, x, y, s, n, u, o = {}) => {
  const i = o.i || 0, k = 1 - cl(u, 0, 1), a = k * k * 11, hop = o.still ? 0 : Math.abs(Math.sin(k * k * 9)) * k * s * 0.8, body = o.c || '#fdfaff', pip = o.p || '#5a1fa8', e = s * 0.4;
  let M = mul(mul(RX(0.5), RY(i % 2 ? 0.42 : -0.42)), RZ((i % 2 ? 0.14 : -0.12) + (i > 1 ? 0.1 : 0))); M = mul(mul(M, mul(RX(a * (i % 2 ? 1 : -0.8)), RY(a * 0.7))), UP[n] || UP[1]);
  const V = (p) => [M[0] * p[0] + M[1] * p[1] + M[2] * p[2], M[3] * p[0] + M[4] * p[1] + M[5] * p[2], M[6] * p[0] + M[7] * p[1] + M[8] * p[2]];
  g.save(); if (o.dim) g.globalAlpha *= 0.5; g.fillStyle = 'rgba(0,0,0,.36)'; g.beginPath(); g.ellipse(x + s * 0.05, y + s * 0.54, s * (0.56 - hop / s * 0.2), s * 0.15, 0, 0, 7); g.fill();
  if (o.win) { const q = g.createRadialGradient(x, y, s * 0.2, x, y, s * 1.05); q.addColorStop(0, 'rgba(255,225,74,.75)'); q.addColorStop(1, 'rgba(255,225,74,0)'); g.fillStyle = q; g.fillRect(x - s * 1.1, y - s * 1.1, s * 2.2, s * 2.2); }
  g.translate(x, y - hop); g.lineJoin = 'round';
  const S = FC.map(([m, nn, uu, vv]) => ({ m, n: V(nn), u: V(uu), v: V(vv) })).filter((f) => f.n[2] > 0.02).sort((p, q) => p.n[2] - q.n[2]);
  const quad = (f, z) => { g.beginPath(); [[-1, -1], [1, -1], [1, 1], [-1, 1]].forEach(([p, q], j) => { const X = (f.n[0] + p * f.u[0] + q * f.v[0]) * z, Y = (f.n[1] + p * f.u[1] + q * f.v[1]) * z; j ? g.lineTo(X, Y) : g.moveTo(X, Y); }); g.closePath(); };
  g.strokeStyle = '#150c22'; g.lineWidth = s * 0.26; S.forEach((f) => { quad(f, e); g.stroke(); });
  S.forEach((f) => { const lit = cl(0.62 + 0.5 * (-f.n[0] * 0.35 - f.n[1] * 0.5 + f.n[2] * 0.62), 0.45, 1.12), c = lit < 1 ? mix(body, '#24123f', (1 - lit) * 0.95) : mix(body, '#ffffff', 0.5); g.fillStyle = g.strokeStyle = c; g.lineWidth = s * 0.15; quad(f, e); g.fill(); g.stroke(); });
  S.forEach((f) => { g.save(); g.transform(f.u[0] * e, f.u[1] * e, f.v[0] * e, f.v[1] * e, f.n[0] * e * 1.17, f.n[1] * e * 1.17); (PIP[f.m] || []).forEach(([p, q]) => { const r = f.m === 1 ? 0.27 : 0.2; g.fillStyle = 'rgba(0,0,0,.28)'; g.beginPath(); g.arc(p * 0.56, q * 0.56 - 0.05, r * 1.06, 0, 7); g.fill(); g.fillStyle = pip; g.beginPath(); g.arc(p * 0.56, q * 0.56, r, 0, 7); g.fill(); g.fillStyle = 'rgba(255,255,255,.35)'; g.beginPath(); g.arc(p * 0.56 - r * 0.3, q * 0.56 + r * 0.35, r * 0.28, 0, 7); g.fill(); }); g.restore(); });
  g.restore();
};
/* a die nobody has thrown yet turns slowly in the air */
export const idle3 = (g, x, y, s, t, o = {}) => { g.save(); g.globalAlpha *= 0.9; const k = 0.55 + 0.16 * Math.sin(t * 0.9 + (o.i || 0) * 2); die3(g, x, y + Math.sin(t * 2 + (o.i || 0)) * s * 0.05, s, 1 + ((o.i || 0) * 4) % 6, k, Object.assign({ still: 1 }, o)); g.restore(); };

/* ---- frame around the board: dark wood, a gold line and a gem in each corner. Painted once ---- */
const FR = {}; export const frame = (g, x, y, w, h, gem = '#b48cff') => { const b = 24, m = 40, key = [w | 0, h | 0, gem].join(); let c = FR[key]; if (!c) { c = FR[key] = document.createElement('canvas'); const W2 = w + (b + m) * 2, H2 = h + (b + m) * 2; c.width = W2; c.height = H2; const q = c.getContext('2d'); q.translate(b + m, b + m);
    q.save(); q.shadowColor = 'rgba(0,0,0,.7)'; q.shadowBlur = 34; q.shadowOffsetY = 14; q.fillStyle = '#2a1408'; rrect(q, -b, -b, w + b * 2, h + b * 2, 20); q.fill(); q.restore();
    const G = q.createLinearGradient(0, -b, w * 0.4, h + b); [['#8a4c22', 0], ['#5a2c12', 0.35], ['#7a4320', 0.6], ['#3c1c0a', 1]].forEach(([k, p]) => G.addColorStop(p, k)); q.fillStyle = G; rrect(q, -b, -b, w + b * 2, h + b * 2, 20); q.fill();
    q.save(); rrect(q, -b, -b, w + b * 2, h + b * 2, 20); q.clip(); for (let i = 0; i < 90; i++) { const v = (i * 97) % 100 / 100, top = i % 4; q.strokeStyle = i % 3 ? 'rgba(30,10,0,.18)' : 'rgba(255,190,120,.12)'; q.lineWidth = 1 + i % 2; q.beginPath(); if (top < 2) { const yy = (top ? h : -b) + v * b; q.moveTo(-b + (i * 173) % w, yy); q.lineTo(-b + (i * 173) % w + 260, yy + 1); } else { const xx = (top === 3 ? w : -b) + v * b; q.moveTo(xx, -b + (i * 151) % h); q.lineTo(xx + 1, -b + (i * 151) % h + 220); } q.stroke(); } q.restore();
    const gold = q.createLinearGradient(0, 0, w, h); [['#fff0b0', 0], ['#d99a2a', 0.25], ['#ffe08a', 0.5], ['#a86a14', 0.75], ['#ffe9a0', 1]].forEach(([k, p]) => gold.addColorStop(p, k));
    q.strokeStyle = '#1a0c04'; q.lineWidth = 3; rrect(q, -b, -b, w + b * 2, h + b * 2, 20); q.stroke(); q.strokeStyle = gold; q.lineWidth = 3; rrect(q, -b + 5, -b + 5, w + b * 2 - 10, h + b * 2 - 10, 16); q.stroke(); q.lineWidth = 6; q.strokeRect(-3, -3, w + 6, h + 6); q.strokeStyle = '#1a0c04'; q.lineWidth = 2; q.strokeRect(-7, -7, w + 14, h + 14); q.strokeRect(0, 0, w, h);
    [[-9, -9], [w + 9, -9], [-9, h + 9], [w + 9, h + 9]].forEach(([a, d]) => { q.save(); q.translate(a, d); q.rotate(0.7854); q.fillStyle = gold; q.strokeStyle = '#1a0c04'; q.lineWidth = 2.5; rrect(q, -15, -15, 30, 30, 5); q.fill(); q.stroke(); const z = q.createLinearGradient(-9, -9, 9, 9); z.addColorStop(0, '#fff'); z.addColorStop(0.3, gem); z.addColorStop(1, mix(gem, '#000000', 0.55)); q.fillStyle = z; rrect(q, -9, -9, 18, 18, 3); q.fill(); q.stroke(); q.restore(); }); }
  g.drawImage(c, x - b - m, y - b - m); };
/* soft dark edges, so the board gets the attention */
let VG = null; export const vignette = (g, w, h, a = 0.62) => { if (!VG) { VG = document.createElement('canvas'); VG.width = 192; VG.height = 108; const q = VG.getContext('2d'), z = q.createRadialGradient(96, 54, 30, 96, 54, 112); z.addColorStop(0, 'rgba(8,2,20,0)'); z.addColorStop(1, 'rgba(8,2,20,1)'); q.fillStyle = z; q.fillRect(0, 0, 192, 108); } g.save(); g.globalAlpha = a; g.drawImage(VG, 0, 0, w, h); g.restore(); };
/* the edge of the board falls into shade */
export const inner = (g, x, y, w, h, a = 0.42) => { [[x, y, 0, 1, w, 46], [x, y + h - 34, 0, -1, w, 34], [x, y, 1, 0, 34, h], [x + w - 34, y, -1, 0, 34, h]].forEach(([X, Y, dx, dy, W2, H2]) => { const q = dy ? g.createLinearGradient(0, dy > 0 ? Y : Y + H2, 0, dy > 0 ? Y + H2 : Y) : g.createLinearGradient(dx > 0 ? X : X + W2, 0, dx > 0 ? X + W2 : X, 0); q.addColorStop(0, `rgba(10,2,18,${a})`); q.addColorStop(1, 'rgba(10,2,18,0)'); g.fillStyle = q; g.fillRect(X, Y, W2, H2); }); };
/* a clock ring that empties */
export const clock = (g, x, y, r, left, all) => { const k = cl(left / Math.max(1, all), 0, 1), hot = left <= 5, c = hot ? '#ff6b5b' : left <= 10 ? '#ffb02a' : '#4ff0dc'; g.save(); g.lineCap = 'round'; g.fillStyle = '#0c0620'; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); g.strokeStyle = '#3a2870'; g.lineWidth = r * 0.2; g.beginPath(); g.arc(x, y, r * 0.86, 0, 7); g.stroke(); g.strokeStyle = c; g.beginPath(); g.arc(x, y, r * 0.86, -1.5708, -1.5708 + 6.2832 * k); g.stroke(); g.restore(); T(g, String(Math.ceil(left)), x, y + 1, r * (left > 99 ? 0.66 : 0.86), hot ? '#ff9a8a' : '#fff', 'center', 3); };
/* text that always fits */
export const fitT = (g, s, x, y, z, max, col, al, ol) => { s = String(s); g.font = z + 'px ' + L; const w = g.measureText(s).width; T(g, s, x, y, w > max ? z * max / w : z, col, al, ol); };
export const fitF = (g, s, x, y, z, max, col, al) => { s = String(s); g.font = '700 ' + z + 'px ' + F; const w = g.measureText(s).width; F7(g, s, x, y, w > max ? z * max / w : z, col, al); };
/* a player's portrait: head and shoulders in a round window */
export const face = (g, av, x, y, r, c = '#4a2f8a', ring = '#d3b2ff') => { g.save(); g.beginPath(); g.arc(x, y, r, 0, 7); const q = g.createLinearGradient(0, y - r, 0, y + r); q.addColorStop(0, mix(c, '#ffffff', 0.35)); q.addColorStop(1, mix(c, '#000000', 0.25)); g.fillStyle = q; g.fill(); g.clip(); const big = av && av.w && av.h ? cl(av.h / av.w, 1, 2.6) : 1.6; man(g, av, x, y - r * 0.92 + r * 1.75 * Math.max(1.25, big), r * 1.75 * Math.max(1.25, big), { pose: 'neutral', shadow: false }); g.restore(); g.strokeStyle = '#0c0620'; g.lineWidth = r * 0.22; g.beginPath(); g.arc(x, y, r, 0, 7); g.stroke(); g.strokeStyle = ring; g.lineWidth = r * 0.13; g.stroke(); };
/* heading of a side panel */
export const head = (g, s, x, y, w, col = '#ffd77a') => { fitT(g, s, x + w / 2, y + 27, 27, w - 40, col, 'center', 5); const q = g.createLinearGradient(x + 20, 0, x + w - 20, 0); q.addColorStop(0, 'rgba(211,178,255,0)'); q.addColorStop(0.5, 'rgba(211,178,255,.8)'); q.addColorStop(1, 'rgba(211,178,255,0)'); g.fillStyle = q; g.fillRect(x + 20, y + 48, w - 40, 2); };
/* a line of light that runs over something once in a while */
export const shine = (g, x, y, w, h, t, every = 5) => { const u = (t % every) / 0.9; if (u > 1) return; g.save(); g.beginPath(); g.rect(x, y, w, h); g.clip(); const X = x + (w + h) * u - h, q = g.createLinearGradient(X - 30, 0, X + 40, 0); q.addColorStop(0, 'rgba(255,255,255,0)'); q.addColorStop(0.5, 'rgba(255,255,255,.4)'); q.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = q; g.fillRect(x, y, w, h); g.restore(); };
void panel; void OL;
