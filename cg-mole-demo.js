/* The live example on the rules screen: the real game, played by pretend players on this screen only. Nothing here is sent anywhere, and nobody in it is the Mole */
import { host, bot, speedFor } from './cg-mole-rules.js';
let D = null;
const start = (c, name) => {
  const id = c.gid, us = (c.al || []).slice(0, 7), pv = {}, lv = {}; if (us.length < 4) return null;
  const d = { id, n: c.n, T: 1e9, bad: 0, rate: speedFor(id, 'relaxed') >= 1.5 ? 1.7 : 1.05 };
  const x = d.c = { o: { pace: 'automatic', speed: 'fast', who: 'anyone', games: 2, prize: 60, qs: 7, button: 'off', hacks: 'none' }, seed: Math.floor(Math.random() * 1e9), us, startAt: d.T, now: () => d.T, t: () => (d.T - 1e9) / 1000, name, ch: (u) => ((c.ids || {})[u] || [])[1] || 'overalls', lv: () => lv, off: () => false, pv, priv: (u, v) => { pv[u] = v; }, pub() { } };
  host.init(x); x.picks.mole = '-'; x.picks.list = [id, id]; x.picks.rf = []; x.cs.r = 1; x.cs.gid = id; x.cs.k = 1; x.cs.sp = 1; x.cs.did = {}; x.picks.g = null; host.play(x); d.T = x.cs.gg.st + 1; d.b = us.map((u) => ({ u })); d.lv = lv; return d;
};
/* move it along by dt seconds. Gives back what to draw, or null when there is nothing to show */
export const demo = (c, name, dt) => {
  if (!D || D.n !== c.n || D.id !== c.gid) { const was = D && D.n === c.n && D.id === c.gid ? D.bad : 0; try { globalThis.__DEMO = 1; D = start(c, name) || { n: c.n, id: c.gid, bad: 9 }; } catch (e) { D = { n: c.n, id: c.gid, bad: 9 }; } globalThis.__DEMO = 0; D.bad += was; }
  if (D.bad > 2) return null; globalThis.__DEMO = 1;
  try {
    let left = Math.min(0.25, dt || 0.016) * 1000 * D.rate; D.acc = (D.acc || 0) + left; while (D.acc >= 50) { D.acc -= 50; D.T += 50; const x = D.c; if (x.cs.ph !== 'game') { const n = D.n, id = D.id, b = D.bad; D = start(c, name); D.n = n; D.id = id; D.bad = b; break; } host.tick(x); D.b.forEach((b) => bot(b, x, (m) => host.input(x, b.u, Object.assign({ seed: x.seed }, m, { k: 'cg' })), 0.05, () => D.T, (v) => { D.lv[b.u] = v; })); }
  } catch (e) { D.bad = 9; globalThis.__DEMO = 0; return null; }
  globalThis.__DEMO = 0; const x = D.c; return x.cs.ph === 'game' && x.cs.gg ? { cs: x.cs, now: D.T } : null;
};
