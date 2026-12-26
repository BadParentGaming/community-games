// The BPG dock and the BPG stream page share one setting: which show is on. It lives at lg/state/show, a spot only the host can write
// and every screen can read, so the database rules did not have to change.
const V = '10.12.2', B = `https://www.gstatic.com/firebasejs/${V}/`;
const demo = /[?&]demo\b/.test(location.search), cfg = (window.CG_CONFIG || {}).firebase;
export const DEMO = demo || !(cfg && cfg.apiKey);
export const LGB = new URL('../least-games/', location.href).href, CGB = new URL('./', location.href).href;
const q = (u) => (DEMO ? u + (u.includes('?') ? '&' : '?') + 'demo' : u);
export const SHOWS = {
  community: { name: 'Community Games', root: 'cg', host: q(CGB + 'host.html?dock'), stream: q(CGB + 'stream.html') },
  party: { name: 'Bad Parent Party', root: 'cg', host: q(CGB + 'host.html?dock'), stream: q(CGB + 'stream.html') },
  screwvivor: { name: 'Screwvivor', root: 'sv', host: q(LGB + 'screwvivor/host.html?dock'), stream: q(LGB + 'screwvivor/stream.html') },
  arcade: { name: 'Screwvivor Arcade', root: 'sva', host: q(LGB + 'screwvivor/arcade.html?dock'), stream: q(LGB + 'screwvivor/stream.html?arcade') },
  least: { name: 'Least Games', root: 'lg', host: q(LGB + 'host.html?dock'), stream: q(LGB + 'overlay.html') }
};
/* role 'host': signed in as the host, once, for all three sets of host pages. role 'show': the stream page, anonymous, read only */
export async function link(role) {
  if (DEMO) {
    const K = 'bpg-demo-show', C = new BroadcastChannel('bpg-demo-show'), subs = []; const read = () => { try { return JSON.parse(localStorage.getItem(K)); } catch (e) { return null; } };
    C.onmessage = () => subs.forEach((f) => f(read()));
    return { signedIn: true, login: async () => { }, onShow: (f) => { subs.push(f); f(read()); }, setShow: async (v) => { localStorage.setItem(K, JSON.stringify(v)); C.postMessage(1); subs.forEach((f) => f(v)); }, on: () => { }, online: (f) => f(true) };
  }
  const [A, U, D] = await Promise.all(['app', 'auth', 'database'].map((m) => import(B + `firebase-${m}.js`)));
  const names = role === 'host' ? ['lg-host', 'cg-host', 'sv-host'] : ['bpg-show'], auths = names.map((n) => U.getAuth(A.initializeApp(cfg, n)));
  const who = await Promise.all(auths.map((a) => new Promise((r) => { const u = U.onAuthStateChanged(a, (x) => { u(); r(x); }); }))), db = D.getDatabase(auths[0].app), ref = (p) => D.ref(db, p);
  if (role !== 'host' && !who[0]) await U.signInAnonymously(auths[0]);
  return {
    signedIn: role !== 'host' || who.every((x) => x && !x.isAnonymous),
    login: async (e, p) => { for (const a of auths) await U.signInWithEmailAndPassword(a, e, p); },
    onShow: (f) => D.onValue(ref('lg/state/show'), (s) => f(s.val()), (e) => console.warn('[BPG]', e.message)),
    setShow: async (v) => { if (!(await D.get(ref('lg/state/phase'))).exists()) await D.update(ref('lg/state'), { phase: 'lobby', joinOpen: true }); await D.set(ref('lg/state/show'), v); },
    on: (p, f) => D.onValue(ref(p), (s) => f(s.val()), () => { }), online: (f) => D.onValue(ref('.info/connected'), (s) => f(!!s.val()))
  };
}
