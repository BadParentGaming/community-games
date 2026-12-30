/* Spot the Fake: draws a scene from cg-mole-scene.js */
import { spr } from './cg-sets.js';
import { man } from './cg-bowling-derby.js';
import { put, pic_ } from './cg-mole-props.js';
import { SW, SH, BACKS, PROPS, PARTS } from './cg-mole-scene.js';
/* one character, with a piece of what they wear in another color. Only the hues of that piece move, so shading and outlines stay as they were painted */
const dyed = (g, v, q, P) => {
  const W = Math.ceil(q.s * 1.9), H = Math.ceil(q.s * 1.25), c = document.createElement('canvas'), x = c.getContext('2d', { willReadFrequently: true }); c.width = W; c.height = H; man(x, v, W / 2, H - 8, q.s, { shadow: false, pose: q.p, flip: !!q.f }); const d = x.getImageData(0, 0, W, H), p = d.data, [, lo, hi, sm, vm, was] = P, span = (hi - lo + 360) % 360;
  for (let i = 0; i < p.length; i += 4) { if (p[i + 3] < 8) continue; const r = p[i] / 255, gg = p[i + 1] / 255, b = p[i + 2] / 255, M = Math.max(r, gg, b), m = Math.min(r, gg, b), D = M - m; if (D < 0.04 || M < vm || D / M < sm) continue; let h = M === r ? ((gg - b) / D + 6) % 6 : M === gg ? (b - r) / D + 2 : (r - gg) / D + 4; h *= 60; if ((h - lo + 360) % 360 > span) continue; let nh = (q.t + ((h - was + 540) % 360 - 180) * 0.6 + 360) % 360 / 60; const S = Math.min(1, D / M * (P[3] < 0.25 ? 1.35 : 1)), V = M, C = V * S, X = C * (1 - Math.abs(nh % 2 - 1)), k = V - C, [R, G, B] = nh < 1 ? [C, X, 0] : nh < 2 ? [X, C, 0] : nh < 3 ? [0, C, X] : nh < 4 ? [0, X, C] : nh < 5 ? [X, 0, C] : [C, 0, X]; p[i] = (R + k) * 255; p[i + 1] = (G + k) * 255; p[i + 2] = (B + k) * 255; }
  x.putImageData(d, 0, 0); g.fillStyle = 'rgba(0,0,0,.25)'; g.beginPath(); g.ellipse(q.x, q.y, q.s * 0.24, q.s * 0.04, 0, 0, 7); g.fill(); g.drawImage(c, q.x - W / 2, q.y - H + 8);
};
/* coins and carrots have their own pictures */
const art = (n) => (n === 'cult_coin' || n === 'gold_carrot' ? spr(n) : pic_(n));
/* the painting itself. avOf: a character's name to its picture. Kept once every picture in it has loaded */
const PC = {};
export const paint = (s, avOf) => {
  const key = JSON.stringify(s), had = PC[key]; if (had && (had.ok || performance.now() - had.at < 250)) return had.c; const c = had ? had.c : document.createElement('canvas'), g = c.getContext('2d'); c.width = SW; c.height = SH; let ok = 1; const B = spr(BACKS[s.b]);
  if (B && B.naturalWidth) { const k = Math.max(SW / B.naturalWidth, SH / B.naturalHeight), w = B.naturalWidth * k, h = B.naturalHeight * k; g.drawImage(B, (SW - w) / 2, (SH - h) / 2, w, h); g.fillStyle = 'rgba(12,6,30,.16)'; g.fillRect(0, 0, SW, SH); } else { ok = 0; g.fillStyle = '#2a1450'; g.fillRect(0, 0, SW, SH); }
  s.o.forEach((q) => { if (q.k) { const v = avOf(q.k), im = posed(q.k); if (!im) ok = 0; if (v && im && q.t != null && PARTS[q.k]) dyed(g, v, q, PARTS[q.k]); else if (v) man(g, v, q.x, q.y, q.s, { shadow: true, pose: q.p, flip: !!q.f }); return; } const I = art(q.n); if (!I) { ok = 0; return; } g.fillStyle = 'rgba(0,0,0,.28)'; g.beginPath(); g.ellipse(q.x, q.y - 3, q.s * 0.46, q.s * 0.075, 0, 0, 7); g.fill(); g.save(); g.translate(q.x, 0); if (q.f) g.scale(-1, 1); if (I === pic_(q.n)) put(g, q.n, 0, q.y, q.s, q.c ? { col: q.c } : {}); else g.drawImage(I, -q.s / 2, q.y - q.s, q.s, q.s); g.restore(); });
  const ks = Object.keys(PC); if (!had && ks.length > 7) delete PC[ks[0]]; PC[key] = { c, ok, at: performance.now() }; return c;
};
/* is this character's sheet of poses here yet? Asking also starts it loading */
const posed = (k) => { const i = spr('pose_' + k); return i && i.naturalWidth ? i : null; };
export const warmScene = (pool) => { (pool || []).forEach(posed); BACKS.forEach((b) => spr(b)); Object.keys(PROPS).forEach(art); };
