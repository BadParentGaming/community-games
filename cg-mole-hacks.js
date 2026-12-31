// WHO'S THE MOLE: how long a hack lasts. Once the Mole uses one, most of them keep going for the rest of that game.
// 0 = again every round (or every answer). [0, 0.5] = the same, but only half of the time. 'w' = once in every round. A number = again after that many milliseconds.
export const AGAIN = {
  mission: [0, 0.5], jar: 0, half: 0, many: 0, potluck: 0, brain: 0, lineup: 0, wire: 0, three: 0, chests: 0, cave: 0, auction: 0, move: 0,
  whose: 0, pens: 0, cases: 0, sink: 0, likely: 0, hat: 0, fake: 0, cups: 0, stamp: 0, dial: 0, shot: 0, peek: 0, jumper: 0,
  dig: 0, trucks: 0, story: 0, robbery: 0, trophy: 0, lift: 0, deal: [0, 0.5], agree: 11000, bus: 17000, laser: 15000, lastout: 14000, chain: 0,
  vault: 'w', herd: 'w', hot: 'w', lamp: 'w', scale: 8000,
  sketch: 20000, buckets: 11000, piano: 14000, whisper: 15000, shhh: 13000, count: 26000, maze: 18000, parking: 9000, picture: 14000,
  lights: 10000, rafts: 6000, drive: 4500, mines: 14000, simon: 26000, mail: 12000, tower: 22000, pipes: 17000, paint: 20000
};
/* in the games where everybody pulls on the same thing, the Mole secretly pulls harder: about as hard as half of everybody else put together */
export const pull = (c, u) => (u === c.picks.mole ? Math.max(1.6, (c.cs.al.length - 1) * 0.55) : 1);
/* how many people one hack reaches: more when the team is bigger, so it is worth about the same to everybody */
export const hits = (c) => { const n = c.cs.al.length; return n >= 10 ? 3 : n >= 7 ? 2 : 1; };
/* ---------- somebody else takes the blame ----------
   Before a game the Mole can pick a player (picks.tgt). Every hack goes for that player first, or for anybody if the Mole didn't pick. They are never told. */
const mix = (a) => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
export const vs = (c, a) => { const q = mix(a), i = q.indexOf(c.picks.tgt); if (i > 0) q.unshift(q.splice(i, 1)[0]); return q; };
/* for a hack that waits for somebody's turn: wait for the right one, but not forever */
export const aim = (c, u) => { const t = c.picks.tgt, h = c.picks.g || {}; if (!t || u === t || !c.cs.al.includes(t)) return true; h.aim = h.aim || c.now(); return c.now() > h.aim + 14000; };
/* where nobody can see who did what, the hack still leaves one honest player's name on it. The same one for the whole game */
export const goat = (c) => { const h = c.picks.g; if (!h.goat || !c.cs.al.includes(h.goat)) h.goat = vs(c, c.cs.al.filter((u) => u !== c.picks.mole))[0]; return `, and made it look like ${c.name(h.goat)} did it`; };
/* who the hacks have framed in this game, and how often */
const framed = (c, h, S) => { const al = c.cs.al.filter((u) => u !== c.picks.mole).sort((a, b) => c.name(b).length - c.name(a).length); h.fr = h.fr || {}; S.forEach((x) => { let t = x.t; al.forEach((u) => { if (t.includes(c.name(u))) { h.fr[u] = (h.fr[u] || 0) + 1; t = t.split(c.name(u)).join('*'); } }); }); };
const plain = (c, t) => { c.cs.us.map(c.name).sort((a, b) => b.length - a.length).forEach((n) => { t = t.split(n).join('*'); }); return t.replace(/\d+/g, '#'); };
/* runs one step of a game, and keeps a used hack going. The story at the end of the night only mentions it once */
export const hacked = (c, id, g, h, n, step) => {
  const S = c.picks.sab, was = h.gl, n0 = S.length, r = step(), M = c.picks.mole;
  if (was && !h.gl) {
    framed(c, h, S.slice(n0));
    const F = h.fx_ = h.fx_ || { n: 0, seen: {} }; F.n++; F.at = n; F.w = g.w;
    const a = S.slice(n0); if (a.length) { const k = plain(c, a[0].t); let kept = F.seen[k]; S.length = n0; a.forEach((x) => { if (plain(c, x.t) !== k) S.push(x); else if (!kept) { kept = F.seen[k] = x; S.push(x); } }); if (F.n === 2 && F.seen[k]) F.seen[k].t += ', and kept it going'; }
  }
  const F = h.fx_, Z = AGAIN[id], A = Array.isArray(Z) ? Z[0] : Z, luck = Array.isArray(Z) ? Z[1] : 1; if (F && luck < 1 && !h.gl) { const k = String(g.w); if (k !== F.k) { F.k = k; F.go = k === String(F.w) ? 0 : Math.random() < luck; } if (!F.go) return r; }
  if (F && !h.gl && A != null && (A === 'w' ? g.w !== F.w : n >= F.at + A)) h.gl = M;
  return r;
};
