// WHO'S THE MOLE? A few team games need their own layout on a computer. The rest use the stream's drawing, with this player's own things added.
import { SFX, clamp, rrect } from './cg-games.js';
import { spr } from './cg-sets.js';
import { row6 } from './cg-mole-views.js';
const GOLD = '#ffd84d', TEAL = '#4ff0dc', RED = '#ff7a6b', GRN = '#7dffae', SOFT = '#e4dafc';
export const pcFix = (VW, { card, fit, wrap }) => {
  const set = (id, o) => Object.assign(VW[id], o), count = (S) => S.c.al.filter((u) => (S.g.did || {})[u]).length;
  /* where a click lands, for the games that have a board */
  set('sketch', { wbox: (b) => ({ x: b.x + 20, y: b.y + 20, w: b.h - 40, h: b.h - 40 }), auto(S) { if (S.Z.pen && !S.Z.sent && S.g.ph === 'draw' && S.now > S.g.at + 8600) this.up(S); } });
  set('parking', { wbox: (b) => ({ x: b.x + 20, y: b.y + 24, w: b.h - 60, h: b.h - 60 }) });
  set('shhh', { auto(S) { S.live({ tp: S.Z2.n === S.c.n ? S.Z2.tp : 0, gn: S.c.n }); } });
  set('half', {
    wbox: (b) => ({ x: b.x + 70, y: b.y + 150, w: b.w - 140, h: b.h - 340 }), auto(S) { if (S.g.ph === 'cut' && S.Z.v != null && !S.Z.sent && S.now > S.g.at + 12600) { S.Z.sent = 1; S.send({ w: S.g.w, v: S.Z.v }); S.re(); } },
    pc(g, S, b) { const q = S.g, sh = q.ph === 'show', r = q.res[q.res.length - 1]; fit(g, sh ? `${r}% off, on average` : `Sandwich ${q.w + 1} of 4: cut it exactly in half`, b.w / 2, 50, b.w * 0.94, 58, sh ? (r < 5 ? GRN : RED) : GOLD); this.draw(g, S, this.box, 1); fit(g, sh ? 'White is the perfect cut. The others are everybody\u2019s.' : `${count(S)} of ${S.c.al.length} have cut`, b.w / 2, b.h - 40, b.w * 0.8, 38, SOFT); }
  });
  set('picture', {
    wbox: (b) => ({ x: b.x + 20, y: b.y + 20, w: b.h - 40, h: b.h - 40 }),
    pc(g, S, b) { const q = S.g, z = b.h - 40, X = z + 60, w = b.w - X - 10, cx = X + w / 2, im = spr('pz_' + q.pic); this.tl = { cx, y: b.h * 0.36, W: w, m: Math.min(150, w / 2.1) }; this.board(g, S, this.box); fit(g, `Picture ${q.w + 1} of 2`, cx, 60, w, 54, GOLD); if (q.ph === 'show') { fit(g, `${q.ok} of 12`, cx, b.h * 0.42, w, 120, q.ok > 7 ? GRN : RED); fit(g, 'pieces right', cx, b.h * 0.54, w, 46, '#fff'); return; } fit(g, `${q.bd.filter((k) => k >= 0).length} of 12 placed`, cx, 130, w, 36, SOFT); fit(g, 'Your pieces', cx, b.h * 0.3, w, 38, TEAL); this.tray(S).forEach((r) => { if (im) this.piece(g, im, r.k, r.x, r.y, r.w, r.h); g.lineWidth = S.Z.p === r.k ? 9 : 4; g.strokeStyle = S.Z.p === r.k ? GOLD : '#fff'; g.strokeRect(r.x, r.y, r.w, r.h); }); }
  });
  set('whisper', {
    auto(S) { this.late(S); },
    pc(g, S, b) { this.lines(g, S, { x: 10, y: 10, w: b.w - 20, h: b.h * 0.52 }); this.mine(g, S, { x: b.w / 2 - 430, y: b.h * 0.56, w: 860, h: b.h * 0.41 }); }
  });
  void SFX;
};
