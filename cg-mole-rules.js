// WHO'S THE MOLE? The referee: who the Mole is, the team games, the money, the quiz and the eliminations.
// Nothing here draws anything. cs is what everybody can see. c.picks holds the secrets and never leaves the host page
// (each player's own secrets go to that player alone, through c.priv).
import { hits, hacked, pull, AGAIN, vs, aim, goat } from './cg-mole-hacks.js';
import { more, moreBot, CAST, DISH } from './cg-mole-games.js';
import { tvGames, tvBot, TV10 } from './cg-mole-tv.js';
import { moreGames, moreBot12, MORE12 } from './cg-mole-more.js';
import { bigGames, bigBot, BIG } from './cg-mole-big.js';
export { CAST, DISH };
export const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const put = (o, k, v) => Object.assign({}, o || {}, { [k]: v }), rnd = Math.random, ri = (n) => Math.floor(rnd() * n), sum = (a) => a.reduce((x, y) => x + y, 0);
const shuffle = (a) => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = ri(i + 1); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const LIST = (a) => (a.length < 2 ? a.join('') : a.slice(0, -1).join(', ') + ' and ' + a[a.length - 1]);
/* coins, short enough to read on a stream: 12.5M, 640K */
export const coins = (n) => { n = Math.round(n || 0); const a = Math.abs(n), f = (v, s) => String(+v.toFixed(v < 10 ? 2 : 1)) + s; return a >= 1e9 ? f(n / 1e9, 'B') : a >= 1e6 ? f(n / 1e6, 'M') : a >= 1e4 ? f(n / 1e3, 'K') : n.toLocaleString('en-US'); };
/* the site uses the letter k for its own mail stamp, so a choice called k travels as kk */
export const pack = (m) => { if (m.k === undefined) return m; const o = Object.assign({}, m, { kk: m.k }); delete o.k; return o; };
export const alive = (cs) => cs.al || [];
const has = (o, u) => !!(o || {})[u];

/* what the avatars look like, for the quiz */
const LOOKS = [['wear glasses or shades', 'overalls racer beach frank adventurer hotdog cupid prcapguy mushroom king'], ['have a beard', 'bodybuilder beach cheese soldier viking prcapguy'], ['have something on their head', 'overalls king monster mushroom racer frank hotdog cupid puppetgirl valkyrie viking prcapguy'], ['hold something', 'beach flannel cheese goblin soldier valkyrie adventurer'], ['have hair to the shoulders or longer', 'jeans flannel goblin adventurer valkyrie goth'], ['go without a shirt', 'beach bodybuilder frank cupid viking monster puppetgirl carrot'], ['look like a creature instead of a person', 'monster mushroom goblin frank carrot puppetgirl'], ['have a cape, wings or feathers', 'peacock cupid valkyrie soldier'], ['go barefoot', 'beach bodybuilder monster peacock carrot cupid puppetgirl']].map(([q, s]) => [q, s.split(' ')]);

/* ------------------------------------------------------------------ helpers the games share */
/* three names, at least one of them really did it. Everybody else gets to argue about which */
const clue = (c, bad0, text) => { const al = alive(c.cs), M = c.picks.mole, fr = (c.picks.g || {}).fr || {}, bad = Object.assign({}, bad0), wt = (u) => bad[u] ** 0.3, one = (q) => { let r = rnd() * sum(q.map(wt)); for (const u of q) { r -= wt(u); if (r <= 0) return u; } return q[0]; }; if (al.length < 4) return null; Object.keys(fr).forEach((u) => { bad[u] = (bad[u] || 0) + fr[u]; });
  /* the clue must never be a finger pointing at the Mole. A framed player is named first, then other honest players who messed up, and the Mole only about a third of the time */
  const g = al.filter((u) => (bad[u] || 0) > 0), H = g.filter((u) => u !== M), F = H.filter((u) => fr[u]), m = g.includes(M); /* nobody else did anything wrong? Then there is no clue, because it would only give the Mole away */ if (!H.length) return null; const who = F.length && rnd() < 0.7 ? one(F) : m && rnd() < 0.33 ? M : one(H);
  /* a Mole who did nothing wrong in this game is never one of the names */ const fil = m && rnd() < 0.5, rest = shuffle(al.filter((u) => u !== who && (u !== M || fil))).slice(0, al.length < 5 ? 1 : 2); return { t: text, us: shuffle([who, ...rest]) }; };
const other = (c, no) => { const q = alive(c.cs).filter((u) => u !== no); return q[ri(q.length)]; };
const yes = (q, us, f) => ({ q, o: ['Yes', 'No'], a: Object.fromEntries(us.map((u) => [u, f(u) ? 0 : 1])) });
const two = (q, o, us, f) => ({ q, o, a: Object.fromEntries(us.map((u) => [u, f(u)])) });
const named = (c, cl, game) => cl && yes(`Was the Mole one of the three names in the ${game} clue?`.replace('three', { 2: 'two' }[cl.us.length] || 'three'), alive(c.cs), (u) => cl.us.includes(u));
const digs = (n) => Array.from({ length: n }, () => ri(10)).join('');
/* one true thing about a player, said both ways: "wears glasses" / "doesn't wear glasses" */
const traits = (c) => LOOKS.map(([q, s]) => { const [v, ...r] = q.split(' '), rest = r.join(' '), y = v === 'have' ? 'has' : v === 'go' ? 'goes' : v + 's'; return { f: (u) => s.includes(c.ch(u)), yes: `who ${y} ${rest}`, no: `who doesn\u2019t ${q}` }; }).concat({ f: (u) => (c.name(u) || '?').trim().toUpperCase()[0] < 'M', yes: 'whose name starts with A to L', no: 'whose name starts with M to Z' }, { f: (u) => (c.name(u) || '').length > 6, yes: 'whose name is longer than six letters', no: 'whose name is six letters or shorter' });
/* the blind vote: what it is for only comes out afterward. Any question can come before any game, so nobody can learn which is which */
const BLIND = ["Who would you trust to hold your wallet?", "Who is best under pressure?", "Who would you call to bail you out of jail?", "Who would last the longest in a haunted house?", "Who would you want on your side in a food fight?", "Who gives the best advice?", "Who would you let pick the movie?", "Who is the most likely to talk their way out of a ticket?", "Who would survive a week in the woods?", "Who would you leave in charge while you nap?", "Who has the best poker face?", "Who would you follow into a dark alley?", "Who would notice if you changed your hair?", "Who is the most likely to read the instructions?", "Who would you let plan your birthday party?", "Who would win a staring contest?", "Who would you share your last slice of pizza with?", "Who is the most likely to stay calm when the internet goes out?", "Who would you want next to you on a long flight?", "Who would you ask to feed your pets?", "Who would you want as your lawyer?", "Who is the first one to volunteer?", "Who would you let order for the whole table?", "Who would be the best babysitter?"];
/* whoever got the most blind votes goes first. No vote: random */
const order = (c) => { const al = alive(c.cs), o = (c.picks.od || []).filter((u) => al.includes(u)); return o.length ? o.concat(shuffle(al.filter((u) => !o.includes(u)))) : shuffle(al); };
const glitched = (c) => c.picks.g.gl;
/* safe from this round's quiz: from a temptation, or won in a game */
const safe = (c, u) => { c.picks.exs = put(c.picks.exs, u, 1); };

