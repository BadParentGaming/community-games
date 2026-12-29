/* Who's the Mole: every sound. Nothing here may give the Mole away: a sound only follows what everybody can already see */
import { snd } from './cg-sound.js';
import { GAMES } from './cg-mole-rules.js';
const last = (g) => (g.res || [])[(g.res || []).length - 1], wl = (g) => (last(g) >= 0.5 ? 'safe' : 'lose');
/* what plays when an answer is shown. [sound, loudness, seconds to wait] or a list of those */
const SHOW = {
  sketch: wl, story: wl, mission: wl, maze: wl, robbery: (g) => ['lock', wl(g)], parking: (g) => (g.ok ? ['honk', 'safe'] : 'lose'), move: wl, trophy: (g) => [['creak', 0.7], [wl(g), 0.8, 0.7]], lamp: wl,
  jumper: (g) => [['splash', 0.8], [g.got ? 'safe' : 'lose', 0.7, 0.6]], deal: (g) => (g.k ? 'lose' : 'coins'), half: 'chop', bus: (g) => (g.boom ? 'boom' : 'safe'), hot: 'splat', auction: (g) => ['gavel'].concat(g.win ? [['coins', 0.6, 0.6]] : []),
  chests: () => [['creak', 0.8], ['coins', 0.6, 0.9]], hat: 'coins', trucks: () => ['honk', ['coins', 0.6, 0.8]], lastout: 'go', agree: (g) => (g.win ? 'safe' : 'lose'), lift: (g) => (g.tot > g.L ? ['crack', ['boom', 0.8, 0.35]] : 'go'), peek: 'flip',
  cases: () => ['creak', ['reveal', 0.7, 0.5]], sink: (g) => (g.no ? ['splash', ['bubble', 0.7, 0.5]] : 'safe'), scale: (g) => (g.off ? 'creak' : 'safe'), shot: (g) => [['launch', 0.9], [Math.abs(g.ld - g.D) < 5 ? 'boom' : 'splat', 1, 2.4]], pens: 'go',
  pipes: (g) => (g.ok ? ['bubble', ['safe', 0.7, 0.4]] : 'lose'), chain: 'lock', tower: '', laser: 'go', lights: 'zap', mines: 'go', mail: 'go', drive: 'go', rafts: 'splash', herd: 'go', picture: 'reveal'
};
const PH = { out: (g) => (g.fell ? 'boom' : 'coins'), found: 'coins', good: 'safe', bad: 'lose', look: 'whoosh', arrest: 'sting', stir: 'creak' };
/* things that happen in the middle of a game. [what to watch, what to play] */
const ON = {
  vault: [[(g) => g.ok.length, 'lock']], buckets: [[(g) => g.got.length, 'splash']], jar: [[(g) => g.res.length, 'reveal']], brain: [[(g) => g.res.length, 'reveal']], potluck: [[(g) => g.res.length, 'go']], wire: [[(g) => Object.keys(g.did).length, 'snip'], [(g) => g.res.length, 'boom']],
  whisper: [[(g) => g.ix.join(), 'flip']], count: [[(g) => g.k, (g, v) => (v ? 'pop' : 'lose')]], hot: [[(g) => g.has, 'whoosh']], sketch: [[(g) => (g.lines || []).length, 'swish']], chain: [[(g) => g.out.length, 'step']], herd: [[(g) => g.row.length, (g) => (!g.row.length ? '' : g.row[g.row.length - 1].ok ? 'step' : 'doink')]],
  bus: [[(g) => (g.brk ? 1 : 0), 'creak']], lastout: [[(g) => g.outs.length, 'step']], parking: [[(g) => g.p.join(), 'roll']], picture: [[(g) => g.bd.join(), 'pop']], pipes: [[(g) => g.m.join(), 'tick']]
};
const say = (s, g, v = 0.75) => { const x = typeof s === 'function' ? s(g) : s; if (!x) return; (Array.isArray(x) ? x : [x]).forEach((q) => (Array.isArray(q) ? snd(q[0], q[1] || v, q[2] ? { wait: q[2] } : {}) : snd(q, v))); };
/* the ceremony types a name, waits, and answers. This is how many letters are up at any moment */
export const TYPE = 4200; export const typedN = (at, now, len) => Math.max(0, Math.min(len, Math.floor((TYPE - (at - now) - 450) / Math.min(150, 2100 / Math.max(1, len))) + 1));
export const sfxFor = (V, cs, me, now, name, sec, bad) => {
  const k = cs.n + cs.ph, z = cs.cer, g = cs.gg, first = !V.k;
  if (V.k !== k) {
    V.k = k; V.ci = -1; V.ty = 0; V.hb = 0; V.gk = null; V.w = {}; V.dn = null;
    if (!first) {
      if (cs.ph === 'res') { const l = cs.log[cs.log.length - 1]; snd(l && l.won * 2 >= l.of ? 'coins' : 'lose', 0.8); } else if (cs.ph === 'button') snd('buzzer', 0.5); else if (cs.ph === 'reveal') { const e = cs.end; if (e && e.st === 0) snd('drum', 0.9); else if (e && e.st === 1) { snd('boom', 0.8); snd('cheer', 0.8, { wait: 0.5 }); } else snd('reveal', 0.6); }
      else if (cs.ph === 'round' || cs.ph === 'final') snd('sting', 0.8); else if (cs.ph === 'quiz') snd('go', 0.7); else if (cs.ph === 'how' || cs.ph === 'pick') snd('flip', 0.7); else if (cs.ph === 'picked') snd('reveal', 0.6); else if (cs.ph === 'cer') snd('sting', 0.7);
    }
  }
  if (cs.ph === 'cer' && z && z.i >= 0) {
    const u = z.o[z.i], r = z.res[u], q = z.i * 2 + (r != null ? 1 : 0); if (V.ci !== q) { V.ci = q; V.ty = 0; V.hb = now + 500; if (r != null) { if (r) { snd('whistle', 0.8); snd('red', 1, { wait: 0.12 }); } else snd('safe', 1); if (r && u === me) bad(); } }
    if (r == null) { const nm = name(u), n = typedN(z.at, now, nm.length); if (n > (V.ty || 0)) { V.ty = n; if (nm[n - 1] !== ' ') snd('key' + (1 + Math.floor(Math.random() * 3)), 0.9, { gap: 0.03 }); if (n === nm.length) { snd('return', 0.7, { wait: 0.25 }); V.hb = now + 750; } } else if (n === nm.length && now > V.hb) { V.hb = now + 780; snd('heart', 1); } }
  }
  /* somebody locked in an answer */
  if (['how', 'pick', 'quiz', 'button', 'game'].includes(cs.ph)) { const D = cs.ph === 'game' ? g && g.did : cs.did, n = Object.keys(D || {}).length; if (V.dn != null && n > V.dn && cs.ph !== 'button' && cs.gid !== 'wire') snd('pop', 0.35); V.dn = n; }
  if (sec != null && sec !== V.sec) { V.sec = sec; if (sec > 0 && sec <= 5 && ['game', 'how', 'pick', 'quiz', 'talk'].includes(cs.ph) && !(cs.ph === 'game' && ['wire', 'hot', 'bus'].includes(cs.gid))) snd('tock', sec <= 3 ? 0.7 : 0.45); }
  if (cs.ph !== 'game' || !g || !GAMES[cs.gid]) return;
  const gk = (g.ph || '') + ':' + (g.w ?? '') + ':' + (g.s ?? '') + ':' + (g.i ?? ''), was = V.gk; V.gk = gk;
  if (was == null) { if (!first) snd('go', 0.5); } else if (was !== gk) { const p = g.ph; if (p === 'show') say(cs.gid in SHOW ? SHOW[cs.gid] : 'reveal', g); else if (p && was.split(':')[0] !== p && p in PH) say(PH[p], g); else if (p && was.split(':')[0] !== p) say('flip', g, 0.55); }
  (ON[cs.gid] || []).forEach(([f, s], i) => { let v; try { v = f(g); } catch (e) { return; } const o = V.w[i]; V.w[i] = v; if (o !== undefined && o !== v) say(typeof s === 'function' ? s(g, v) : s, g, 0.6); });
  if (cs.gid === 'bridge') { const q = (g.took || []).length; if (V.br !== q) { V.br = q; if (q) snd(g.took[q - 1].ok ? 'step' : 'crack', 0.9); } }
};
