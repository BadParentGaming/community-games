// The Bad Parent Party boards. Each board is a set of spaces with arrows between them, plus a painted picture.
// Space kinds: b +3, r -3, i item, e event, t opossum thief, p Penalty Box, v showdown, w Wheel of Doom, s shop, g the gate (start)
const curve = (P, n) => { /* n evenly spaced points along a smooth line through P, not counting the ends */
  const Q = []; for (let i = 0; i < P.length - 1; i++) { const a = P[i - 1] || P[i], b = P[i], c = P[i + 1], d = P[i + 2] || c; for (let k = 0; k < 40; k++) { const t = k / 40, f = (m) => 0.5 * (2 * b[m] + (c[m] - a[m]) * t + (2 * a[m] - 5 * b[m] + 4 * c[m] - d[m]) * t * t + (3 * b[m] - a[m] - 3 * c[m] + d[m]) * t * t * t); Q.push([f(0), f(1)]); } } Q.push(P[P.length - 1]);
  const L = [0]; for (let i = 1; i < Q.length; i++) L.push(L[i - 1] + Math.hypot(Q[i][0] - Q[i - 1][0], Q[i][1] - Q[i - 1][1])); const T = L[L.length - 1], o = []; for (let k = 1; k <= n; k++) { const w = T * k / (n + 1); let i = 1; while (L[i] < w) i++; const u = (w - L[i - 1]) / (L[i] - L[i - 1]); o.push([Q[i - 1][0] + (Q[i][0] - Q[i - 1][0]) * u, Q[i - 1][1] + (Q[i][1] - Q[i - 1][1]) * u]); } return { o, Q }; };
const make = (def) => { const N = [], id = {}, lines = []; Object.keys(def.J).forEach((k) => { const [x, y, t] = def.J[k]; id[k] = N.length; N.push({ x, y, t, n: [], j: k }); });
  def.S.forEach(([a, b, via, kinds]) => { const A = N[id[a]], B = N[id[b]], c = curve([[A.x, A.y], ...via, [B.x, B.y]], kinds.length); lines.push(c.Q); let p = id[a]; [...kinds].forEach((t, i) => { const [x, y] = c.o[i], star = t === 'B'; N.push({ x: Math.round(x), y: Math.round(y), t: t.toLowerCase(), n: [], star }); N[p].n.push(N.length - 1); p = N.length - 1; }); N[p].n.push(id[b]); });
  return Object.assign({}, def, { N, lines, start: id[def.start], stars: N.map((q, i) => (q.star ? i : -1)).filter((i) => i >= 0) }); };