/* ------------------------------------------------------------------ the team games */
export const GAMES = {
  vault: {
    name: 'The Vault', worth: 'Every piece of the code that is right earns money.',
    how: ['Your phone shows you your own piece of the code for a few seconds.', 'Remember it, then type it in. The third one goes in backwards.', 'Everybody is on the left lock or the right lock. You only find out how many pieces were wrong on each side.'],
    mole: 'Type yours wrong. A swapped digit looks like an honest mistake.', gl: 'Mixes up two digits in somebody else\u2019s piece, on every code from now on.',
    W: [[6, 0], [8, 0], [6, 1]], T: [3500, 3000, 13000, 3800],
    init(c, g, h) { const us = shuffle(alive(c.cs)); g.side = Object.fromEntries(us.map((u, i) => [u, i % 2])); g.w = 0; g.at = g.st; g.ok = []; h.code = {}; h.in = {}; h.wrong = {}; h.miss = {}; us.forEach((u) => { h.code[u] = this.W.map(([n]) => digs(n)); c.picks.x[u] = { code: h.code[u] }; }); g.did = {}; g.total = sum(this.T); },
    part(g, n) { const e = n - g.at; let a = 0; for (let i = 0; i < 4; i++) { a += this.T[i]; if (e < a) return [i, a - e]; } return [4, 0]; },
    input(c, u, m, g, h) { if (m.w !== g.w || has(g.did, u)) return; const [p] = this.part(g, c.now() - 900); if (p > 2 || c.now() < g.at + this.T[0] + this.T[1] - 300) return; let v = String(m.v || '').replace(/\D/g, '').slice(0, 9); const want = this.want(h.code[u][g.w], g.w); if (h.gl && u !== h.gl && aim(c, u) && v === want) { const a = v.split(''); let i = 0; for (let k = 0; k < 40; k++) { const j = ri(a.length - 1); if (a[j] !== a[j + 1]) { i = j; [a[i], a[i + 1]] = [a[i + 1], a[i]]; break; } } if (a.join('') !== v) { v = a.join(''); c.story(`used a hack to scramble ${c.name(u)}\u2019s code`); h.gl = null; } } h.in[u] = v; g.did = put(g.did, u, 1); return true; },
    want: (s, w) => (GAMES.vault.W[w][1] ? s.split('').reverse().join('') : s),
    tick(c, g, h) { const n = c.now(), al = alive(c.cs), end = g.at + this.T[0] + this.T[1] + this.T[2]; if (g.ok.length === g.w) { const all = al.every((u) => has(g.did, u)); if (n < end + 1100 && !all) return; if (all && n < end) g.at -= end - n; const r = [0, 0]; al.forEach((u) => { const ok = h.in[u] === this.want(h.code[u][g.w], g.w); if (ok) r[g.side[u]]++; else { h.wrong[u] = (h.wrong[u] || 0) + 1; } }); g.ok = g.ok.concat([r]); return true; } if (n < g.at + g.total) return; if (g.w >= 2) return 'end'; g.w++; g.at = n; g.did = {}; h.in = {}; return true; },
    end(c, g, h) { const al = alive(c.cs), n = [0, 1].map((s) => al.filter((u) => g.side[u] === s).length * 3), k = [0, 1].map((s) => sum(g.ok.map((r) => r[s]))), cl = clue(c, h.wrong, 'At least one of these typed a wrong piece'), w = h.wrong[c.picks.mole] || 0; if (w) c.story(`typed ${w} wrong piece${w > 1 ? 's' : ''} of the code`); return { frac: sum(k) / Math.max(1, sum(n)), line: `Left lock ${k[0]} of ${n[0]}. Right lock ${k[1]} of ${n[1]}.`, clue: cl, facts: [two('Which lock was the Mole on in The Vault?', ['Left', 'Right'], al, (u) => g.side[u]), named(c, cl, 'Vault')] }; }
  },
  buckets: {
    name: 'Bucket Brigade', worth: 'The more water that reaches the fire, the more money you earn.',
    how: ['You are all in one long line. Seven buckets of water go down it fast, hand to hand.', 'When a bucket gets to you, press PASS while the marker is in the green. Miss it and water spills.', 'A BIG spill makes a splash, and everybody sees who did it. Little spills don\u2019t show. Only you can see how full your bucket was when you got it.'],
    mole: 'Miss by just a little every time. Little spills don\u2019t splash, so nobody sees them.', gl: 'Makes other people spill big, over and over, until the game ends. Everybody sees THEM splash.',
    B: 7, S: 2000,
    init(c, g, h) { g.od = shuffle(alive(c.cs)); g.n = 0; g.slots = g.od.length + 2 * (this.B - 1); h.lv = Array(this.B).fill(1); h.e = {}; h.lost = {}; g.got = []; g.gr = Array.from({ length: g.slots }, () => 25 + ri(51)); g.od.forEach((u) => { c.picks.x[u] = { in: {} }; }); this.tell(c, g, h); },
    /* who holds which bucket in time slot s */
    held(g, s) { const o = []; for (let b = 0; b < this.B; b++) { const i = s - 2 * b; if (i >= 0 && i < g.od.length) o.push([b, i, g.od[i]]); } return o; },
    tell(c, g, h) { this.held(g, g.n).forEach(([b, , u]) => { const x = c.picks.x[u] || (c.picks.x[u] = { in: {} }); x.in = put(x.in, 'b' + b, Math.round(h.lv[b] * 100)); }); },
    input(c, u, m, g, h) { if (m.s !== g.n) return; const q = this.held(g, g.n).find((z) => z[2] === u); if (!q || h.e[u + g.n] != null) return; h.e[u + g.n] = clamp(Number(m.e) || 0, 0, 1); },
    tick(c, g, h) { if (c.now() < g.st + (g.n + 1) * this.S + 250) return; const mx = Math.min(0.42, 1.9 / g.od.length), sp = []; this.held(g, g.n).forEach(([b, i, u]) => { let e = h.e[u + g.n]; e = e == null ? 0.9 : e; let cut = e * mx; if (e > 0.35) sp.push(i); if (h.gl && u !== h.gl && aim(c, u)) { cut = 1 - (1 - cut) * 0.6; if (!sp.includes(i)) sp.push(i); h.gl = null; c.story(`put a leak in the bucket ${c.name(u)} was holding`); } const was = h.lv[b]; h.lv[b] = was * (1 - cut); h.lost[u] = (h.lost[u] || 0) + was - h.lv[b]; if (i === g.od.length - 1) g.got = g.got.concat(Math.round(h.lv[b] * 100)); }); g.n++; g.sp = sp; if (g.n >= g.slots) return 'end'; this.tell(c, g, h); return true; },
    end(c, g, h) { const al = g.od, half = Math.ceil(al.length / 2), L = [0, 1].map((s) => sum(al.filter((_, i) => (i < half ? 0 : 1) === s).map((u) => h.lost[u] || 0))), cl = clue(c, Object.fromEntries(al.map((u) => [u, (h.lost[u] || 0) > 0.25 ? h.lost[u] ** 2 : 0])), 'At least one of these spilled a lot'), z = Math.round((h.lost[c.picks.mole] || 0) * 100 / this.B); if (z > 4) c.story(`spilled ${z}% of a bucket every time, on average`); return { frac: Math.min(1, sum(h.lv) / this.B / 0.85), line: `${g.got.length ? `The buckets arrived ${LIST(g.got.map((x) => x + '%'))} full.` : 'No bucket made it to the fire.'} More was spilled in the ${L[0] > L[1] ? 'front' : 'back'} half of the line.`, clue: cl, facts: [two('Where was the Mole standing in the Bucket Brigade line?', ['Front half', 'Back half'], al, (u) => (al.indexOf(u) < half ? 0 : 1)), named(c, cl, 'Bucket Brigade')] }; }
  },
  jar: {
    name: 'Jellybean Jar', worth: 'The closer the team\u2019s average guess is, the more money you earn.',
    how: ['A jar of jellybeans is on the screen. How many are in it? There are hundreds. The jar is a different shape every time, and so is the size of the beans.', 'Everybody guesses. The team\u2019s answer is the average of all the guesses.', 'You see every guess afterward, but not who made it.'],
    mole: 'You can see the real number. Guess wrong, but not wildly wrong.', gl: 'Doubles other people\u2019s guesses, on every jar from now on.',
    T: [18000, 7500],
    init(c, g, h) { g.w = 0; g.at = g.st; g.did = {}; g.res = []; g.n = shuffle([[280, 300], [580, 400], [980, 520]]).map(([a, b]) => a + ri(b)); g.seed = ri(1e6); h.in = {}; h.off = {}; alive(c.cs).forEach((u) => { c.picks.x[u] = {}; }); c.picks.x[c.picks.mole] = { n: g.n.slice() }; h.n = g.n; delete g.n; g.show = h.n[0] * 7 + 13; },
    input(c, u, m, g, h) { const v = Math.round(Number(m.v)); if (m.w !== g.w || g.res.length > g.w || !(v > 0) || v > 3000) return; h.in[u] = v; g.did = put(g.did, u, 1); return true; },
    tick(c, g, h) { const n = c.now(), al = alive(c.cs); if (g.res.length === g.w) { const all = al.every((u) => has(g.did, u)); if (all && n < g.at + this.T[0] - 2500) { g.at = n - this.T[0] + 2500; return true; } if (n < g.at + this.T[0] + 500) return; if (h.gl) { vs(c, al.filter((u) => u !== h.gl && h.in[u])).slice(0, 1).forEach((u) => { h.in[u] = Math.min(6000, h.in[u] * 2); c.story(`used a hack to double ${c.name(u)}\u2019s guess`); }); h.gl = null; } const N = h.n[g.w], v = al.map((u) => h.in[u]).filter(Boolean), avg = v.length ? sum(v) / v.length : 0; al.forEach((u) => { const e = h.in[u] ? Math.abs(h.in[u] - N) / N : 0.6; h.off[u] = (h.off[u] || 0) + (e > 0.45 ? e : 0); if (u === c.picks.mole && h.in[u]) h.m = (h.m || []).concat(h.in[u]); }); const e = Math.abs(avg - N) / N; g.res = g.res.concat({ N, avg: Math.round(avg), v: v.sort((a, b) => a - b), p: v.length ? clamp(1 - (e - 0.04) / 0.36, 0, 1) : 0 }); return true; } if (n < g.at + this.T[0] + this.T[1]) return; if (g.w >= 2) return 'end'; g.w++; g.at = n; g.did = {}; h.in = {}; g.show = h.n[g.w] * 7 + 13; return true; },
    end(c, g, h) { const cl = clue(c, h.off, 'At least one of these was way off'); if (h.m) c.story(`guessed ${LIST(h.m)} when the real numbers were ${LIST(h.n.slice(0, h.m.length))}`); return { frac: sum(g.res.map((r) => r.p)) / 3, line: 'Your averages were ' + LIST(g.res.map((r) => r.avg)) + '. The jars held ' + LIST(g.res.map((r) => r.N)) + '.', clue: cl, facts: [named(c, cl, 'Jellybean Jar')] }; }
  },
  bridge: {
    name: 'Blind Bridge', worth: 'Every safe step earns money. A broken plank earns nothing.',
    how: ['You take turns stepping, and only one plank in each row is safe. The person stepping can\u2019t see which one.', 'Before each step the planks flash. A few of the others see the safe one flash GREEN. Nobody knows who got a look, and once in a while the flash is wrong.', 'Everybody can point at a plank, even if they saw nothing. The person stepping decides who to believe.'],
    mole: 'You can always see the safe path. Say you saw it, and point at a wrong plank. Falling yourself is risky, because everybody sees it.', gl: 'For the rest of the game, half of the people who get a look are shown the WRONG plank.',
    C: 4, LOOK: 3500, STEP: 15000, SHOW: 3600,
    init(c, g, h) { g.od = shuffle(alive(c.cs)); h.path = g.od.map(() => ri(4)); g.i = 0; g.took = []; h.lie = {}; this.row(c, g, h, g.st); },
    /* a new row: pick who gets a look. About half of them at first, and only one or two by the end */
    row(c, g, h, at) {
      const M = c.picks.mole, u = g.od[g.i], n = g.od.length, oth = shuffle(g.od.filter((x) => x !== u && x !== M)), k = Math.max(1, Math.round((n - 1) * 0.5 * (1 - 0.65 * g.i / Math.max(1, n - 1)))), t = h.path[g.i], bad = (t + 1 + ri(3)) % 4; g.at = at; g.pt = {}; h.see = {};
      oth.slice(0, k).forEach((x, i) => { h.see[x] = (h.hk && i < Math.ceil(k / 2)) || rnd() < 0.1 ? bad : t; }); g.od.forEach((x) => { c.picks.x[x] = { i: g.i, see: x !== u && has(h.see, x) ? h.see[x] : -1 }; }); if (g.od.includes(M)) c.picks.x[M] = { i: g.i, see: u === M ? -1 : t, path: h.path.slice() };
    },
    input(c, u, m, g, h) { const k = Number(m.k); if (m.i !== g.i || !(k >= 0 && k < 4) || g.took.length > g.i || c.now() < g.at + this.LOOK - 300 || !g.od.includes(u)) return; if (u === g.od[g.i]) { this.step(c, g, h, Math.floor(k)); return true; } g.pt = put(g.pt, u, Math.floor(k)); return true; },
    step(c, g, h, k) { const t = h.path[g.i], ok = k === t ? 1 : 0, u = g.od[g.i]; Object.keys(g.pt).forEach((w) => { if (g.pt[w] !== t && (w === c.picks.mole || h.see[w] === t)) h.lie[w] = (h.lie[w] || 0) + 1; }); g.took = g.took.concat({ u, k, t, ok }); g.end = c.now() + this.SHOW; if (u === c.picks.mole && !ok) c.story('broke a plank'); },
    tick(c, g, h) { const n = c.now(); if (h.gl) { h.hk = 1; h.gl = null; c.story('hacked the bridge, so half of the lookouts saw the wrong plank'); if (n < g.at + 200 && !g.took.length) this.row(c, g, h, g.at); return true; } if (g.took.length === g.i) { if (n < g.at + this.LOOK + this.STEP + 600) return; const w = [0, 1, 2, 3].filter((k) => k !== h.path[g.i]); this.step(c, g, h, w[ri(3)]); return true; } if (n < g.end) return; if (g.i >= g.od.length - 1) return 'end'; g.i++; this.row(c, g, h, n); return true; },
    end(c, g, h) { const al = g.od, ok = g.took.filter((q) => q.ok).length, fell = new Set(g.took.filter((q) => !q.ok).map((q) => q.u)), half = Math.ceil(al.length / 2), cl = clue(c, Object.fromEntries(al.map((u) => [u, h.lie[u] ? h.lie[u] ** 2 : 0])), 'At least one of these saw the safe plank and pointed at a bad one'), z = h.lie[c.picks.mole] || 0; if (z) c.story(`pointed at the wrong plank ${z} time${z > 1 ? 's' : ''}`); return { frac: ok / al.length, line: `${ok} of ${al.length} steps were safe.` + (fell.size ? ' Planks broke under ' + LIST([...fell].map(c.name)) + '.' : ''), clue: cl, facts: [fell.size ? yes('Did a plank break under the Mole on the Blind Bridge?', al, (u) => fell.has(u)) : null, two('When did the Mole cross the Blind Bridge?', ['First half', 'Second half'], al, (u) => (al.indexOf(u) < half ? 0 : 1)), named(c, cl, 'Blind Bridge')] }; }
  },
  piano: {
    name: 'Heavy Lifting', worth: 'Every second the piano spends in the green zone earns money.',
    how: ['The whole team is lifting one piano. Slide your handle up to pull harder and down to ease off.', 'Keep the piano inside the green zone. The zone moves.', 'Some of you are stronger than others, and nobody knows who. If the piano leans, one side is pulling harder.'],
    mole: 'Pull the wrong way. If it is too low, ease off. If it is too high, pull. Nobody knows it, but you are the strongest one here.', gl: 'Turns two other players\u2019 handles upside down for 8 seconds. It keeps coming back until the game ends.',
    SEC: 50,
    init(c, g, h) { const us = shuffle(alive(c.cs)); g.side = Object.fromEntries(us.map((u, i) => [u, i % 2])); h.w = Object.fromEntries(us.map((u) => [u, 0.6 + rnd()])); g.L = 20; g.z = 45; g.tilt = 0; g.in = 0; h.v = 20; h.at = g.st; h.in = 0; h.pubAt = 0; h.bad = {}; h.ph = rnd() * 6; h.a = [20, 20]; us.forEach((u) => { c.picks.x[u] = {}; }); },
    p(c, u) { const q = c.lv()[u], v = q && q.gn === c.cs.n ? Number(q.p) : 20; return clamp(isFinite(v) ? v : 20, 0, 100); },
    zone(h, t) { return 50 + 19 * Math.sin(t * 0.3 + h.ph) + 11 * Math.sin(t * 0.7 + h.ph * 2); },
    tick(c, g, h) {
      const n = c.now(), t = (n - g.st) / 1000, dt = clamp((n - h.at) / 1000, 0, 0.5), al = alive(c.cs); h.at = n; if (t < 0) return; if (t >= this.SEC) return 'end';
      if (h.gl) { const q = vs(c, al.filter((u) => u !== h.gl)).slice(0, 2); h.flip = { us: q, till: n + 8000 }; c.story(`turned the handles of ${LIST(q.map(c.name))} upside down`); h.gl = null; }
      const S = [[0, 0], [0, 0]], z = this.zone(h, t); al.forEach((u) => { let p = this.p(c, u); if (h.flip && n < h.flip.till && h.flip.us.includes(u)) p = 100 - p; const s = S[g.side[u]], w = h.w[u] * pull(c, u); s[0] += p * w; s[1] += w; const e = z - h.v; if (Math.abs(e) > 7 && (p - z) * e < -Math.abs(e) * 8) h.bad[u] = (h.bad[u] || 0) + dt; });
      const A = S.map((s) => (s[1] ? s[0] / s[1] : 0)), T_ = al.length ? (S[0][0] + S[1][0]) / (S[0][1] + S[1][1]) : 0; h.v += (T_ - h.v) * Math.min(1, dt / 1.1); h.a = h.a.map((q, i) => q + (A[i] - q) * Math.min(1, dt / 1.1)); if (t > 3 && Math.abs(h.v - z) < 8.5) h.in += dt; if (n - h.pubAt < 190) return; h.pubAt = n; g.L = Math.round(h.v * 10) / 10; g.z = Math.round(z * 10) / 10; g.tilt = Math.round(clamp((h.a[1] - h.a[0]) / 2.4, -14, 14) * 10) / 10; g.in = Math.round(h.in * 10) / 10; return true;
    },
    end(c, g, h) { const al = alive(c.cs), cl = clue(c, Object.fromEntries(al.map((u) => [u, (h.bad[u] || 0) > 3 ? h.bad[u] ** 2 : 0])), 'At least one of these was fighting the team'), z = Math.round(h.bad[c.picks.mole] || 0); if (z > 3) c.story(`pulled the wrong way for ${z} seconds`); return { frac: Math.min(1, h.in / ((this.SEC - 3) * 0.92)), line: `The piano was in the green zone for ${Math.round(h.in)} of ${this.SEC - 3} seconds.`, clue: cl, facts: [two('Which rope was the Mole on in Heavy Lifting?', ['Left', 'Right'], al, (u) => g.side[u]), named(c, cl, 'Heavy Lifting')] }; }
  },
  dig: {
    name: 'Bad Directions', worth: 'Dig up the right mound and you earn all of it. A wrong dig earns a little for each vote on the right one.',
    how: ['A Golden Carrot is buried under one of 16 mounds. Each of you gets one hint about where.', 'Tell the team your hint. Everybody sees what everybody said.', 'Then you all vote on where to dig. Careful: an honest player can get a bad hint, and has no idea.'],
    mole: 'You know where it is. Tell the team something false, and vote for the wrong mound.', gl: 'Changes what somebody else told the team, on every dig.',
    T: [17000, 24000, 7500], FL: ['red', 'blue', 'yellow', 'green'],
    /* mound i: 4 across. Every quarter of the field has one flag of each colour */
    flag: (i) => [0, 1, 2, 3, 2, 3, 0, 1, 1, 0, 3, 2, 3, 2, 1, 0][i], big: (i) => [1, 0, 0, 1, 0, 1, 1, 0, 0, 1, 1, 0, 1, 0, 0, 1][i],
    say: (k) => ({ T: 'It\u2019s in the top half', B: 'It\u2019s in the bottom half', L: 'It\u2019s in the left half', R: 'It\u2019s in the right half', b: 'It\u2019s a big mound', s: 'It\u2019s a small mound', E: 'It\u2019s on the outside edge', M: 'It\u2019s in the middle four', f0: 'The flag is red', f1: 'The flag is blue', f2: 'The flag is yellow', f3: 'The flag is green', n0: 'The flag is not red', n1: 'The flag is not blue', n2: 'The flag is not yellow', n3: 'The flag is not green' }[k]),
    fits(k, i) { const y = Math.floor(i / 4), x = i % 4, e = x === 0 || x === 3 || y === 0 || y === 3, f = this.flag(i); return { T: y < 2, B: y > 1, L: x < 2, R: x > 1, b: !!this.big(i), s: !this.big(i), E: e, M: !e }[k] ?? (k[0] === 'f' ? f === +k[1] : f !== +k[1]); },
    lieFor(k) { return { T: 'B', B: 'T', L: 'R', R: 'L', b: 's', s: 'b', E: 'M', M: 'E' }[k] || (k[0] === 'f' ? 'f' + ((+k[1] + 1 + ri(3)) % 4) : 'f' + k[1]); },
    deal(c, g, h) { const t = h.t = ri(16), al = shuffle(alive(c.cs)), f = this.flag(t), K = [this.fits('T', t) ? 'T' : 'B', this.fits('L', t) ? 'L' : 'R', 'f' + f, this.big(t) ? 'b' : 's', 'n' + ((f + 1 + ri(3)) % 4), this.fits('E', t) ? 'E' : 'M']; h.hint = {}; h.bad = null; const M = c.picks.mole, hon = al.filter((u) => u !== M); hon.forEach((u, i) => { h.hint[u] = K[i % K.length]; }); h.hint[M] = K[ri(4)]; /* honest players with a bad hint. In bigger teams there are two, so a wrong hint alone never gives the Mole away */ shuffle(hon).slice(0, hon.length > 8 ? 2 : hon.length > 5 ? (rnd() < 0.4 ? 2 : 1) : rnd() < 0.55 ? 1 : 0).forEach((u) => { h.bad = u; h.hint[u] = this.lieFor(h.hint[u]); }); al.forEach((u) => { const k = h.hint[u], alt = shuffle([this.lieFor(k), ...['T', 'B', 'L', 'R', 'b', 's', 'f0', 'f1', 'f2', 'f3'].filter((q) => q !== k)]).filter((q, i, a) => a.indexOf(q) === i).slice(0, 3); c.picks.x[u] = Object.assign({ hint: k, pick: shuffle([k, ...alt]), w: g.w }, u === M ? { t } : {}); }); h.said = {}; h.vote = {}; g.said = null; g.did = {}; g.votes = null; g.ph = 'tell'; g.at = Math.max(g.st, c.now()); },
    init(c, g, h) { g.w = 0; g.res = []; g.old = []; h.m = []; this.deal(c, g, h); },
    input(c, u, m, g, h) { if (m.w !== g.w) return; if (g.ph === 'tell' && c.picks.x[u].pick.includes(m.h)) { if (h.said[u]) return; h.said[u] = m.h; g.did = put(g.did, u, 1); return true; } if (g.ph === 'vote' && m.v >= 0 && m.v < 16) { h.vote[u] = Math.floor(m.v); g.did = put(g.did, u, 1); return true; } },
    tick(c, g, h) {
      const n = c.now(), al = alive(c.cs), all = al.every((u) => has(g.did, u)), M = c.picks.mole;
      if (g.ph === 'tell') { if (n < g.at + this.T[0] + 400 && !all) return; if (h.gl) { const u = vs(c, al.filter((u) => u !== h.gl && h.said[u]))[0]; if (u) { h.said[u] = this.lieFor(h.said[u]); c.story(`changed what ${c.name(u)} told the team`); } h.gl = null; } if (h.said[M] && !this.fits(h.said[M], h.t)) h.m.push('told the team \u201c' + this.say(h.said[M]) + '\u201d, which was a lie'); g.said = Object.assign({}, h.said); g.did = {}; g.ph = 'vote'; g.at = n; return true; }
      if (g.ph === 'vote') { if (all && n < g.at + this.T[1] - 2500) { g.at = n - this.T[1] + 2500; return true; } if (n < g.at + this.T[1] + 400) return; const k = Array(16).fill(0); Object.values(h.vote).forEach((v) => k[v]++); const mx = Math.max(...k), top = k.map((v, i) => [v, i]).filter((q) => q[0] === mx && mx), d = top.length ? top[ri(top.length)][1] : -1, V = Object.values(h.vote).length, wrong = al.filter((u) => g.said[u] && !this.fits(g.said[u], h.t)).length; g.votes = Object.assign({}, h.vote); g.dug = d; g.t = h.t; g.res = g.res.concat({ ok: d === h.t ? 1 : 0, p: d === h.t ? 1 : V ? (k[h.t] / V) * 0.6 : 0, wrong }); g.old = g.old.concat({ said: g.said, votes: g.votes, t: h.t }); g.ph = 'show'; g.at = n; return true; }
      if (n < g.at + this.T[2]) return; if (g.w >= 1) return 'end'; g.w++; this.deal(c, g, h); return true;
    },
    end(c, g, h) {
      const al = alive(c.cs), ok = g.res.filter((r) => r.ok).length, W = ['first', 'second'], F_ = []; h.m.forEach((s) => c.story(s));
      g.old.forEach((o, i) => { const S = [...new Set(al.map((u) => o.said[u]).filter(Boolean))]; if (S.length > 1) { const pick = shuffle(S).slice(0, 3), a = {}; al.forEach((u) => { const k = pick.indexOf(o.said[u]); a[u] = k < 0 ? pick.length : k; }); const more = al.some((u) => a[u] === pick.length); F_.push({ q: `What did the Mole tell the team in the ${W[i]} dig of Bad Directions?`, o: pick.map((k) => this.say(k)).concat(more ? ['Something else'] : []), a }); } F_.push(yes(`Did the Mole vote for the right mound in the ${W[i]} dig?`, al, (u) => o.votes[u] === o.t)); });
      return { frac: sum(g.res.map((r) => r.p)) / 2, line: `You dug up ${ok} of 2 Golden Carrots. ${sum(g.res.map((r) => r.wrong))} of the directions were wrong.`, clue: null, facts: F_ };
    }
  }
};
Object.assign(GAMES, more({ shuffle, clue, yes, two, named, LIST, alive, other, order }), tvGames({ shuffle, clue, yes, two, named, LIST, alive, safe, coins, order }), moreGames({ shuffle, clue, yes, two, named, LIST, alive, safe, order, looks: traits }), bigGames({ shuffle, clue, yes, two, named, LIST, alive, safe, order, looks: traits }));
{ const K = { vault: 'memory', bridge: 'trust', buckets: 'timing', piano: 'timing', jar: 'mind', dig: 'mind' }; Object.keys(K).forEach((k) => { GAMES[k].kind = K[k]; }); }
export const ORDER = Object.keys(GAMES);
/* tonight's games: the ones that are switched on, last time's go to the back, and two of the same kind don't sit next to each other,
   and only one game a round can make somebody safe, when that can be helped */
