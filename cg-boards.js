// The Bad Parent Party boards. Each board is a set of spaces with arrows between them, plus a painted picture.
// Space kinds: b +3, r -3, i item, e event, t opossum thief, p Penalty Box, v showdown, w Wheel of Doom, s shop, g the gate (start)
const curve = (P, n) => { /* n evenly spaced points along a smooth line through P, not counting the ends */
  const Q = []; for (let i = 0; i < P.length - 1; i++) { const a = P[i - 1] || P[i], b = P[i], c = P[i + 1], d = P[i + 2] || c; for (let k = 0; k < 40; k++) { const t = k / 40, f = (m) => 0.5 * (2 * b[m] + (c[m] - a[m]) * t + (2 * a[m] - 5 * b[m] + 4 * c[m] - d[m]) * t * t + (3 * b[m] - a[m] - 3 * c[m] + d[m]) * t * t * t); Q.push([f(0), f(1)]); } } Q.push(P[P.length - 1]);
  const L = [0]; for (let i = 1; i < Q.length; i++) L.push(L[i - 1] + Math.hypot(Q[i][0] - Q[i - 1][0], Q[i][1] - Q[i - 1][1])); const T = L[L.length - 1], o = []; for (let k = 1; k <= n; k++) { const w = T * k / (n + 1); let i = 1; while (L[i] < w) i++; const u = (w - L[i - 1]) / (L[i] - L[i - 1]); o.push([Q[i - 1][0] + (Q[i][0] - Q[i - 1][0]) * u, Q[i - 1][1] + (Q[i][1] - Q[i - 1][1]) * u]); } return { o, Q }; };
const make = (def) => { const N = [], id = {}, lines = []; Object.keys(def.J).forEach((k) => { const [x, y, t] = def.J[k]; id[k] = N.length; N.push({ x, y, t, n: [], j: k }); });
  def.S.forEach(([a, b, via, kinds]) => { const A = N[id[a]], B = N[id[b]], c = curve([[A.x, A.y], ...via, [B.x, B.y]], kinds.length); lines.push(c.Q); let p = id[a]; [...kinds].forEach((t, i) => { const [x, y] = c.o[i], star = t === 'B'; N.push({ x: Math.round(x), y: Math.round(y), t: t.toLowerCase(), n: [], star }); N[p].n.push(N.length - 1); p = N.length - 1; }); N[p].n.push(id[b]); });
  return Object.assign({}, def, { N, lines, start: id[def.start], stars: N.map((q, i) => (q.star ? i : -1)).filter((i) => i >= 0) }); };
export const BOARDS = {
  farm: make({ id: 'farm', name: 'Baby Carrot Farm', w: 1000, h: 720, img: 'img/board_farm.webp', start: 'S',
    J: { S: [130, 610, 'g'], A: [470, 640, 'b'], B: [880, 610, 's'], D: [890, 170, 'e'], E: [520, 110, 'b'], F: [140, 170, 's'], C: [500, 370, 'w'] },
    /* a capital B is a +3 space where the Golden Kumquat can grow */
    S: [['S', 'A', [[300, 655]], 'biBrb'], ['A', 'B', [[680, 665]], 'beBvr'], ['A', 'C', [[440, 500]], 'rtb'], ['B', 'D', [[945, 470], [850, 380], [935, 280]], 'bpBibrB'], ['D', 'E', [[710, 80]], 'bvBri'], ['C', 'E', [[592, 240]], 'ber'], ['C', 'D', [[700, 385], [768, 262]], 'riBtb'], ['E', 'F', [[330, 72]], 'brBpb'], ['F', 'S', [[66, 390]], 'beBvbr'], ['F', 'C', [[300, 275]], 'rbiBt']] }),
};
/* how many steps from every space to the space `to`, following the arrows */
const DC = {}; export const distTo = (bd, to) => { const k = bd.id + to; if (DC[k]) return DC[k]; const N = bd.N, D = N.map(() => 999), R = N.map(() => []); N.forEach((q, i) => q.n.forEach((j) => R[j].push(i))); D[to] = 0; const Q = [to]; while (Q.length) { const a = Q.shift(); R[a].forEach((b) => { if (D[b] > D[a] + 1) { D[b] = D[a] + 1; Q.push(b); } }); } return DC[k] = D; };
export const KIND = { b: ['#2f7df0', '+3'], r: ['#e5352b', '\u22123'], i: ['#25b35a', '?'], e: ['#f2921d', '!'], t: ['#7b52c9', '$'], p: ['#20232e', 'X'], v: ['#e2469b', 'VS'], w: ['#ffffff', 'W'], s: ['#f7cf3b', 'S'], g: ['#fff3d6', 'GO'] };
