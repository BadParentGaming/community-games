// BAD PARENT GAMING community games: the referee. Runs inside the host page.
// lobby -> rules -> playing -> results -> rules ... Points go on a leaderboard and nobody is ever knocked out of the night.
import * as S from './cg-core.js';
import * as G from './cg-games.js';
import { SH } from './cg-all.js';
import { PARTY, miniById } from './cg-party.js';
import { MINIS } from './cg-minis.js';

export function createEngine(ui) {
  const api0 = {}; // the page puts its remembered game settings here
  let eng = null, players = {}, pos = {}, live = {}, sx = null, sxT = null, saveT = null, pubT = null, rankT = 0, lateT = null;
  const now = () => S.now(), alive = () => Object.keys(players).filter((u) => players[u] && players[u].status === 'alive'), name = (u) => players[u]?.name || '?';
  const fresh = () => ({ settings: { rules: 15 }, phase: 'lobby', endsAt: null, challenge: null, next: null, results: null, board: {}, lastPts: null, played: 0, priv: {} });
  const save = () => { if (saveT) return; saveT = setTimeout(() => { saveT = null; S.set('hostonly/eng', eng); }, 400); };
  const hooks = {}; /* the all-time leaderboard: game(ranking) after every finished game, list() for the show */
  const publish = () => { clearTimeout(pubT); pubT = setTimeout(() => { S.set('state', { phase: eng.phase, endsAt: eng.endsAt, challenge: eng.challenge, results: eng.results, board: eng.board, last: eng.lastPts, played: eng.played, at: now(), pz: eng.pz || null, all: hooks.list ? hooks.list() : null }); save(); ui.refresh(); }, 60); };
  const HOME = 60000; let homeAt = 0; // the results stay up for a minute, then it is back to the home screen
  const setPhase = (p, endsAt = null) => { homeAt = p === 'results' && !endsAt && !S.LGM ? now() + HOME : 0; eng.phase = p; eng.endsAt = endsAt; eng.allEndAt = null; publish(); };
  const privSet = (u, k, v) => { (eng.priv[u] = eng.priv[u] || {})[k] = v; S.set('private/' + u + '/' + k, v); save(); };

  /* ---- one game: sx is what the game's own referee sees ---- */
  const KEEP = ['cs', 'picks', 'speed', 'qStart', 'used', 'shield', 'at'];
  function makeSx(c, us) {
    sx = { id: c.id, o: Object.assign({}, c.opts), seed: c.seed, us, adv: {}, startAt: c.startAt, limit: c.limit, now, name, ch: (u) => (players[u] || {}).ch, t: () => (now() - c.startAt) / 1000, cs: null, pv: {}, lv: () => live, off: (u) => !!(pos[u] && pos[u].off) && !u.startsWith('bot_') };
    us.forEach((u) => { const q = (eng.priv[u] || {}).cg; if (q && q.seed === c.seed) sx.pv[u] = S.dec(q.v) || {}; });
    sx.priv = (u, v) => { sx.pv[u] = v; privSet(u, 'cg', { seed: c.seed, v: S.enc(v) }); };
    sx.pub = () => { if (sxT) return; sxT = setTimeout(() => { sxT = null; if (!sx || !sx.cs) return; if (Date.now() - rankT > 400) { rankT = Date.now(); ui.refresh(); } else if (!lateT) lateT = setTimeout(() => { lateT = null; ui.refresh(); }, 450); const rk = SH[sx.id].host.rank(sx); sx.cs.rank = rk.map((r) => ({ u: r.u, lab: r.lab, p: r.p, done: !!r.done, fail: !!r.fail }));
      S.set('cs', S.enc(sx.cs)); const k = { us: sx.us }; KEEP.forEach((q) => { if (sx[q] !== undefined) k[q] = sx[q]; }); eng.sxSave = S.enc(JSON.parse(JSON.stringify(k))); save(); }, SH[sx.id].pubMs || 70); };
  }
  /* the host page was refreshed in the middle of a game: carry on */
  function resume() { const c = eng.challenge; if (eng.phase !== 'challenge' || !c || !SH[c.id] || !eng.sxSave) return; const sv = S.dec(eng.sxSave); makeSx(c, sv.us || []); SH[c.id].host.init(sx); KEEP.forEach((k) => { if (sv[k] !== undefined) sx[k] = k === 'cs' ? (c.id === PARTY ? Object.assign({ us: sx.us, it: {}, trap: {}, pen: {}, sh: {}, vs: [], st: {}, act: [] }, sv.cs) : Object.assign(sx.cs || {}, sv.cs)) : sv[k]; }); sx.pub(); }
  /* why the chosen game can't start, or '' */
  const problem = () => { const n = alive().length, gm = eng.next && G.gameById(eng.next.id); if (!n) return 'Nobody has joined yet.'; if (!gm) return 'Pick a game first.'; if (gm.min && n < gm.min) return gm.name + ' needs at least ' + gm.min + ' players, and you have ' + n + '. You can fill in with test bots.'; if (gm.max && n > gm.max && !gm.cut) return gm.name + ' works with up to ' + gm.max + ' players, and you have ' + n + '.'; return ''; };
  /* a game with a set number of seats and more people than seats: whoever has sat in it least goes first, real people before bots, the rest is luck. Everybody else watches this one */
  const seats = (gm, had) => { const us = alive(); if (!gm.cut || us.length <= gm.max) return us; const n = (eng.sat = eng.sat || {})[gm.id] || {}, r = {}; us.forEach((u) => { r[u] = ((had || []).includes(u) ? 0 : 1e6) + (u.startsWith('bot_') ? 1e5 : 0) + (n[u] || 0) * 10 + Math.random(); }); const in_ = us.slice().sort((a, b) => r[a] - r[b]).slice(0, gm.max); return us.filter((u) => in_.includes(u)); };
  function startRules() {
    const why = problem(); if (why) return ui.say(why); const gm = G.gameById(eng.next.id), o = Object.assign(G.defaults(gm), eng.next.opts || {}); if (!(miniById(gm.id) || {}).words) delete o.adv;
    eng.party = null; eng.challenge = { id: gm.id, opts: o, seed: Math.floor(Math.random() * 1e9), limit: G.limitOf(gm, o), startAt: null }; if (gm.cut && alive().length > gm.max) { eng.challenge.us = seats(gm); ui.say(gm.name + ' seats ' + gm.max + '. Playing: ' + eng.challenge.us.map((u) => players[u].name).join(', ') + '. The others watch, and get first pick of the seats next time.'); } eng.results = null; eng.lastPts = null; sx = null; eng.sxSave = null; S.remove('cs'); S.remove('live');
    setPhase('prechallenge', now() + eng.settings.rules * 1000);
  }
  function startGame() { const gm = G.gameById(eng.challenge.id), us = eng.challenge.duel ? alive().filter((u) => eng.challenge.us.includes(u)) : eng.challenge.party ? alive() : seats(gm, eng.challenge.us); /* one of the two left: no showdown */ if (eng.challenge.duel && us.length < 2) return toBoard(); if (!us.length || (gm.max && us.length > gm.max && !eng.challenge.party)) { ui.say(us.length ? gm.name + ' works with up to ' + gm.max + ' players, and you have ' + us.length + '.' : 'Nobody is here to play.'); return toLobby(); } const c = eng.challenge; c.startAt = now() + 5000; if (gm.cut) { const n = (eng.sat = eng.sat || {})[gm.id] = eng.sat[gm.id] || {}; us.forEach((u) => { n[u] = (n[u] || 0) + 1; }); } makeSx(c, us); if (c.id === 'whos-the-mole') { sx.o.skip = eng.moleSkip || []; sx.o.last = eng.moleUsed || []; } SH[c.id].host.init(sx); if (c.id === 'whos-the-mole') eng.moleUsed = sx.picks.list.slice(); sx.pub(); if (c.id === PARTY) eng.party = { opts: c.opts, q: null }; setPhase('challenge', c.startAt + c.limit * 1000 + 2500); }
  const rank = () => { const c = eng.challenge; return sx && c && sx.id === c.id ? SH[c.id].host.rank(sx) : (eng.results || []).map((u) => ({ u, lab: '' })); };
  function endGame() {
    if (sx && eng.challenge && sx.id === eng.challenge.id && SH[sx.id].host.end) SH[sx.id].host.end(sx);
    const rk = rank().filter((r) => players[r.u]), n = rk.length; eng.results = rk.map((r) => r.u); eng.lastPts = {}; eng.played++;
    /* last place gets 1 point, each place above gets one more, and the winner gets a bonus point */
    rk.forEach((r, i) => { const p = n - i + (i === 0 && n > 1 ? 1 : 0), b = eng.board[r.u] || (eng.board[r.u] = { pts: 0, wins: 0, games: 0 }); b.pts += p; b.games++; if (!i) b.wins++; eng.lastPts[r.u] = p; });
    if (hooks.game) try { hooks.game(rk); } catch (e) { console.warn('all-time', e); }
    setPhase('results');
  }
  /* pause: the clock stops for everybody, and nothing anybody presses counts until it goes on */
  const paused = () => !!(eng && eng.pz && eng.pz.at);
  function pause(on) { if (S.LGM || !eng || on === paused() || (on && eng.phase === 'lobby')) return; const z = eng.pz || { at: 0, off: 0 }, n = S.realNow(); eng.pz = on ? { at: n, off: z.off || 0 } : { at: 0, off: (z.off || 0) + n - z.at }; S.setPause(eng.pz); publish(); }
  function toLobby() { eng.pz = null; S.setPause(null); eng.party = null; eng.challenge = null; eng.results = null; sx = null; eng.sxSave = null; S.remove('cs'); setPhase('lobby'); }
  /* ---- Bad Parent Party: the board, then a mini game, then the Carrots, then the board again ---- */
  const inParty = () => !!(eng.party && eng.challenge && (eng.challenge.party || eng.challenge.id === PARTY));
  /* the settings a mini game starts out with: its own, then whatever the host saved for it, then a secret word if it needs one */
  const miniOpts = (m) => { const gm = G.gameById(m.id), o = Object.assign(G.defaults(gm), m.o || {}, api0.saved ? api0.saved(gm.id) : {}, m.words ? { word: m.words[Math.floor(Math.random() * m.words.length)] } : {}); if (!m.words) delete o.adv; return o; };
  function toMini() { const cs = sx.cs, m = miniById(cs.go), gm = G.gameById(m.id), tm = (cs.pick || {}).tm || null, o = miniOpts(m); eng.party = { opts: eng.challenge.opts, q: S.enc(JSON.parse(JSON.stringify({ cs, picks: sx.picks }))) };
    const du = (cs.pick || {}).du; eng.challenge = { id: m.id, party: 1, ...(du ? { us: du, duel: 1 } : {}), r: cs.r, R: cs.R, tm, opts: o, seed: Math.floor(Math.random() * 1e9), limit: G.limitOf(gm, o), startAt: null }; eng.results = null; eng.lastPts = null; sx = null; eng.sxSave = null; S.remove('cs'); S.remove('live'); setPhase('prechallenge', now() + Math.max(9, Math.min(eng.settings.rules, 14)) * 1000); }
  /* while everybody reads the rules of a party mini game, the host can still change it: hold the countdown, change its settings for this one time, or play something else */
  const canTune = () => eng.phase === 'prechallenge' && !!(eng.challenge && eng.challenge.party && eng.party);
  function hold(on) { if (!canTune() || on === !eng.endsAt) return; eng.endsAt = on ? null : now() + 10000; publish(); }
  function tune(k, v) { if (!canTune()) return; const c = eng.challenge; c.opts = Object.assign({}, c.opts, { [k]: v }); c.limit = G.limitOf(G.gameById(c.id), c.opts); publish(); }
  function repick(id) { if (!canTune()) return; const c = eng.challenge, no = Object.values((eng.party.opts || {}).skip || {}), q = S.dec(eng.party.q), used = (q.picks || {}).used || [], A = MINIS.filter((m) => m.id !== c.id && !no.includes(m.id)), N = A.filter((m) => !used.includes(m.id)), P = N.length ? N : A, m = id ? miniById(id) : P[Math.floor(Math.random() * P.length)]; if (!m || m.id === c.id || (c.duel && (G.gameById(m.id) || {}).min > 2)) return; const gm = G.gameById(m.id), o = miniOpts(m);
    q.picks = q.picks || {}; q.picks.used = used.concat(m.id).slice(-24); if (q.cs.pick) q.cs.pick.id = m.id; q.cs.go = m.id; eng.party.q = S.enc(JSON.parse(JSON.stringify(q))); eng.challenge = Object.assign({}, c, { id: m.id, opts: o, seed: Math.floor(Math.random() * 1e9), limit: G.limitOf(gm, o) }); if (eng.endsAt) eng.endsAt = Math.max(eng.endsAt, now() + 10000); publish(); }
  function endMini() { const rk = rank().filter((r) => players[r.u]), by = {}; rk.forEach((r) => { by[r.u] = r; }); const q = S.dec(eng.party.q); q.picks = q.picks || {}; eng.results = rk.map((r) => r.u); eng.lastPts = SH[PARTY].host.pay(q, eng.results.filter((u) => (q.cs.pos || {})[u] != null), by); { const tw = !eng.challenge.duel && (q.cs.last || {}).tw; if (eng.challenge.tm && tw) eng.challenge.tw = tw; } eng.party.q = S.enc(JSON.parse(JSON.stringify(q))); setPhase('results', now() + 9000); }
  function toBoard() { const us = alive(); if (!us.length) return toLobby(); const q = S.dec(eng.party.q); eng.challenge = { id: PARTY, opts: eng.party.opts, seed: Math.floor(Math.random() * 1e9), limit: 14400, startAt: now() + 1500 }; eng.results = null; eng.lastPts = null; S.remove('cs'); S.remove('live'); makeSx(eng.challenge, us); sx.load = q; SH[PARTY].host.init(sx); sx.pub(); setPhase('challenge', eng.challenge.startAt + 14400 * 1000); }
  /* Who's the Mole? runs a whole night inside one game: the big button moves it along */
  const mole = () => (eng.phase === 'challenge' && sx && sx.id === 'whos-the-mole' && !sx.cs.done && now() > sx.startAt ? sx : null);
  const next = () => (mole() && eng.endsAt > now() ? SH[sx.id].host.next(sx) : eng.phase === 'results' && inParty() && eng.challenge.party ? toBoard() : eng.phase === 'challenge' && inParty() && eng.challenge.party ? endMini() : eng.phase === 'prechallenge' ? startGame() : eng.phase === 'challenge' ? endGame() : startRules());
  function onInput(u, key, m) { S.remove('inputs/' + u + '/' + key); if (m && players[u] && m.k === 'cg' && !paused() && sx && eng.phase === 'challenge' && m.seed === sx.seed) SH[sx.id].host.input(sx, u, m); }

  async function boot() {
    const sv = await S.get('hostonly/eng'), f = fresh(); eng = Object.assign(f, sv || {}); eng.settings = Object.assign({ rules: 15 }, eng.settings); ['board', 'priv'].forEach((k) => { eng[k] = eng[k] || {}; }); if (eng.challenge) eng.challenge.opts = eng.challenge.opts || {};
    if (!S.LGM && eng.pz) S.setPause(eng.pz); players = (await S.get('players')) || {};
    if (!S.LGM) {
      /* a game left over from an earlier time is over. A quick refresh of the dock carries on, and a party waits ten minutes for you */
      const old = (await S.get('state')) || {}, away = old.off ? now() - old.off : 0, pt = inParty();
      if (eng.phase !== 'lobby' && (pt ? away > 600000 || (!old.off && now() - (old.at || 0) > 14400000) : away > 60000 || (eng.endsAt && now() > eng.endsAt + 30000) || (eng.phase === 'results' && now() - (old.at || 0) > HOME))) toLobby();
      if (eng.phase === 'results' && !eng.endsAt) homeAt = now() + HOME;
      /* when this page closes, the database itself marks the show as off. While it is open, the mark is taken away again */
      S.onConnected((ok) => { if (ok) { S.onDisconnectSet('state/off', S.TS()); if (eng) publish(); } }); S.on('state/off', (v) => { if (v) S.remove('state/off'); });
    }
    resume();
    S.on('players', (v) => { players = v || {}; ui.refresh(); }); let posT = 0; S.on('pos', (v) => { pos = v || {}; const n = Date.now(); if (n - posT > 700) { posT = n; ui.refresh(); } });
    S.on('live', (v) => { live = v || {}; const n = Date.now(); if (n - rankT > 500) { rankT = n; ui.refresh(); } });
    S.on('inputs', (v) => Object.keys(v || {}).forEach((u) => Object.keys(v[u] || {}).forEach((k) => onInput(u, k, v[u][k]))));
    S.every(40, () => { if (!sx || paused() || eng.phase !== 'challenge') return; const sh = SH[sx.id], n = now(); if (n - (sx.lastTk || 0) < (sh.tickMs || 150) - 8) return; sx.lastTk = n; sh.host.tick(sx); if (sx.id === PARTY && sx.cs.go) return toMini(); if (sx.cs.done === true && !eng.allEndAt) eng.allEndAt = now() + 2500; });
    S.every(250, () => { if (paused()) return; const n = now(); if (homeAt && n >= homeAt && eng.phase === 'results') return toLobby(); if (eng.phase === 'challenge' && eng.allEndAt && n >= eng.allEndAt) return next(); if (eng.endsAt && n >= eng.endsAt) next(); });
    publish();
  }
  /* Least Games: play this one game now, with everybody who is still in */
  function direct(q) { const gm = G.gameById(q.id), us = alive(); if (!gm || !us.length) return; const o = Object.assign(G.defaults(gm), q.opts || {}); eng.party = null; eng.board = {}; eng.results = null; eng.lastPts = null; eng.sxSave = null; eng.priv = {}; sx = null; S.remove('cs'); S.remove('live'); eng.challenge = { id: q.id, opts: o, seed: q.seed, limit: G.limitOf(gm, o), startAt: q.startAt, lgk: q.key }; makeSx(eng.challenge, us); SH[q.id].host.init(sx); setTimeout(() => sx && sx.pub(), 120); setPhase('challenge', q.startAt + eng.challenge.limit * 1000 + 2500); }
  return {
    set saved(f) { api0.saved = f; }, get saved() { return api0.saved; },
    boot, direct, hooks, republish: () => publish(), pause, get paused() { return paused(); }, /* change how long players get on the board while a party is going on */ tuneParty(k, v) { if (!inParty()) return; [eng.party && eng.party.opts, eng.challenge && eng.challenge.id === PARTY && eng.challenge.opts, sx && sx.id === PARTY && sx.o].forEach((o) => { if (o) o[k] = v; }); save(); }, next, toLobby, inParty, canTune, hold, tune, repick, mole, alive, name, rank, problem, input: (u, m) => onInput(u, 'bot', m),
    get eng() { return eng; }, get players() { return players; }, get pos() { return pos; }, get live() { return live; }, get sx() { return sx; }, moleGames(L) { eng.moleSkip = L.slice(); save(); },
    /* which mini games the party leaves out. Works in the middle of a party too */
    skipGames(L) { [eng.next && eng.next.id === PARTY && eng.next.opts, eng.party && eng.party.opts, eng.challenge && eng.challenge.id === PARTY && eng.challenge.opts, sx && sx.id === PARTY && sx.o].forEach((o) => { if (o) o.skip = L.slice(); }); if (inParty() && !eng.challenge.party) publish(); save(); },
    setRules(n) { eng.settings.rules = n; save(); }, pick(g) { eng.next = g; save(); ui.refresh(); }, addTime(s) { const m = mole(); if (m) { if (m.cs.endsAt) { m.cs.endsAt += s * 1000; m.pub(); } return; } if (eng.endsAt) { eng.endsAt += s * 1000; publish(); } },
    kick(u) { ['players', 'pos', 'live', 'private', 'joinkeys'].forEach((p) => S.remove(p + '/' + u)); }, resetBoard() { eng.board = {}; eng.lastPts = null; eng.played = 0; publish(); },
    async reset() { const s = eng.settings, n = eng.next, mu = eng.moleUsed; S.setPause(null); eng = fresh(); eng.settings = s; eng.next = n; eng.moleUsed = mu; sx = null; await Promise.all(['players', 'pos', 'live', 'inputs', 'private', 'joinkeys', 'cs'].map((p) => S.remove(p))); publish(); }
  };
}