const lineUp = (n, skip, last, per) => { let on = ORDER.filter((k) => !(skip || []).includes(k)); if (!on.length) on = ORDER.slice(); let q = shuffle(on.filter((k) => !(last || []).includes(k))).concat(shuffle(on.filter((k) => (last || []).includes(k)))), out = []; q = q.slice(0, Math.max(n, 0)); while (out.length < n) { if (!q.length) q = shuffle(on); const p = out.length ? GAMES[out[out.length - 1]].kind : '', sf = out.length % per ? GAMES[out[out.length - 1]].safe : 0, ok = (k) => k !== out[out.length - 1] && !(sf && GAMES[k].safe); let i = q.findIndex((k) => GAMES[k].kind !== p && ok(k)); if (i < 0) i = q.findIndex(ok); if (i < 0) { const z = shuffle(on.filter((k) => !out.includes(k) && ok(k)))[0]; if (z) { q.pop(); q.unshift(z); i = 0; } } out.push(q.splice(Math.max(0, i), 1)[0]); } return out; };

/* ------------------------------------------------------------------ the night */
/* how fast the night goes. In the games it is the clock itself that runs slower, so every timer and everything that moves slows down together.
   Things that move while you act slow down less, and games about real seconds not at all */
export const SPEED = { relaxed: 1.5, normal: 1.2, fast: 1 };
const REAL_ = ['wire', 'bus', 'whisper', 'shot'], LIVE_ = ['piano', 'buckets', 'laser', 'lights', 'mail', 'rafts', 'drive', 'hot', 'shhh', 'tower', 'maze', 'lastout', 'agree', 'mines', 'pipes', 'parking', 'picture', 'scale', 'count'];
export const speedFor = (id, o) => { const k = SPEED[o] || SPEED.relaxed; return REAL_.includes(id) ? 1 : LIVE_.includes(id) ? Math.round((1 + (k - 1) * 0.5) * 100) / 100 : k; };
/* the time inside a game. Everybody works it out the same way, from the same start */
export const gameNow = (cs, n) => (cs && cs.ph === 'game' && cs.gg && cs.gg.st && cs.sp > 1 ? cs.gg.st + (n - cs.gg.st) / cs.sp : n);
const slow = (c) => { if (!(c.cs.sp > 1)) return c; const o = Object.create(c); o.now = () => gameNow(c.cs, c.now()); return o; };
/* "9 seconds" in the rules has to be true at this speed */
export const hows = (cs, s) => (cs.sp > 1 ? s.replace(/\b(\d+) seconds/g, (_, n) => Math.round(n * cs.sp) + ' seconds') : s);
export const HOWT = 45000, QT = 80, NEXT = { roles: 'Everybody has seen their role: start', pick: 'Count the votes now', picked: 'Next', round: 'Go to the first game', how: 'Start this game now', game: 'End this game now', res: 'Next', button: 'Time\u2019s up', btnres: 'Next', talk: 'Start the quiz', quiz: 'End the quiz now', cer: 'Hurry up', cerend: 'Next', final: 'Reveal the Mole', reveal: 'Next', end: 'Finish: show the results' };
export const TEMPT = { button: { name: 'The Red Button', did: 'pressed it' }, envelope: { name: 'The Envelope', did: 'opened it' } };
const AUTO = { roles: 25000, round: 11000, res: 16000, btnres: 8000, talk: 60000, cerend: 10000, final: 9000 };
const others = (c) => alive(c.cs).filter((u) => u !== c.picks.mole);
export const roundsFor = (n) => clamp(n - 3, 1, 3);
/* how many go home this round, so that two are left to face the last quiz */
/* a bigger team is harder to ruin, so the Mole gets more hacks. Never more than two games out of three */
export const hacksFor = (o, n, games) => (o === 'none' ? 0 : Number(o) > 0 ? clamp(Math.round(Number(o)), 1, 5) : Math.min(n < 7 ? 2 : n < 10 ? 3 : 4, Math.max(1, Math.floor(games * 2 / 3))));
/* when nobody goes home: how many lose points after each quiz */
export const redsNow = (n) => (n > 8 ? 3 : n > 5 ? 2 : 1), LOSE = 2;
export const cutsNow = (left, r, R) => Math.max(0, Math.ceil((left - 2) / (R - r + 1)));

