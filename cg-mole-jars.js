// WHO'S THE MOLE: the jars for Jellybean Jar. A different shape every time, and every bean in it is really drawn.
const JB = ['#ff4f6b', '#ffb51f', '#7ed957', '#4fb3ff', '#c07aff', '#ff8a2a', '#fff1d6', '#ff7ac0', '#2fc9b0'], INK = '#1c0f24';
const sm = (a, b, t) => { const k = Math.min(1, Math.max(0, (t - a) / (b - a))); return k * k * (3 - 2 * k); };
/* w(t): half the width at a height, from 0 at the rim to 1 at the bottom. y0 and y1: rim and bottom on a 520 by 640 picture */
export const JARS = {
  classic: { y0: 132, y1: 572, w: () => 192 },
  bowl: { y0: 140, y1: 606, top: 'rim', w: (t) => Math.max(t < 0.12 ? 128 : 0, 226 * Math.sqrt(Math.max(0, 1 - ((t - 0.57) / 0.5) ** 2))) },
  tall: { y0: 96, y1: 610, top: 'lid', w: () => 112 },
  hourglass: { y0: 104, y1: 608, top: 'lid', w: (t) => 62 + 148 * Math.abs(2 * t - 1) ** 1.25 },
  flask: { y0: 100, y1: 606, top: 'cork', w: (t) => 52 + 172 * sm(0.24, 1.02, t) ** 0.85 },
  bottle: { y0: 100, y1: 610, top: 'cork', w: (t) => 50 + 108 * sm(0.2, 0.42, t) },
  squat: { y0: 290, y1: 606, top: 'knob', w: (t) => 236 - 34 * (1 - sm(0, 0.22, t)) },
  carrot: { y0: 150, y1: 616, top: 'leaf', w: (t) => 12 + 168 * Math.max(0, 1 - t) ** 0.62 * (0.76 + 0.24 * sm(0, 0.12, t)) },
  vase: { y0: 110, y1: 608, top: 'rim', w: (t) => 128 + 78 * Math.sin(t * 8.4 + 0.5) - 18 * t },
};
const NAMES = Object.keys(JARS);
/* three different jars in every game */
export const jarOf = (rng, w) => { const a = NAMES.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rng() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a[w % a.length]; };
/* half the width at a real height, with the corners at the bottom rounded off */
const half = (J, y) => { const t = Math.min(1, Math.max(0, (y - J.y0) / (J.y1 - J.y0))), e = Math.max(0, y - (J.y1 - 40)) / 40; return Math.max(6, J.w(t) - (J.top === 'leaf' ? 0 : 40 * (1 - Math.sqrt(Math.max(0, 1 - e * e))))); };
const outline = (g, J, pad = 0) => { g.beginPath(); for (let y = J.y0; y <= J.y1; y += 4) { const x = 260 - half(J, y) - pad; y === J.y0 ? g.moveTo(x, y) : g.lineTo(x, y); } g.lineTo(260 - half(J, J.y1) - pad, J.y1 + pad); g.lineTo(260 + half(J, J.y1) + pad, J.y1 + pad); for (let y = J.y1; y >= J.y0; y -= 4) g.lineTo(260 + half(J, y) + pad, y); g.closePath(); };
const bean = (g, x, y, a, z, col) => { g.save(); g.translate(x, y); g.rotate(a); g.scale(z, z); g.beginPath(); g.ellipse(0, 0, 14.5, 9.6, 0, 0, 7); g.fillStyle = col; g.fill(); g.lineWidth = 2; g.strokeStyle = 'rgba(30,12,30,.75)'; g.stroke(); g.beginPath(); g.ellipse(-4, -3.4, 5, 2.4, -0.3, 0, 7); g.fillStyle = 'rgba(255,255,255,.65)'; g.fill(); g.restore(); };
const TOPS = {
  rim: (g, w, y) => { g.beginPath(); g.ellipse(260, y, w + 12, 13, 0, 0, 7); g.fillStyle = 'rgba(205,235,255,.4)'; g.fill(); g.lineWidth = 7; g.strokeStyle = INK; g.stroke(); g.lineWidth = 3; g.strokeStyle = 'rgba(235,250,255,.9)'; g.stroke(); },
  lid: (g, w, y) => { const G = g.createLinearGradient(260 - w, 0, 260 + w, 0); G.addColorStop(0, '#a86a12'); G.addColorStop(0.3, '#ffe08a'); G.addColorStop(0.6, '#f2b632'); G.addColorStop(1, '#8a5208'); g.fillStyle = G; g.strokeStyle = INK; g.lineWidth = 7; g.beginPath(); g.roundRect(260 - w - 14, y - 46, w * 2 + 28, 54, 12); g.fill(); g.stroke(); g.lineWidth = 3; g.strokeStyle = 'rgba(90,50,5,.5)'; for (let x = 260 - w; x < 260 + w; x += 16) { g.beginPath(); g.moveTo(x, y - 34); g.lineTo(x, y - 2); g.stroke(); } },
  cork: (g, w, y) => { g.fillStyle = '#c98f52'; g.strokeStyle = INK; g.lineWidth = 7; g.beginPath(); g.moveTo(260 - w - 2, y - 62); g.lineTo(260 + w + 2, y - 62); g.lineTo(260 + w - 8, y + 22); g.lineTo(260 - w + 8, y + 22); g.closePath(); g.fill(); g.stroke(); g.fillStyle = 'rgba(90,50,20,.5)'; [[-22, -40], [14, -30], [-6, -12], [26, -48], [-30, -8], [20, 2]].forEach(([a, b]) => { g.beginPath(); g.ellipse(260 + a, y + b, 5, 3, 0.4, 0, 7); g.fill(); }); g.lineWidth = 7; g.strokeStyle = INK; g.beginPath(); g.roundRect(260 - w - 10, y - 8, w * 2 + 20, 18, 9); g.stroke(); g.fillStyle = 'rgba(225,245,255,.75)'; g.fill(); },
  knob: (g, w, y) => { const G = g.createLinearGradient(0, y - 110, 0, y); G.addColorStop(0, '#ff9ad8'); G.addColorStop(1, '#b32f86'); g.fillStyle = G; g.strokeStyle = INK; g.lineWidth = 7; g.beginPath(); g.moveTo(260 - w - 12, y + 6); g.quadraticCurveTo(260 - w * 0.8, y - 74, 260, y - 78); g.quadraticCurveTo(260 + w * 0.8, y - 74, 260 + w + 12, y + 6); g.closePath(); g.fill(); g.stroke(); g.beginPath(); g.arc(260, y - 98, 26, 0, 7); g.fillStyle = '#ffd84d'; g.fill(); g.stroke(); g.fillStyle = 'rgba(255,255,255,.55)'; g.beginPath(); g.ellipse(190, y - 44, 44, 9, -0.3, 0, 7); g.fill(); g.beginPath(); g.arc(252, y - 107, 7, 0, 7); g.fill(); },
  leaf: (g, w, y) => { g.strokeStyle = INK; g.lineWidth = 6; [[-0.75, 104, '#3f9a3a'], [0.75, 104, '#3f9a3a'], [-0.36, 128, '#57bd49'], [0.36, 128, '#57bd49'], [0, 138, '#7ed957']].forEach(([a, L, c]) => { g.save(); g.translate(260, y + 4); g.rotate(a); g.fillStyle = c; g.beginPath(); g.moveTo(-9, 0); g.bezierCurveTo(-40, -L * 0.4, -24, -L * 0.8, 0, -L); g.bezierCurveTo(24, -L * 0.8, 40, -L * 0.4, 9, 0); g.closePath(); g.fill(); g.stroke(); g.restore(); }); g.fillStyle = '#e8a02a'; g.lineWidth = 7; g.beginPath(); g.roundRect(260 - w - 10, y - 14, w * 2 + 20, 28, 12); g.fill(); g.stroke(); g.fillStyle = 'rgba(255,255,255,.4)'; g.fillRect(260 - w + 6, y - 7, w * 1.1, 6); },
};
/* the whole picture. rng: the same numbers on every screen, so everybody sees the same jar */
export const paintJar = (c, name, n, rng) => {
  const J = JARS[name], g = c.getContext('2d'), glass = !!J.top; let A = 0; for (let y = J.y0; y < J.y1; y += 4) A += half(J, y) * 8;
  /* how full it is, and how big the beans are, changes too. So a full jar doesn't mean a lot of beans */
  const fill = (glass ? 0.6 : 0.55) + rng() * 0.34; let z = Math.sqrt(A * fill / (470 * n)), R = null; const top = J.y0 + (J.top === 'cork' ? 34 : 14);
  for (let k = 0; k < 60 && !R; k++) { const rows = []; let left = n, y = J.y1 - 11 * z; while (left > 0 && y > top) { const w = half(J, y) - 13 * z, m = Math.min(left, Math.max(1, Math.round(w * 2 / (26 * z)))); if (w > 3) { rows.push([y, w, m]); left -= m; } y -= 17.6 * z; } if (left > 0) z *= 0.985; else R = rows; }
  if (glass) { outline(g, J); const G = g.createLinearGradient(0, J.y0, 0, J.y1); G.addColorStop(0, 'rgba(190,225,255,.2)'); G.addColorStop(1, 'rgba(120,150,210,.34)'); g.fillStyle = G; g.fill(); g.save(); outline(g, J, 2); g.clip(); }
  (R || []).reverse().forEach(([y, w, m], q) => { const full = Math.max(m, Math.floor(w * 2 / (26 * z))), sp = w * 2 / full, off = q === 0 ? (full - m) * sp * rng() : 0, sh = (rng() - 0.5) * 12 * z; for (let j = 0; j < m; j++) { const x = 260 - w + off + sp * (j + 0.5) + sh + (rng() - 0.5) * 9 * z; bean(g, Math.min(260 + w, Math.max(260 - w, x)), y + (rng() - 0.5) * 9 * z, rng() * 6.28, z, JB[Math.floor(rng() * JB.length)]); } });
  if (glass) {
    /* shine down both sides, following the shape of the glass */ g.lineCap = 'round'; [[-1, 0.8, 15, 0.42], [-1, 0.62, 5, 0.32], [1, 0.86, 8, 0.24]].forEach(([s, k, lw, al]) => { g.beginPath(); for (let t = 0.12; t < 0.86; t += 0.02) { const y = J.y0 + (J.y1 - J.y0) * t, x = 260 + s * half(J, y) * k; t === 0.12 ? g.moveTo(x, y) : g.lineTo(x, y); } g.lineWidth = lw; g.strokeStyle = `rgba(255,255,255,${al})`; g.stroke(); }); g.restore();
    g.lineJoin = 'round'; outline(g, J, 3); g.lineWidth = 9; g.strokeStyle = INK; g.stroke(); outline(g, J, 1); g.lineWidth = 3; g.strokeStyle = 'rgba(215,240,255,.85)'; g.stroke(); TOPS[J.top](g, half(J, J.y0), J.y0); }
  return c; };
