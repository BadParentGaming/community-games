// What the stream hears during the games that don't make their own sounds. It listens to the standings, which every game has:
// somebody scores, somebody is out, somebody finishes, the lead changes. Each game picks its own sounds for those.
import { snd } from './cg-sound.js';
/* s: scoring, f: out or messed up, d: finished. [name, loudness, pitch] */
const Q = {
  'cornered': { s: ['lock', 0.6] }, /* a piece goes down */
  'dont-blink': { s: ['pop', 1], f: ['aww', 0.7] }, 'island-push': { s: ['kick', 0.8], f: ['splash', 1] }, 'bombs-away': { s: ['coins', 0.6], f: ['boom', 0.9] }, 'fishy-business': { s: ['splash', 0.55, 1.35], f: ['splash', 0.9] }, 'snake-grass': { s: ['pop', 1], f: ['splat', 1] },
  'conveyor-chaos': { f: ['clatter', 0.9] }, 'tower-trouble': { f: ['clatter', 1] }, 'defend-junk': { f: ['boom', 0.8] }, 'great-escape': { f: ['splash', 0.9], d: ['cheer', 0.7] }, 'jump-conclusions': { f: ['splash', 0.9], d: ['cheer', 0.7] },
  'falling-apart': { f: ['whoosh', 1, 0.7] }, 'claim-fame': { f: ['splat', 0.9] }, 'screwball-speedway': { f: ['clatter', 0.8], d: ['cheer', 0.8] }, 'push-it': { f: ['doink', 0.7], d: ['cheer', 0.7] },
  'jump-hoops': { f: ['zap', 0.8] }, 'rps-tourney': { f: ['aww', 0.6], d: ['cheer', 0.8] }, 'busy-streets': { f: ['honk', 0.9], d: ['cheer', 0.7] }, 'pick-side': { f: ['aww', 0.8] }, 'parent-ball': { f: ['aww', 0.6] },
  'pixel-painter': { f: ['aww', 0.6], d: ['safe', 0.6] }, 'laser-dodge': { f: ['zap', 1] },
  'five-ounces': { s: ['bubble', 1], f: ['splash', 0.8] }, 'whack-a-parent': { s: ['doink', 0.55, 1.1], f: ['aww', 0.6] }, 'airport-bears': { s: ['shot', 0.55, 1.35], n: ['aww', 0.6], f: ['aww', 0.7] }, 'red-light': { f: ['buzzer', 0.6], d: ['cheer', 0.7] }, 'coconut-chop': { s: ['chop', 0.6], gap: 0.28, d: ['treefall', 1] },
  'steady-hand': { f: ['zap', 1], d: ['cheer', 0.6] }, 'memory-tiles': { s: ['flip', 1], d: ['safe', 0.7] }, 'branch-leap': { f: ['whoosh', 0.9, 0.7] }, 'dalgona': { s: ['snip', 0.8], f: ['crack', 1], d: ['cheer', 0.7] }, 'letter-stack': { f: ['clatter', 1], d: ['cheer', 0.7] },
  'fire-rope': { f: ['aww', 0.7], d: ['cheer', 0.7] }, 'simmotion': { f: ['clatter', 1] }, 'dig-puzzle': { s: ['sand', 1], d: ['lock', 1] }, 'pole-balance': { f: ['clatter', 0.9] }, 'ball-maze': { f: ['doink', 0.6], d: ['safe', 0.7] },
  'tiki-drums': { f: ['aww', 0.5] }, 'glass-bridge': { f: ['crack', 1], d: ['cheer', 0.7] }, 'tower-stack': { f: ['clatter', 1] }, 'clock-out': { d: ['lock', 1] }, 'plinko': { s: ['coins', 0.4, 1.1], f: ['aww', 0.6] }, 'cookies': { s: ['pop', 0.9, 1.1] }, 'face-off': { s: ['pop', 0.9], f: ['aww', 0.7], d: ['cheer', 0.7] },
  'train-trouble': { f: ['aww', 0.6] }, 'carnival-shootout': { s: ['pop', 0.5] }, 'kumquat-sniper': { s: ['shot', 0.5] }, 'cut-the-wire': { s: ['lock', 0.7] }, 'over-here': { d: ['cheer', 0.7] }, 'pump-it': { d: ['cheer', 0.7] }, 'dizzy-eyes': { s: ['pop', 0.7, 0.8], d: ['cheer', 0.7] }, 'ice-breaker': { s: ['pop', 0.5, 1.4] }, 'wipe-out': { s: ['splash', 0.45] },
  'face-finder': { s: ['pop', 0.6] }, 'flag-copy': { s: ['whoosh', 0.45] }, 'feed-the-kids': { s: ['pop', 0.6] }, 'water-ski': { s: ['coins', 0.35] }, 'row-your-boat': { d: ['cheer', 0.7] }, 'paper-plane': { d: ['cheer', 0.7] }, 'table-tennis': { s: ['pop', 0.4, 1.5] },
  'car-wash': { d: ['splash', 0.8] }, 'kumquat-fizz': { s: ['bubble', 0.5] }, 'flag-crank': { d: ['cheer', 0.7] }, 'downhill': { d: ['cheer', 0.7] }, 'carrot-patch': { s: ['pop', 0.7] }, 'cake-off': { s: ['pop', 0.7, 1.2] }, 'ghost-gallery': { s: ['zap', 0.35, 1.3] }, 'coin-rain': { s: ['coins', 0.35] }, 'permission-slips': { s: ['gavel', 0.45] },
  'lights-out': { s: ['safe', 0.6], d: ['cheer', 0.7] }, 'sort-it-out': { s: ['pop', 0.6] }, 'saucer-swarm': { s: ['zap', 0.35] }, 'high-cards': { s: ['flip', 0.9] }, 'handy-ferb': { d: ['cheer', 0.7] }, 'barrel-roundup': { s: ['whoosh', 0.5] }, 'face-mash': { s: ['lock', 0.7], d: ['cheer', 0.7] }, 'ball-pit': { s: ['pop', 0.5] }
};
const play = (a, wait = 0, gap = 0.17) => a && snd(a[0], a[1], { rate: (a[2] || 1) * (0.94 + Math.random() * 0.12), wait, gap });
const num = (s) => { const m = /-?\d[\d,]*(\.\d+)?/.exec(String(s || '')); return m ? Number(m[0].replace(/,/g, '')) : null; };
/* games with a clock for each turn or question. The rest only have the big clock. Quick Draw and Don't Blink are left out on purpose: a tick would give the signal away */
const TURNS = new Set(['which-cult-member', 'cornered', 'who-dookied', 'cult-domination', 'corrupt-sparkles', 'bad-parent-party', 'plinko', 'rps-tourney', 'pick-side', 'pixel-painter', 'face-off', 'busy-streets']);
/* sounds that are the point of their game. Everything else keeps its distance, so a room full of players never turns into a drum roll */
const LOUD = new Set(['chop', 'shot', 'coins', 'doink', 'flip']);
/* moments when everybody only watches. Nobody has to hurry, so nothing counts down */
const REST = new Set(['res', 'end', 'show', 'reveal', 'picked', 'bracket', 'drop', 'lock']);
const TICKER = {}; /* one little sound for each number, a bit higher every time */
const count = (key, left, from = 5) => { const l = Math.ceil(left); if (TICKER.k !== key) { TICKER.k = key; TICKER.l = null; } if (l === TICKER.l) return; const had = TICKER.l; TICKER.l = l; /* only when it really ticks down. A clock that jumps to the end because everybody is done says nothing */ if (had != null && l > 0 && l <= from && l < had && had - l < 3) snd('beep', l > 3 ? 0.45 : 0.65, { rate: 1 + (from - l) * 0.05, same: 1, gap: 0.3 }); };
let V = {};
/* called for every frame on the stream. phase: what the site is doing, t: seconds into the game, limit: how long it lasts */
export const streamNoise = (id, seed, phase, cs, t, limit, left = 0, now = 0) => {
  const k = seed + phase; if (V.k !== k) { const first = V.k === undefined; V = { k, p: phase }; if (first) return; if (phase === 'prechallenge') snd('whoosh', 0.9); if (phase === 'results' && !V.r) { snd('drum', 0.7); snd('cheer', 0.8, { wait: 0.9 }); } }
  if (phase === 'prechallenge' && left > 0) count(k + 'p', left, 3); /* the game has its own 5 to 1 right after this */
  if (phase !== 'challenge' || id === 'whos-the-mole') return; const own = Q[id];
  if (t < 0) { if (id !== 'bad-parent-party' || !cs || !cs.tn) count(k + 's', -t); } else { const a = cs && cs.act, d = !cs || cs.done === true || !TURNS.has(id) ? 0 : id === 'bad-parent-party' ? (cs.ph === 'go' && a && a.length === 1 && ((cs.st || {})[a[0]] || {}).dl && !/^(walk|fx|done|wheel)$/.test(cs.st[a[0]].s) ? cs.st[a[0]].dl : 0) : REST.has(cs.phase || cs.ph) ? 0 : cs.endsAt || 0; if (d > now) count(k + 't' + (cs.tn || cs.round || cs.rd || 0) + (cs.phase || cs.ph || ''), (d - now) / 1000, id === 'cult-domination' && cs.ph !== 'go' ? 2 : id === 'pick-side' ? 3 : 5) /* dozens of tiny turns while the map fills up: only the very end counts */; else if (left > 0 && !(cs && cs.done === true)) count(k + 'e', left); } if (t >= 0 && V.c !== 'go') { V.c = 'go'; if (own && t < 1.5) snd('go', 0.9); }
  if (!own || !cs || t < 0) return; if (cs.done === true && !V.d) { V.d = 1; if (t > 3) snd('buzzer', 0.45); }
  const R = cs.rank || [], n = {}; if (!R.length) return; R.forEach((r) => { n[r.u] = [num(r.lab), r.p || 0, r.fail ? 1 : 0, r.done ? 1 : 0, r.lab]; }); const w = V.n; V.n = n; if (!w || cs.done === true && V.e) return; if (cs.done === true) V.e = 1;
  let i = 0; R.forEach((r) => { const a = w[r.u], b = n[r.u]; if (!a) return; const fell = (x) => Number((/fell (\d+)/i.exec(x || '') || [])[1] || 0); if (b[2] && !a[2] || fell(b[4]) > fell(a[4])) play(own.f || ['aww', 0.7], i++ * 0.09, 0.08); else if (b[3] && !a[3]) play(own.d || ['safe', 0.6], i++ * 0.09, 0.3); else if ((b[0] != null && a[0] != null && b[0] > a[0]) || b[1] > a[1] + 0.012 || (b[0] == null && b[4] !== a[4])) own.s && play(own.s, Math.min(0.4, i++ * 0.1), own.gap || (/%|\bm\b|ft/.test(r.lab || '') && own.s[0] !== 'chop' ? 0.9 : LOUD.has(own.s[0]) ? 0.17 : 0.5)) /* a distance creeps up all the time, so it only makes a sound now and then */; else if (own.n && b[0] != null && a[0] != null && b[0] < a[0]) play(own.n, 0, 0.5); });
  const top = R[0].u; if (V.top && V.top !== top && t > 4 && t - (V.tt || 0) > 10 && (R[0].p || 0) > ((R[1] || {}).p || 0) + 0.02) /* really in front, not just tied */ { V.tt = t; snd('reveal', 0.45); } V.top = top;
};

/* Tiki Drums: everybody plays the same song, so the stream plays it too, on four real drums */
export const drumBeat = (notes, seed, t) => { if (V.dk !== seed) { V.dk = seed; V.di = notes.findIndex((n) => n.t > t); if (V.di < 0) V.di = notes.length; } while (V.di < notes.length && notes[V.di].t - t < 0.12) { const n = notes[V.di++]; if (n.t > t - 0.2) snd('tom' + (n.lane + 1), 0.6, { wait: Math.max(0, n.t - t), same: 1, gap: 0 }); } };