const go = (c, ph, ms) => { const cs = c.cs, pc = 1 + ((SPEED[c.o.speed] || SPEED.relaxed) - 1) * 0.7; if (ms) ms = Math.round(ms * pc); cs.ph = ph; cs.n++; cs.at = c.now(); const auto = c.o.pace === 'automatic'; cs.endsAt = ms ? c.now() + ms : AUTO[ph] && auto ? c.now() + AUTO[ph] * pc : null; };
const send = (c) => { const P = c.picks; c.cs.us.forEach((u) => { const v = { role: P.mole === u ? 'mole' : 'det', x: has(P.out, u) ? null : P.x[u] || null, ex: has(P.exs, u) ? 1 : 0, fix: has(P.fix, u) ? 1 : 0, tip: (P.tip || {})[u] || null, ko: (P.ko || {})[u] || null, pts: (P.pts || {})[u] || 0, n: c.cs.n }; if (P.mole === u) { v.tgt = P.tgt || ''; v.gl = P.gl; v.glOn = P.arm || (P.g && (P.g.gl || P.g.hk || (P.g.fx_ && c.cs.gid in AGAIN))) ? 1 : 0; } const j = JSON.stringify(v); if (c.sentV[u] !== j) { c.sentV[u] = j; c.priv(u, JSON.parse(j)); } }); };

