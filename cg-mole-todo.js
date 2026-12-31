/* One line for every moment of every game: what do I do right now? The same line works on a player's screen and on the stream.
   Each step says who acts, what they do, and what the others are waiting for. Nothing secret goes in here, because the stream shows it too */
import { GAMES, coins } from './cg-mole-rules.js';
const LAG = { shot: 3000, bridge: 1500, vault: 1200, trophy: 2000, jumper: 2000 };
const cap = (s) => s[0].toUpperCase() + s.slice(1), ALL = null;
/* who: a list of players, or ALL. act: what they do. see: what it says to everybody else. o.live: keep doing it, so there is no "you're done" */
const do_ = (who, act, see, o = {}) => Object.assign({ who, act, see }, o), look = (t) => ({ look: t }), live = (act, who = ALL, see = '') => do_(who, act, see, { live: 1 });
/* only the player doing it knows it is them. The stream just says somebody */
const anon = (o) => Object.assign(o, { anon: 1 });
const not = (c, ...u) => c.al.filter((x) => !u.includes(x));
export const STEP = {
  vault: (g, c, now) => { const [p] = GAMES.vault.part(g, now), bk = GAMES.vault.W[g.w] && GAMES.vault.W[g.w][1]; return p === 0 ? look('Remember your piece of the code') : p === 1 ? look('Keep it in your head') : p === 2 ? do_(ALL, bk ? 'type your piece BACKWARDS, then press OK' : 'type your piece, then press OK') : look('The locks are checking the code'); },
  buckets: (g) => { const u = GAMES.buckets.held(g, g.n).map((q) => q[2]).filter(Boolean); return u.length ? live('press PASS when the marker is in the green', u, 'Get ready. A bucket is coming down the line') : look('Get ready. A bucket is coming down the line'); },
  jar: (g) => (g.res.length > g.w ? look('Here\u2019s what everybody guessed') : do_(ALL, 'guess how many jellybeans are in the jar')),
  bridge: (g, c, now) => { const u = g.od[g.i]; if (g.took.length > g.i) return look('Is the plank safe?'); if (now < g.at + GAMES.bridge.LOOK) return look(!c.me ? 'Players: watch YOUR screen for a green plank' : c.me === u ? 'Some of them are getting a look at your row' : 'Watch for a GREEN plank! You might not get one'); return do_([u], 'decide who to believe, then tap a plank', 'Point at the plank ' + c.nm(u) + ' should step on. Bluff if you want', { help: 1 }); },
  piano: () => live('slide your handle to keep the piano in the green'),
  dig: (g) => (g.ph === 'tell' ? do_(ALL, 'tell the team your hint') : g.ph === 'vote' ? do_(ALL, 'tap the mound you want to dig up') : null),
  sketch: (g, c) => (g.ph === 'draw' ? anon(live('draw ONE line of the secret word', [g.od[g.i]], 'Somebody is adding a line')) : g.ph === 'guess' ? do_([g.guesser], 'pick what the drawing is', `${c.nm(g.guesser)} is guessing. Don\u2019t say it!`) : null),
  whisper: (g, c) => { const u = (g.ln || []).map((l, k) => l[g.ix[k]]).filter(Boolean); return u.length ? live('remember the pattern, then make it again', u, `Wait for the pattern. ${u.map(c.nm).join(' and ')} ${u.length > 1 ? 'have' : 'has'} it now`) : look('Did the pattern make it?'); },
  potluck: (g) => (g.who ? look('Here\u2019s who brought what') : live('pick a dish so every number matches')),
  shhh: (g) => (g.ph === 'look' ? { stop: 'STOP! Don\u2019t touch anything' } : g.ph === 'stir' ? { stop: 'She\u2019s waking up. Stop tapping!' } : live('tap to grab carrots, but keep the noise down')),
  brain: (g) => (g.cnt ? null : do_(ALL, g.ph === 'pick' ? 'pick any answer you like' : 'look who picked what, then stay or switch')),
  count: (g, c) => live(`press when it\u2019s time to say ${(g.k || 0) + 1}`, not(c, g.last && g.last.u ? g.last.u : g.last), 'You just went. Let somebody else go'),
  lineup: (g) => (g.ph === 'look' ? look('Remember everybody you see') : g.ph === 'ask' ? do_(ALL, 'pick who is missing') : null),
  wire: (g) => (g.show ? null : do_(ALL, 'cut your wire when you think it hits zero')),
  trucks: (g) => (g.ph === 'load' ? do_(ALL, 'put your 3 boxes on the trucks') : g.ph === 'vote' ? do_(ALL, 'vote for the driver who looks like the Mole') : null),
  lastout: (g, c) => (g.ph === 'burn' ? live('walk out, or stay and be the last one', g.in, 'You\u2019re out. Watch who stays') : null),
  story: (g, c) => (g.ph === 'pick' ? g.tl.includes(c.me) ? live('get your story straight. The team votes next') : look(`${c.nm(g.tl[0])} and ${c.nm(g.tl[1])} are getting their stories`) : g.ph === 'vote' ? do_(not(c, ...g.tl), 'vote for the story you think is TRUE', 'Make them believe your story') : null),
  mission: (g) => (g.ph === 'tell' ? do_(ALL, 'tell the team which move it is NOT') : g.ph === 'go' ? live('do the move you think is left') : look('Red means they ruled out the right one. A lie, or a bad tip?')),
  auction: (g) => (g.ph === 'bid' ? do_(ALL, 'make a secret bid, or bid nothing') : null),
  agree: (g) => (g.ph === 'talk' ? live('agree on one player to keep safe') : null),
  maze: (g, c) => (g.ph === 'run' ? do_([g.run], 'move through the maze. Follow the arrows, if you trust them', `Point the way for ${c.nm(g.run)}`, { live: 1, help: 1 }) : null),
  three: (g, c) => (g.ph === 'ask' ? do_(ALL, `guess what ${c.nm(g.star)} will say`, '', { mine: g.star, own: 'answer it honestly. The others are guessing what you\u2019ll say' }) : null),
  robbery: (g, c) => (g.ph === 'tell' ? do_(not(c, g.det), 'tell the detective what you saw', 'You\u2019re the detective. They\u2019re telling you what they saw') : g.ph === 'arrest' ? do_([g.det], 'arrest the thief', `${c.nm(g.det)} is making an arrest`) : null),
  parking: (g) => (g.ph === 'go' ? live('move your cars out of the way of the Corolla Cross') : null),
  deal: (g, c) => (g.ph === 'pick' ? do_(g.pr, 'pick TEAM or ME', `${g.pr.map(c.nm).join(' and ')} ${g.pr.length > 1 ? 'are' : 'is'} in the vault, deciding`) : null),
  herd: (g, c) => (g.ph === 'go' ? do_(ALL, 'press GO when you think your elephant is the lightest one left', '', { gone: g.row.map((r) => r.u) }) : null),
  half: (g) => (g.ph === 'cut' ? do_(ALL, 'drag the knife so both sides are the same size, then cut') : null),
  bus: (g) => (g.ph === 'go' ? live('press the button that matches your arrow') : null),
  hot: (g, c) => (g.ph === 'go' ? anon(live('tap somebody to throw it to them. Hurry!', [g.has], 'Somebody has the hot dookie. You could be next')) : null),
  cave: (g) => (g.ph === 'vote' ? do_(ALL, 'vote: DIG for more coins, or LEAVE with what you have') : null),
  chests: (g) => (g.ph === 'pick' ? do_(ALL, 'pick a chest nobody else will pick') : null),
  many: (g) => (g.ph === 'ask' ? do_(ALL, 'answer YES or NO in secret. Be honest') : g.ph === 'guess' ? do_(ALL, 'guess how many of you said yes') : null),
  picture: (g) => (g.ph === 'go' ? live('tap one of your pieces, then tap where it goes') : null),
  lamp: (g, c) => (g.ph === 'send' ? do_(not(c, g.sg), g.fl.length >= 6 ? 'pick the code you just saw' : 'watch the lamp, then pick the matching code', 'send your code, one flash at a time', { flip: g.sg }) : null),
  move: (g) => (g.ph === 'pass' ? do_(ALL, 'tap a face. If you have the money, it goes to them') : g.ph === 'vote' ? do_(ALL, 'vote for who has the money now') : null),
  trophy: (g, c) => (g.ph === 'look' ? do_([g.kp], 'say which box has the money. Truth or lie', `${c.nm(g.kp)} is looking in the boxes`) : g.ph === 'vote' ? do_(not(c, g.kp), 'vote for the box to open', 'Keep a straight face. They\u2019re voting') : null),
  peek: (g) => (g.ph === 'ask' ? do_(ALL, 'read the file, or leave it alone') : null),
  whose: (g) => (g.ph === 'pack' ? do_(ALL, 'pick something to pack') : g.ph === 'ask' ? do_(ALL, 'tap a player who fits both clues') : null),
  lift: (g) => (g.ph === 'ask' ? do_(ALL, `pick how many boxes to load. The limit is ${g.L}`) : null),
  pens: (g) => (g.ph === 'ask' ? do_(ALL, `pick the pen you think is yours. Try ${(g.w || 0) + 1} of 5`) : null),
  jumper: (g) => (g.ph === 'say' ? do_(ALL, 'pick one word about what you saw') : g.ph === 'vote' ? do_(ALL, 'vote for who DIDN\u2019T jump') : null),
  cases: (g) => (g.ph === 'tell' ? do_(ALL, 'tell the team what the X-ray showed you. Truth or lie') : g.ph === 'take' ? do_(ALL, 'take a suitcase') : look('Talk! What did you get? Only you know what was in yours')),
  sink: (g) => (g.ph === 'ask' ? do_(ALL, 'answer the question') : null),
  likely: (g) => (g.ph === 'ask' ? do_(ALL, 'tap who you think most people will pick') : null),
  scale: (g) => (g.ph === 'ask' ? live('put your bag on LEFT or RIGHT until the scale is level') : null),
  hat: (g) => (g.ph === 'ask' ? do_(ALL, 'put in some of your 10 coins, or keep them') : null),
  fake: (g) => (g.ph === 'look' ? look('Look at everything in the painting') : g.ph === 'ask' ? do_(ALL, 'is this one REAL or FAKE?') : null),
  cups: (g) => (g.ph === 'look' ? look('Keep your eyes on the carrot') : g.ph === 'ask' ? do_(ALL, 'tap the cup with the carrot') : null),
  stamp: (g, c) => (g.ph === 'look' ? look('Count how many times each player runs by') : g.ph === 'ask' ? do_(ALL, `how many times did ${c.nm(g.q)} run by?`) : null),
  dial: (g, c) => (g.ph === 'give' ? do_([g.gv], 'pick the clue that fits your number', `${c.nm(g.gv)} is picking a clue`) : g.ph === 'ask' ? do_(not(c, g.gv), 'tap the number you think the clue stands for', 'They\u2019re guessing your number') : null),
  paint: (g) => (g.ph === 'look' ? look('Remember this picture') : g.ph === 'ask' ? live('tap your squares to paint the picture again') : null),
  shot: (g, c) => { if (g.ph !== 'ask') return null; const a = c.al.filter((u) => g.side[u] === 0), b = c.al.filter((u) => g.side[u] === 1), m = c.me; return m == null ? do_(ALL, 'set your power or aim, then lock it in') : do_(ALL, (g.side[m] ? 'set the POWER' : 'set the AIM') + ', then lock it in', '', { a, b }); },
  chain: (g, c) => (g.ph === 'turn' ? do_([g.od[g.i]], 'take the KEY or the SHIELD', `${c.nm(g.od[g.i])} is reaching into the box`) : null),
  lights: (g) => (g.ph === 'go' ? live('tap the DARK lights to turn them back on') : null),
  laser: (g) => (g.ph === 'go' ? live('press GO when the next laser is off') : null),
  rafts: (g) => (g.ph === 'go' ? live('paddle, drift or back up so both boats finish together') : null),
  drive: (g) => (g.ph === 'go' ? live('hold LEFT or RIGHT to dodge everything') : null),
  mines: (g) => (g.ph === 'go' ? live('tap a square that\u2019s safe to step on') : null),
  simon: (g, c) => { if (g.ph === 'look') return look('Remember the pattern'); if (g.ph !== 'play') return null; const n = g.od.length, u = g.od[g.p % n]; return anon(live(`press button ${g.i + 1} of ${g.len}`, [u], 'Somebody is pressing. Remember what comes next')); },
  mail: (g) => (g.ph === 'go' ? live('read the sign, then send each box LEFT or RIGHT') : null),
  tower: (g, c) => (g.ph === 'drop' ? anon(live('press DROP when the crate is over the tower', [g.od[g.i % g.od.length]], 'Somebody is dropping a crate')) : null),
  pipes: (g) => (g.ph === 'ask' ? live('tap your pipes so the water gets across') : null)
};
/* st: act (do it now), wait, done, look (just watch), stop. t: the words. me: null on the stream. mine: this player already has something picked */
export const todo = (c, g, me, now, name, mine) => {
  const f = STEP[c.gid]; if (!f || !g) return null; if (now < g.st) return { st: 'look', t: 'Get ready!' };
  let q; const nm = (u) => (u && u === me ? 'you' : name(u) || 'somebody'); try { q = f(g, { al: c.al, nm, me }, now); } catch (e) { return null; }
  /* what that round was worth. It waits a moment, so it never gives away what is about to happen on screen */
  if (g.pay && now > g.pay.at + (LAG[c.gid] || 1700) && (!q || q.look)) { const m = g.pay; if (m.p != null) return { st: m.p >= 60 ? 'good' : m.p >= 30 ? 'mid' : 'bad', t: `So far, the team keeps ${m.p}% of the money` }; const r = m.w / Math.max(1, m.of), lost = m.of - m.w; return { st: r >= 0.65 ? 'good' : r >= 0.3 ? 'mid' : 'bad', t: r > 0.99 ? `The team earned all ${coins(m.of)}!` : r < 0.01 ? `The team earned nothing. The Mole gets ${coins(m.of)}` : `The team earned ${coins(m.w)}. The Mole gets ${coins(lost)}` }; }
  if (!q) return { st: 'look', t: me == null ? 'Here\u2019s how it went' : 'Watch what happened' }; if (q.look) return { st: 'look', t: q.look }; if (q.stop) return { st: 'stop', t: q.stop };
  const D = g.did || {}, in_ = (u) => D[u] != null, who = q.who || c.al, left = who.filter((u) => !in_(u)).length;
  if (me == null) { if (q.flip) return { st: 'act', who: name(q.flip), t: 'Watch the lamp, then pick the matching code' }; if (q.anon) return { st: 'look', t: cap(q.see) }; return { st: 'act', t: q.who && q.who.length <= 2 ? `${q.who.map(name).join(' and ')}: ${q.act}` : q.live || q.who ? cap(q.act) : 'Everybody: ' + q.act }; }
  if (!c.al.includes(me)) return { st: 'wait', t: 'You\u2019re out of this one. Watch closely' };
  if (q.gone && q.gone.includes(me)) return { st: 'done', t: 'Your elephant is out. Wait for the others' };
  if (q.flip === me) return { st: 'act', t: cap(q.see) }; if (q.mine === me && !in_(me)) return { st: 'act', t: cap(q.own) };
  if (!who.includes(me)) return { st: q.help ? 'act' : 'wait', t: cap(q.see) };
  if (!q.live && in_(me)) return { st: 'done', t: left > 0 ? `You\u2019re in! Waiting for ${left} more` : 'You\u2019re in!' };
  void mine; return { st: 'act', t: cap(q.act) };
};
export const TODO = { act: ['#ffd84d', '#1a0a10', 'DO THIS'], wait: ['#2b3f86', '#ffffff', 'WAIT'], done: ['#1f8a4c', '#ffffff', 'DONE'], look: ['#6a35c9', '#ffffff', 'WATCH'], good: ['#1f8a4c', '#ffffff', 'NICE'], mid: ['#ffa62b', '#1a0a10', 'OKAY'], bad: ['#b3241c', '#ffffff', 'OUCH'], stop: ['#d8231c', '#ffffff', 'STOP'] };