/* ---- The Streak Express. One long train and one route with no turns: through the inside of every car to the Golden Carrot on the engine, over the cab, then back along the roofs to the caboose. The cars can be coupled in any order, so the board is put together from the order they are in right now. Space numbers belong to the cars, so when the cars move, everybody in them or on them rides along */
/* key, name, the five spaces inside, the two on the roof */
export const CARS = [['bar', 'Shad’s Bar', 'birse', 'be'], ['sleeper', 'Sparkles’ Sleeper', 'bebir', 'bi'], ['rap', 'BST’s Rap Battle', 'rebrv', 'eb'], ['diner', 'MrsRillos’ Diner', 'biert', 'eb'], ['sam', 'Sam’s Torture Chamber', 'pbrew', 'rb']];
export const RU = 48.7, TY = 318, SLOTS = [1759, 1451, 1143, 835, 527, 219].map((x) => [x, TY]), PER = 7; /* middle of each car, the last car first */
const IN = [[2.28, 0.12], [1.2, 1.1], [0, 1.28], [-1.2, 1.1], [-2.28, 0.12]], UP = [[-1.4, -3.56], [1.4, -3.56]], TV = {};
const train = (ord) => { ord = Array.isArray(ord) && ord.length === 5 ? ord.map(Number) : [0, 1, 2, 3, 4]; const k = ord.join(''); if (TV[k]) return TV[k]; const N = [{ x: 1968, y: TY + 11, t: 'g', n: [] }], at = (s, [x, y]) => ({ x: Math.round(SLOTS[s][0] + x * RU), y: Math.round(TY + y * RU) }), z = (c) => 1 + c * PER;
  for (let c = 0; c < 5; c++) { const s = ord.indexOf(c), [, , a, b] = CARS[c]; IN.forEach((q, i) => N.push(Object.assign(at(s, q), { t: a[i], n: i < 4 ? [z(c) + i + 1] : [], car: c }))); UP.forEach((q, i) => N.push(Object.assign(at(s, q), { t: b[i], n: i ? [] : [z(c) + 6], car: c, up: 1 }))); }
  const e = N.length; N.push(Object.assign(at(5, [1.95, 1.22]), { t: 'b', n: [e + 1], car: 5 }), Object.assign(at(5, [-0.7, 1.22]), { t: 'k', n: [e + 2], car: 5 }), Object.assign(at(5, [2.0, -1.75]), { t: 'b', n: [z(ord[4]) + 5], car: 5, up: 1 })); N[0].n = [z(ord[0])];
  ord.forEach((c, i) => { N[z(c) + 4].n = [i < 4 ? z(ord[i + 1]) : e]; N[z(c) + 6].n = [i ? z(ord[i - 1]) + 5 : 0]; });
  return TV[k] = { id: 'train' + k, name: 'The Streak Express', w: 2030, h: 508, view: [1000, 720], N, lines: [], start: 0, stars: [e + 1], goal: e + 1, ord, word: 'TRAIN', shop: 'Shad’s Bar' }; };
export const BOARDS = {
  train: { id: 'train', name: 'The Streak Express', vary: train },
  farm: make({ id: 'farm', name: 'Baby Carrot Farm', word: 'FARM', shop: 'Farm shop', w: 1000, h: 720, img: 'img/board_farm.webp', start: 'S',
    J: { S: [130, 610, 'g'], A: [470, 640, 'b'], B: [880, 610, 's'], D: [890, 170, 'e'], E: [520, 110, 'b'], F: [140, 170, 's'], C: [500, 370, 'w'] },
    /* a capital B is a +3 space where the Golden Carrot can grow */
    S: [['S', 'A', [[300, 655]], 'biBrb'], ['A', 'B', [[680, 665]], 'beBvr'], ['A', 'C', [[440, 500]], 'rtb'], ['B', 'D', [[945, 470], [850, 380], [935, 280]], 'bpBibrB'], ['D', 'E', [[710, 80]], 'bvBri'], ['C', 'E', [[592, 240]], 'ber'], ['C', 'D', [[700, 385], [768, 262]], 'riBtb'], ['E', 'F', [[330, 72]], 'brBpb'], ['F', 'S', [[66, 390]], 'beBvbr'], ['F', 'C', [[300, 275]], 'rbiBt']] }),
};
/* how many steps from every space to the space `to`, following the arrows */
const DC = {}; export const distTo = (bd, to) => { const k = bd.id + to; if (DC[k]) return DC[k]; const N = bd.N, D = N.map(() => 999), R = N.map(() => []); N.forEach((q, i) => q.n.forEach((j) => R[j].push(i))); D[to] = 0; const Q = [to]; while (Q.length) { const a = Q.shift(); R[a].forEach((b) => { if (D[b] > D[a] + 1) { D[b] = D[a] + 1; Q.push(b); } }); } return DC[k] = D; };
export const KIND = { b: ['#2f7df0', '+3'], r: ['#e5352b', '\u22123'], i: ['#25b35a', '?'], e: ['#f2921d', '!'], t: ['#7b52c9', '$'], p: ['#20232e', 'X'], v: ['#e2469b', 'VS'], w: ['#ffffff', 'W'], s: ['#f7cf3b', 'S'], g: ['#fff3d6', 'GO'], k: ['#ffc62a', ''] };
export const boardFor = (cs) => { const b = BOARDS[cs.bd] || BOARDS.farm; return b.vary ? b.vary(cs.ord) : b; };