/* what one round of a game was worth, said right away. Some games pay for each round; the others only have a total so far */
const PAYS = { vault: 3, jar: 3, bridge: 0, dig: 2, sketch: 2, potluck: 3, brain: 5, lineup: 5, wire: 3, story: 2, mission: 3, maze: 3, robbery: 2, parking: 2, deal: 3, half: 4, many: 4, picture: 2, lamp: 4, move: 4, trophy: 3, peek: 3, whose: 5, lift: 4, jumper: 2, cases: 2, likely: 5, scale: 3, hat: 3, fake: 5, cups: 3, stamp: 3, dial: 4, paint: 2, shot: 4, chain: 0, pipes: 2 }, SOFAR = ['auction', 'three', 'herd', 'hot', 'chests', 'sink', 'cave'];
const mark = (c) => {
  const cs = c.cs, P = c.picks, g = cs.gg, id = cs.gid, h = P.g; if (!g || !h || cs.ph !== 'game') return; const show = g.ph ? ['show', 'out'].includes(g.ph) : 1, n = (g.res || g.took || g.ok || []).length || 0, k = (g.ph || '') + ':' + (g.w ?? '') + ':' + (g.s ?? '') + ':' + (g.i ?? '') + ':' + ((g.res || g.took || g.ok || []).length ?? 0);
  if (!(id in PAYS) && !SOFAR.includes(id)) return; if (g.payk === k) return; g.payk = k; if (!show || (!g.ph && !n)) { if (g.pay) g.pay = null; return; } if (!g.ph && h.mn === n) { g.pay = null; return; } h.mn = n;
  let f = 0; try { const x = Object.create(slow(c)); x.story = () => { }; x.cs = JSON.parse(JSON.stringify(cs)); x.picks = JSON.parse(JSON.stringify(P)); f = clamp(GAMES[id].end(x, x.cs.gg, x.picks.g).frac || 0, 0, 1); } catch (e) { return; }
  const W = cs.each, t = slow(c).now(); if (id in PAYS) { const N = PAYS[id] || g.od.length, d = Math.round((f - (h.mf || 0)) * W); h.mf = f; g.pay = { at: t, w: Math.max(0, d), of: Math.max(d, Math.round(W / N)) }; } else g.pay = { at: t, p: Math.round(f * 100) };
};