/* test players. They act through the same referee a phone does, so a game with bots uses the real rules. */
export function createBots(E, CH) {
  const B = {}, isBot = (u) => u.startsWith('bot_'); let last = performance.now();
  /* games on your own screen: the bot plays the real game, and sends the same tape a phone does so the stream can show it */
  function auto(b, c, sx) {
    const u = b.u, sh = SH[c.id];
    if (!b.ap || b.ap.seed !== c.seed) { const a = b.ap = { seed: c.seed, id: Math.random().toString(36).slice(2, 8), n: 0, at: 0 }, put = (s) => S.set('live/' + u, Object.assign({}, s, { seed: c.seed })), av = (w) => { const q = CH[(E.players[w] || {}).ch]; return q ? { k: q.k, img: q.img, w: q.w, h: q.h, glide: q.glide, bounce: q.bounce } : null; };
      a.g = G.autoplay(Object.assign({ gameId: c.id, opts: c.opts, seed: c.seed, avatar: av(u) }, sh.solo ? { onReport: put, onEnd: (s) => put(Object.assign({}, s, { ended: 1 })) } : { mount: sh.mount, extra: { me: u, cs: () => Object.assign({ adv: {} }, sx.cs), lv: () => E.live, name: (w) => E.name(w), av, now: S.now, priv: () => ({}), pub: () => { }, send: (m) => E.input(u, Object.assign({ seed: c.seed }, m, { k: 'cg' })) } })); }
    const a = b.ap; if (a.g.over) return; a.g.step(sx.t() * 1000); const n = performance.now(); if (n - a.at < 380) return; const t = a.g.take(); if (!t) return; a.at = n; const k = 'c' + String(a.n).padStart(4, '0');
    if (!a.n++) S.set('pos/' + u + '/tp', { seed: c.seed, id: a.id, c: { [k]: t } }); else S.set('pos/' + u + '/tp/c/' + k, t);
  }
  S.every(100, () => { const n = performance.now(), dt = Math.min(0.5, (n - last) / 1000); last = n; const c = E.eng && E.eng.challenge, sx = E.sx; if (!c || E.paused || E.eng.phase !== 'challenge' || !sx || !sx.cs || sx.t() < ((SH[c.id].solo || SH[c.id].own) ? -3 : 0)) return;
    sx.us.filter(isBot).forEach((u) => { const b = B[u] = B[u] || { u }; if (SH[c.id].solo || SH[c.id].own) return auto(b, c, sx); if (!b.sh || b.sh.seed !== c.seed) b.sh = { seed: c.seed, next: 0, x: 40 + Math.random() * 280 }; SH[c.id].bot && SH[c.id].bot(b, sx, (m) => E.input(u, Object.assign({ seed: c.seed }, m, { k: 'cg' })), dt, S.now, (x) => S.set('live/' + u, Object.assign({ seed: c.seed }, x))); }); });
  /* bots left over from before get their proper names too */
  if (!S.LGM) Object.keys(E.players).filter(isBot).forEach((u) => { const p = E.players[u], c = CH[p.ch]; if (c && /^Bot /.test(p.name) && c.name !== p.name) S.set('players/' + u + '/name', c.name); });
  return {
    /* a bot is always called what its avatar is called, so a face and a name can never disagree */
    async add(n) { const P = Object.values(E.players), tk = new Set(P.map((p) => p.ch)), nm = new Set(P.map((p) => p.name)), free = Object.keys(CH).filter((k) => !tk.has(k)); let k = 0;
      for (; k < n && free.length; k++) { const ch = free.splice(Math.floor(Math.random() * free.length), 1)[0]; let name = CH[ch].name; if (nm.has(name)) name = (name + ' Bot').slice(0, 20); nm.add(name); await S.set('players/bot_' + Math.random().toString(36).slice(2, 9), { name, ch, status: 'alive', joinedAt: S.TS(), bot: 1 }); } return k; },
    removeAll: () => Promise.all(Object.keys(E.players).filter(isBot).map((u) => E.kick(u)))
  };
}