export const host = {
  init(c) {
    const us = c.us.slice(), real = us.filter((u) => !u.startsWith('bot_')), pool = c.o.who === 'real people first' && real.length ? real : us, per = clamp(Number(c.o.games) || 2, 1, 2), stay = c.o.out !== 'lowest scores go home', R = stay ? 3 : roundsFor(us.length); c.sentV = {};
    c.picks = { mole: pool[ri(pool.length)], x: {}, g: null, gl: hacksFor(c.o.hacks, us.length, per * R), facts: [], sab: [], q: null, ans: {}, tm: {}, hist: {}, pts: {}, out: {}, ko: {}, exs: {}, fix: {}, od: null, had: {}, qs: shuffle(BLIND.map((_, i) => i)), list: lineUp(per * R, c.o.skip, c.o.last, per), kinds: shuffle(['button', 'envelope']) };
    const prize = Math.round(clamp(Number(c.o.prize) || 60, 1, 2000) * 1e6);
    c.cs = { stay: stay ? 1 : 0, us, al: us.slice(), out: {}, ph: 'roles', n: 1, r: 0, R, per, gi: 0, prize, ng: per * R, each: Math.round(prize / (per * R)), real: c.o.real === 'no, just for fun' ? 0 : 1, pot: 0, lost: 0, max: 0, log: [], sus: {}, saw: {}, ids: Object.fromEntries(us.map((u) => [u, [c.name(u), c.ch(u) || '']])), at: c.now(), endsAt: null, done: false }; this.wire(c); if (c.o.pace === 'automatic') c.cs.endsAt = c.startAt + AUTO.roles;
    { const id = c.o.try && c.o.try !== 'off' && Object.keys(GAMES).find((k) => GAMES[k].name === c.o.try); if (id) { const cs = c.cs; cs.prac = 1; cs.real = 0; cs.ng = 1e9; cs.r = 1; cs.each = Math.round(prize / 6); c.picks.rf = []; c.picks.list = [id, id]; cs.k = 0; this.how(c); } }
  },
  wire(c) { c.sentV = c.sentV || {}; const nm = c.name; if (!c.nm0) { c.nm0 = 1; c.name = (u) => ((c.cs && c.cs.ids && c.cs.ids[u]) || [])[0] || nm(u); } c.story = (t) => { c.picks.sab.push({ g: (GAMES[c.cs.gid] || {}).name || '', t }); }; },
  round(c) { const cs = c.cs; cs.r++; cs.cut = cs.stay ? Math.min(redsNow(alive(cs).length), Math.max(0, alive(cs).length - 1)) : Math.min(cutsNow(others(c).length, cs.r, cs.R), Math.max(0, others(c).length - 1)); c.picks.exs = {}; c.picks.fix = {}; c.picks.rf = []; cs.k = 0; cs.sus = {}; c.picks.sv = {}; go(c, 'round', 10500); },
  how(c) { c.picks.tgt = '';
    const cs = c.cs, P = c.picks, id = P.list[cs.gi]; if (GAMES[id].role && !P.od && alive(cs).length > 2) { P.bv = {}; cs.did = {}; cs.pk = { q: BLIND[P.qs[0]] }; P.qs = P.qs.slice(1).concat(P.qs[0]); return go(c, 'pick', 20000); } if (!GAMES[id].role) cs.pk = null;
    cs.gid = id; cs.k++; cs.gg = null; c.picks.g = null; c.picks.arm = 0; cs.sp = speedFor(id, c.o.speed); cs.did = {}; go(c, 'how', HOWT); },
  /* most votes first. A tie goes to whoever has had the fewest turns tonight */
  pickOver(c) { const cs = c.cs, P = c.picks, al = alive(cs), G = GAMES[P.list[cs.gi]], k = {}; Object.values(P.bv).forEach((u) => { k[u] = (k[u] || 0) + 1; }); P.od = shuffle(al).sort((a, b) => (k[b] || 0) - (k[a] || 0) || (P.had[a] || 0) - (P.had[b] || 0)); const us = P.od.slice(0, Math.min(G.role[0], Math.max(1, al.length - 1))); us.forEach((u) => { P.had[u] = (P.had[u] || 0) + 1; }); cs.pk = G.hush ? { q: cs.pk.q, hush: 1 } : { q: cs.pk.q, us, v: us.map((u) => k[u] || 0) }; go(c, 'picked', 6000); },
  play(c) { const cs = c.cs, G = GAMES[cs.gid]; go(c, 'game'); cs.endsAt = null; const g = cs.gg = { st: c.now() + 3600 }, h = c.picks.g = {}; if (c.picks.arm && c.picks.gl > 0) { c.picks.gl--; h.gl = c.picks.mole; } c.picks.arm = 0; c.picks.x = {}; G.init(slow(c), g, h); },
  over(c) {
    const cs = c.cs, P = c.picks, G = GAMES[cs.gid]; let r; try { r = G.end(slow(c), cs.gg, P.g); } catch (e) { console.error(e); r = { frac: 0.5, line: '', facts: [] }; } const W = cs.gi >= cs.ng - 1 ? cs.prize - cs.max : cs.each, won = Math.round(clamp(r.frac || 0, 0, 1) * W);
    cs.max += W; cs.pot += won; cs.lost += W - won; cs.gi++; P.x = {}; P.g = null; P.od = null; const F_ = (r.facts || []).filter(Boolean); P.facts.push(...F_); P.rf.push(...F_); cs.log = cs.log.concat({ g: cs.gid, name: G.name, r: cs.r, won, of: W, pct: Math.round(won / W * 100), line: r.line, pat: r.pat || null, clue: r.clue || null }); cs.gg = null; go(c, 'res'); },
  /* practice goes around again with a new Mole: about half the time it's one of the real players, so you get to try both sides */
  again(c) { const cs = c.cs, P = c.picks, al = alive(cs), real = al.filter((u) => !u.startsWith('bot_')), bots = al.filter((u) => u.startsWith('bot_')), last = P.mole, L = real.includes(last) && bots.length ? bots : real.length ? real : al; const id = P.list[cs.gi] || P.list[P.list.length - 1]; P.list = Array.from({ length: cs.gi + 2 }, () => id); P.mole = L[ri(L.length)]; P.gl = hacksFor(c.o.hacks, cs.us.length, 6); P.sab = []; P.exs = {}; cs.log = cs.log.slice(-1); cs.pot = cs.lost = cs.max = 0; cs.k = 0; this.how(c); send(c); },
  afterGame(c) { const cs = c.cs; if (cs.prac) return this.again(c); if (cs.k === 1 && c.o.button !== 'off' && cs.r < cs.R && cs.pot >= cs.each * 0.1) { c.picks.hit = null; cs.did = {}; cs.tk = c.picks.kinds[(cs.r - 1) % 2]; { const L = c.picks.list; if (GAMES[L[cs.gi - 1]].safe || (GAMES[L[cs.gi]] || {}).safe) cs.tk = 'envelope'; } cs.cost = Math.min(cs.pot, Math.round(cs.each / 2)); return go(c, 'button', 16000); } if (cs.k < cs.per && cs.gi < c.picks.list.length) return this.how(c); this.talk(c); },
  btnOver(c) {
    const cs = c.cs, P = c.picks, u = P.hit, Z = TEMPT[cs.tk]; cs.btn = { hit: u ? 1 : 0 }; if (!u) { cs.log = cs.log.concat({ g: 'button', name: Z.name, r: cs.r, won: 0, line: 'Nobody touched it.', clue: null }); return go(c, 'btnres'); }
    const n = Math.min(cs.cost, cs.pot); cs.pot -= n; cs.lost += n; cs.btn.cost = n; const cl = clue(c, { [u]: 1 }, 'One of these ' + Z.did); cs.btn.us = cl ? cl.us : null;
    if (u === P.mole) P.sab.push({ g: Z.name, t: `${Z.did} and burned ${coins(n)} Cult Coins` }); else if (cs.tk === 'button') { safe(c, u); P.sab.push({ g: Z.name, t: `${c.name(u)} pressed it to be safe from the quiz. That was not the Mole`, raw: 1 }); } else { const q = shuffle(others(c).filter((w) => w !== u))[0]; if (q) P.tip = put(P.tip, u, (P.tip && P.tip[u] ? P.tip[u] + ' ' : '') + c.name(q) + ' is not the Mole.'); P.sab.push({ g: Z.name, t: `${c.name(u)} opened it to find out who was honest. That was not the Mole`, raw: 1 }); }
    if (cl) { const f = yes(`Was the Mole one of the ${cl.us.length === 2 ? 'two' : 'three'} names for ${Z.name.replace('The', 'the')} in round ${cs.r}?`, alive(cs), (w) => cl.us.includes(w)); P.facts.push(f); P.rf.push(f); } cs.log = cs.log.concat({ g: 'button', name: Z.name, r: cs.r, won: -n, line: 'Somebody ' + Z.did + '. It cost ' + coins(n) + '.', clue: cl }); go(c, 'btnres');
  },
  talk(c) { c.picks.sv = {}; c.cs.sus = {}; go(c, 'talk'); },
  /* every question can be answered by somebody who has the right suspect: the answer is something everybody could see */
  quiz(c, fin) {
    const cs = c.cs, P = c.picks, al = alive(cs), M = P.mole, N = fin ? 10 : clamp(Number(c.o.qs) || 7, 4, 10), good = (f) => { const v = al.map((u) => f.a[u]); return v.every((x) => x != null) && new Set(v).size > 1; };
    const looks = LOOKS.map(([q, s]) => yes(`Does the Mole\u2019s avatar ${q}?`, al, (u) => s.includes(c.ch(u)))), nm = (u) => (c.name(u) || '?').trim().toUpperCase()[0] || '?', letters = al.map(nm).filter((x) => /[A-Z]/.test(x)).sort(), mid = letters[Math.floor(letters.length / 2)]; if (mid && mid > 'A' && letters.length === al.length) looks.push(two('Which letter does the Mole\u2019s name start with?', ['Before ' + mid, mid + ' or after'], al, (u) => (nm(u) < mid ? 0 : 1)));
    const A = shuffle(P.rf.filter(good)), B = shuffle(P.facts.filter((f) => !P.rf.includes(f)).filter(good)), C = shuffle(looks.filter(good)), out = [], uq = new Set(), add = (L, n) => { for (const f of L) { if (n <= 0 || out.length >= N - 1) break; if (uq.has(f.q)) continue; uq.add(f.q); out.push(f); n--; } };
    add(A, Math.ceil((N - 1) * 0.65)); if (fin) add(B, 5); add(C, N); add(B, N); add(A, N); P.q = shuffle(out).concat({ q: 'Who is the Mole?', who: 1, o: al.slice(), a: Object.fromEntries(al.map((u, i) => [u, i])) }); P.ans = {}; P.tm = {}; cs.did = {}; cs.q = P.q.map((f) => ({ q: f.q, o: f.o, who: f.who || 0 })); cs.fin = fin ? 1 : 0; void M; go(c, 'quiz', (QT + (fin ? 25 : 0)) * 1000);
  },
  score(c, u) { const P = c.picks, a = P.ans[u] || {}; const n = P.q.reduce((k, f, i) => k + (a['q' + i] === f.a[P.mole] ? 1 : 0), 0); return Math.min(P.q.length, n + (has(P.fix, u) && !c.cs.fin ? 1 : 0)); },
  order(c, L) { const P = c.picks, t = (u) => P.tm[u] ?? 1e9; return L.slice().sort((a, b) => this.score(c, a) - this.score(c, b) || t(b) - t(a)); },
  quizOver(c) {
    const cs = c.cs, P = c.picks, al = alive(cs); cs.us.forEach((u) => { const h = P.hist[u] || (P.hist[u] = { ok: 0, n: 0 }); if (Object.keys(P.ans[u] || {}).length || al.includes(u)) { h.ok += this.score(c, u); h.n += P.q.length; } }); const card = (u) => ({ ok: this.score(c, u), of: P.q.length, t: P.tm[u] != null ? Math.round(P.tm[u] / 100) / 10 : null });
    if (cs.stay) al.forEach((u) => { P.pts[u] = (P.pts[u] || 0) + this.score(c, u) * (cs.fin ? 2 : 1); });
    if (cs.fin) { let L = this.order(c, others(c)); if (cs.stay) { const o = L.slice(); L = o.slice().sort((a, b) => P.pts[a] - P.pts[b] || o.indexOf(a) - o.indexOf(b)); } P.fin = { mole: P.mole, win: L[L.length - 1] || null, sc: Object.fromEntries(L.map((u) => [u, Object.assign(card(u), cs.stay ? { p: P.pts[u] } : {})])), bu: this.bust(c) }; cs.q = null; return go(c, 'final'); }
    /* nobody goes home: the lowest scores lose points. The Mole can turn red like anybody else, so red doesn't clear anyone */
    if (cs.stay) { const can = al.filter((u) => !has(P.exs, u)), K = Math.min(cs.cut, Math.max(0, can.length - 1)), cut = this.order(c, can).slice(0, K); P.saved = this.order(c, al).slice(0, K).some((u) => has(P.exs, u)); P.cut = cut; al.forEach((u) => { const red = cut.includes(u), was = P.pts[u]; if (red) P.pts[u] = Math.max(0, was - LOSE); P.ko[u] = Object.assign(card(u), { p: P.pts[u], d: was - P.pts[u], safe: has(P.exs, u) ? 1 : 0 }); }); const g = shuffle(al.filter((u) => !cut.includes(u))).slice(0, 3), o = shuffle(g.concat(cut)); cs.cer = { o, i: -1, res: {}, at: c.now() + 5000 }; cs.q = null; return go(c, 'cer'); }
    const can = others(c).filter((u) => !has(P.exs, u)), some = can.length < others(c).length, K = Math.min(cs.cut, some ? Math.max(0, can.length - 1) : can.length, Math.max(0, others(c).length - 1)), cut = this.order(c, can).slice(0, K), base = this.order(c, others(c)).slice(0, K); P.cut = cut; P.saved = base.some((u) => has(P.exs, u)); cut.forEach((u) => { P.ko[u] = card(u); });
    /* the reds land late, and the names stop once the last one is out */
    const o = shuffle(shuffle(al.filter((u) => !cut.includes(u))).slice(0, 3).concat(cut)); cs.cer = { o, i: -1, res: {}, at: c.now() + 5000 }; cs.q = null; go(c, 'cer');
  },
  /* busted: when more than half of the detectives pick the Mole in the final quiz, all the other players split the Mole's money. Anybody already out counts too, if they took the quiz */
  bust(c) { const cs = c.cs, P = c.picks, k = P.q.length - 1, a = P.q[k].a[P.mole], D = cs.us.filter((u) => u !== P.mole && (cs.al.includes(u) || Object.keys(P.ans[u] || {}).length)), v = D.filter((u) => (P.ans[u] || {})['q' + k] === a).length, on = v * 2 > D.length, all = cs.us.filter((u) => u !== P.mole && (cs.out[u] || {}).how !== 'left'), real = all.filter((u) => !u.startsWith('bot_')), W = real.length ? real : all; return { v, of: D.length, on: on ? 1 : 0, sh: on && W.length ? Math.floor(cs.lost / W.length) : 0, w: on ? W : [] }; },
  leave(c, u, how) { const cs = c.cs; if (!cs.al.includes(u)) return; cs.al = cs.al.filter((w) => w !== u); cs.out = put(cs.out, u, { r: cs.r, n: Object.keys(cs.out).length + 1, how: how || '' }); c.picks.out = put(c.picks.out, u, 1); },
  cerTick(c) { const cs = c.cs, P = c.picks, z = cs.cer, n = c.now(); if (n < z.at) return; if (z.i >= 0 && z.res[z.o[z.i]] == null) { const u = z.o[z.i], red = P.cut.includes(u); z.res = put(z.res, u, red ? 1 : 0); if (red && !cs.stay) this.leave(c, u); z.at = n + (red ? 4400 : 2000); return true; } if (z.i >= z.o.length - 1) { cs.saved = P.saved ? 1 : 0; cs.cutNow = P.cut.slice(); go(c, 'cerend'); return true; } z.i++; z.at = n + 4200; return true; },
  afterCer(c) { const cs = c.cs; if (cs.gi >= c.picks.list.length || cs.r >= cs.R || (!cs.stay && others(c).length <= 2) || alive(cs).length < 3) return this.quiz(c, 1); this.round(c); },
  reveal(c) { const cs = c.cs, P = c.picks; cs.end = { mole: P.fin.mole, st: 0 }; go(c, 'reveal', 5500); },
  /* the Mole, then the winner, then how it was done, one thing at a time */
  revealNext(c) { const cs = c.cs, P = c.picks, e = cs.end; if (e.st === 0) { cs.end = Object.assign({}, e, { st: 1, win: P.fin.win, sc: P.fin.sc, pot: cs.pot, lost: cs.lost, bu: P.fin.bu || null }); return go(c, 'reveal', 9000); } const S = P.sab; if (e.st - 2 < S.length - 1) { const st = e.st + 1; cs.end = Object.assign({}, cs.end, { st, sab: S.slice(0, st - 1), of: S.length }); return go(c, 'reveal', 5200); } const det = cs.us.filter((u) => u !== P.mole).map((u) => { const h = P.hist[u] || { ok: 0, n: 0 }; return cs.stay ? { u, ok: P.pts[u] || 0 } : { u, ok: h.ok, n: h.n }; }).sort((a, b) => b.ok - a.ok); cs.end = Object.assign({}, cs.end, { st: 99, sab: S, det: det.slice(0, 5) }); go(c, 'end', c.o.pace === 'automatic' ? 20000 : 0); },
  /* the host's NEXT button, and what happens when the clock runs out */
  next(c) {
    const cs = c.cs, p = cs.ph; if (cs.done) return; if (p === 'roles') this.round(c); else if (p === 'round') this.how(c); else if (p === 'how') this.play(c); else if (p === 'pick') this.pickOver(c); else if (p === 'picked') this.how(c); else if (p === 'game') this.over(c); else if (p === 'res') this.afterGame(c); else if (p === 'button') this.btnOver(c); else if (p === 'btnres') { if (cs.k < cs.per && cs.gi < c.picks.list.length) this.how(c); else this.talk(c); } else if (p === 'talk') this.quiz(c); else if (p === 'quiz') this.quizOver(c); else if (p === 'cer') { cs.cer.at = 0; } else if (p === 'cerend') this.afterCer(c); else if (p === 'final') this.reveal(c); else if (p === 'reveal') this.revealNext(c); else if (p === 'end') cs.done = true;
    send(c); c.pub();
  },
  input(c, u, m) {
    if (m && m.kk !== undefined) m = Object.assign({}, m, { k: m.kk }); const cs = c.cs, P = c.picks; if (cs.done || !cs.us.includes(u) || m.n !== cs.n) return; const in_ = cs.al.includes(u);
    if (cs.ph === 'roles' && m.saw) { if (!has(cs.saw, u)) { cs.saw = put(cs.saw, u, 1); c.pub(); } return; }
    if (cs.ph === 'quiz') { const i = Number(m.q), v = Number(m.v), f = P.q[i]; if (!f || !(v >= 0 && v < f.o.length) || has(cs.did, u) || (f.who && f.o[v] === u && u !== P.mole)) return; P.ans[u] = put(P.ans[u], 'q' + i, Math.floor(v)); if (Object.keys(P.ans[u]).length === P.q.length) { P.tm[u] = c.now() - cs.at; cs.did = put(cs.did, u, 1); c.pub(); } return; }
    if (cs.ph === 'talk' && m.sus) { if (m.sus === u || !cs.al.includes(m.sus)) return; P.sv[u] = m.sus; const s = {}; Object.values(P.sv).forEach((w) => { s[w] = (s[w] || 0) + 1; }); cs.sus = s; c.pub(); return; }
    if (!in_) return;
    /* ready to start, and the Mole can set a hack before the game even begins */
    if (cs.ph === 'how') { if (m.tgt != null && u === P.mole) { P.tgt = cs.al.includes(m.tgt) && m.tgt !== u ? m.tgt : ''; send(c); return; } if (m.gl && u === P.mole) { P.arm = P.arm ? 0 : P.gl > 0 ? 1 : 0; send(c); return; } if (m.rdy && !has(cs.did, u)) { cs.did = put(cs.did, u, 1); c.pub(); } return; }
    if (cs.ph === 'pick') { if (m.v === u || !cs.al.includes(m.v)) return; P.bv[u] = m.v; if (!has(cs.did, u)) { cs.did = put(cs.did, u, 1); c.pub(); } return; }
    if (cs.ph === 'button') { if (has(cs.did, u)) return; cs.did = put(cs.did, u, 1); if (m.hit && !P.hit) P.hit = u; if (P.hit && cs.endsAt > c.now() + 3500) cs.endsAt = c.now() + 1500 + ri(3000); c.pub(); return; }
    if (cs.ph === 'game' && cs.gg) { if (m.gl) { if (u === P.mole && P.gl > 0 && !P.g.gl && !P.g.hk && !(P.g.fx_ && cs.gid in AGAIN)) { P.gl--; P.g.gl = u; send(c); } return; } if (c.now() < cs.gg.st) return; const x = slow(c); if (GAMES[cs.gid].input && hacked(x, cs.gid, cs.gg, P.g, x.now(), () => GAMES[cs.gid].input(x, u, m, cs.gg, P.g))) { mark(c); send(c); c.pub(); } }
  },
  tick(c) {
    const cs = c.cs, P = c.picks; if (!c.story) this.wire(c); if (cs.done || c.t() < 0) { if (c.t() < 0 && !c.sent0) { c.sent0 = 1; } send(c); return; } const n = c.now();
    /* somebody was taken out of the game by the host */
    cs.al.filter((u) => !c.ch(u)).forEach((u) => { this.leave(c, u, 'left'); c.pub(); if (u === P.mole && !['final', 'reveal', 'end'].includes(cs.ph)) { P.q = null; const L = others(c).sort((a, b) => cs.stay ? (P.pts[a] || 0) - (P.pts[b] || 0) : ((P.hist[a] || {}).ok || 0) - ((P.hist[b] || {}).ok || 0)); P.fin = { mole: u, win: L[L.length - 1] || null, sc: {} }; P.sab.push({ g: 'The end', t: 'left before the night was over' }); cs.gg = null; go(c, 'final'); } });
    if (!cs.al.length) { cs.done = true; c.pub(); return; }
    if (cs.ph === 'game') { const G = GAMES[cs.gid]; if (n < cs.gg.st) { send(c); return; } let r = null; try { const x = slow(c); r = hacked(x, cs.gid, cs.gg, P.g, x.now(), () => G.tick(x, cs.gg, P.g)); } catch (e) { console.error('mole', e); } if (r === 'end') this.over(c); if (r) { mark(c); send(c); c.pub(); } return; }
    if (cs.ph === 'cer') { if (this.cerTick(c)) { send(c); c.pub(); } return; }
    if (cs.ph === 'quiz' && cs.al.every((u) => has(cs.did, u) || (c.off && c.off(u))) && (!cs.endsAt || cs.endsAt > n + 1500)) { cs.endsAt = n + 1500; c.pub(); }
    if (cs.ph === 'pick' && n > cs.at + 5000 && cs.al.every((u) => has(cs.did, u)) && cs.endsAt > n + 2000) { cs.endsAt = n + 2000; c.pub(); }
    if (cs.ph === 'how' && n > cs.at + 3000 && cs.al.every((u) => has(cs.did, u) || (c.off && c.off(u))) && cs.endsAt > n + 1500) { cs.endsAt = n + 1500; c.pub(); }
    if (cs.ph === 'button' && cs.al.every((u) => has(cs.did, u)) && cs.endsAt > n + 1500) { cs.endsAt = n + 1500; c.pub(); }
    if (cs.endsAt && n >= cs.endsAt) this.next(c); else send(c);
  },
  /* whoever banks more goes first: the best detective with the team's money, or the Mole with what the team lost */
  rank(c) {
    const cs = c.cs, P = c.picks, e = cs.end, fin = !!(cs.done || (e && e.st === 99)), M = e ? e.mole : null, win = e && e.st ? e.win : null, bu = fin && e && e.bu && e.bu.on ? e.bu : null, sh = (u) => (bu && bu.w.includes(u) ? bu.sh : 0), key = (u) => (bu && u === M ? 1 : fin && u === M ? (cs.lost > cs.pot ? 3e4 : 1.9e4) : fin && u === win ? 2e4 : has(cs.out, u) ? cs.out[u].n * 10 : 1e4 + (fin && cs.stay ? (P.pts[u] || 0) * 10 : 0) + (cs.us.length - cs.us.indexOf(u)) / 100);
    return cs.us.slice().sort((a, b) => key(b) - key(a)).map((u) => ({ u, key: key(u), lab: fin && u === M ? 'The Mole: ' + (bu ? 'busted, 0' : coins(cs.lost)) : fin && u === win ? 'Winner: ' + coins(cs.pot + sh(u)) : sh(u) ? 'Busted the Mole: ' + coins(sh(u)) : has(cs.out, u) ? (cs.out[u].how === 'left' ? 'Left' : 'Out, round ' + cs.out[u].r) : fin && cs.stay ? (P.pts[u] || 0) + ' points' : 'In', p: has(cs.out, u) ? 0 : 1, done: !!cs.done, fail: has(cs.out, u) })); void P;
  }
};

/* ------------------------------------------------------------------ practice players */
export const bot = (b, c, sendTo, dt, now, live) => {
  const cs = c.cs, P = c.picks, u = b.u; if (!cs || cs.done || !P) return; let n = now(); const k = cs.n + cs.ph, M = P.mole === u, in_ = cs.al.includes(u), s = b.ml && b.ml.sd === c.seed ? b.ml : (b.ml = { sd: c.seed, sk: 0.45 + rnd() * 0.4, evil: 0.45 + rnd() * 0.4 }), put_ = (m) => sendTo(pack(Object.assign({ n: cs.n }, m))); if (s.k !== k) { s.k = k; s.t = n + 900 + rnd() * 4500; s.d = {}; s.i = 0; }
  if (!s.sus || !cs.al.includes(s.sus) || s.sus === u || (cs.ph === 'talk' && !s.d.re)) { s.d.re = 1; const w = {}; cs.log.forEach((l) => l.clue && l.clue.us.forEach((q) => { w[q] = (w[q] || 0) + 1; })); const L = cs.al.filter((q) => q !== u); s.sus = L.sort((a, d) => (w[d] || 0) - (w[a] || 0) + (rnd() - 0.5) * 1.6)[0]; }
  if (cs.ph === 'roles') { if (n > s.t && !s.d.x) { s.d.x = 1; put_({ saw: 1 }); } return; }
  if (cs.ph === 'talk') { if (n > s.t && !s.d.x) { s.d.x = 1; put_({ sus: s.sus }); } return; }
  if (cs.ph === 'how') { if (in_ && n > s.t && !s.d.x) { s.d.x = 1; put_({ rdy: 1 }); } return; }
  if (cs.ph === 'pick') { if (in_ && n > s.t && !s.d.x) { s.d.x = 1; const L = cs.al.filter((q) => q !== u); put_({ v: L[ri(L.length)] }); } return; }
  if (cs.ph === 'button') { if (in_ && n > s.t && !s.d.x) { s.d.x = 1; put_(rnd() < (M ? 0.25 : 0.14) ? { hit: 1 } : { no: 1 }); } return; }
  if (cs.ph === 'quiz') { if (n < s.t || s.i >= P.q.length) return; s.t = n + 1300 + rnd() * 3600; const f = P.q[s.i], a = M ? (cs.stay ? (rnd() < 0.45 ? f.a[u] : null) : f.a[others(c)[0]]) : f.a[s.sus]; let v = a == null || (!(M && cs.stay) && rnd() > s.sk + 0.15) ? ri(f.o.length) : a; if (f.who && f.o[v] === u && !M) v = (v + 1) % f.o.length; put_({ q: s.i++, v }); return; }
  if (cs.ph !== 'game' || !cs.gg || !in_) return; n = gameNow(cs, n); const g = cs.gg, h = P.g, bad = M && rnd() < s.evil; if (n < g.st) return; if (M && P.gl > 0 && !s.d.gl && n > g.st + 9000) { s.d.gl = 1; if (rnd() < 0.5) put_({ gl: 1 }); }
  if (cs.gid === 'vault') { if (GAMES.vault.part(g, n)[0] !== 2 || s.d['w' + g.w] || has(g.did, u)) return; if (!s.d['t' + g.w]) s.d['t' + g.w] = n + 2500 + rnd() * 7000; if (n < s.d['t' + g.w]) return; s.d['w' + g.w] = 1; let v = GAMES.vault.want(h.code[u][g.w], g.w); if (bad || rnd() > s.sk) v = v.slice(0, -1) + ((+v.slice(-1) + 1 + ri(8)) % 10); put_({ w: g.w, v }); }
  else if (cs.gid === 'buckets') { const q = GAMES.buckets.held(g, g.n).find((z) => z[2] === u); if (!q || s.d['s' + g.n]) return; if (n < g.st + g.n * GAMES.buckets.S + 900) return; s.d['s' + g.n] = 1; put_({ s: g.n, e: bad ? (rnd() < 0.7 ? 0.2 + rnd() * 0.15 : 0.6) : rnd() < s.sk ? rnd() * 0.28 : 0.25 + rnd() * 0.65 }); }
  else if (cs.gid === 'jar') { if (s.d['w' + g.w] || g.res.length > g.w) return; if (!s.d['t' + g.w]) s.d['t' + g.w] = n + 5000 + rnd() * 8000; if (n < s.d['t' + g.w]) return; s.d['w' + g.w] = 1; put_({ w: g.w, v: Math.max(5, Math.round(h.n[g.w] * (bad ? (rnd() < 0.5 ? 0.4 : 1.9) : 0.55 + rnd() * 0.85))) }); }
  else if (cs.gid === 'bridge') {
    const B = GAMES.bridge, k = g.i, me = g.od[k] === u, x = c.picks.x[u] || {}; if (g.took.length > k || s.d['i' + k] || n < g.at + B.LOOK) return; if (!s.d['t' + k]) s.d['t' + k] = n + 900 + rnd() * 3500 + (me ? 4200 : 0); if (n < s.d['t' + k]) return; s.d['i' + k] = 1; const t = h.path[k], V = [0, 0, 0, 0]; Object.values(g.pt || {}).forEach((q) => V[q]++); const top = V.map((v, i) => [v + rnd() * 0.5, i]).sort((a, z) => z[0] - a[0])[0][1];
    if (me) put_({ i: k, k: M ? (rnd() < 0.25 ? (t + 1) % 4 : t) : top }); else if (M) put_({ i: k, k: bad || rnd() < 0.35 ? (t + 1 + ri(3)) % 4 : t }); else if (x.see >= 0) put_({ i: k, k: rnd() < s.sk ? x.see : ri(4) }); else if (rnd() < 0.3) put_({ i: k, k: ri(4) });
  }
  else if (cs.gid === 'piano') { if (n < (s.pt || 0)) return; s.pt = n + 500 + rnd() * 500; const e = g.z - g.L; s.p = clamp((s.p == null ? 25 : s.p) + (M && s.evil > 0.6 ? -e * 0.5 : e * (0.25 + rnd() * 0.6)), 0, 100); live({ p: Math.round(s.p), gn: cs.n }); }
  else if (BIG.includes(cs.gid)) bigBot(b, c, s, put_, n, bad, M, live);
  else if (MORE12.includes(cs.gid)) moreBot12(b, c, s, put_, n, bad, M, live);
  else if (TV10.includes(cs.gid)) tvBot(b, c, s, put_, n, bad, M);
  else if (!['vault', 'buckets', 'jar', 'bridge', 'piano', 'dig'].includes(cs.gid)) moreBot(b, c, s, put_, n, bad, M, live);
  else if (cs.gid === 'dig') { const id = g.ph + g.w; if (g.ph === 'show' || s.d[id]) return; if (!s.d['t' + id]) s.d['t' + id] = n + 2500 + rnd() * 8000; if (n < s.d['t' + id]) return; s.d[id] = 1; const D = GAMES.dig, x = P.x[u]; if (g.ph === 'tell') return put_({ w: g.w, h: bad ? x.pick.find((q) => !D.fits(q, h.t)) || x.hint : x.hint }); let best = -1, bs = -1; for (let i = 0; i < 16; i++) { const z = sum(cs.al.map((w) => (g.said[w] && D.fits(g.said[w], i) ? 1 : 0))) + rnd() * 1.1; if (z > bs) { bs = z; best = i; } } put_({ w: g.w, v: bad ? (h.t + 1 + ri(15)) % 16 : best }); }
};
