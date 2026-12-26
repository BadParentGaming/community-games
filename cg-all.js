// BAD PARENT GAMING community games: every game's board and referee, by id.
import { panel } from './cg-paint.js';
import { W } from './cg-games.js';
export const SH = {};
const COL = ['#ff8a2a', '#ff6b5b', '#7fe08a', '#4fb3ff', '#ffd34a', '#c07aff', '#5fe0d0', '#ff9ad0', '#a0d040', '#e8e8e8', '#ff7040', '#60a0ff', '#f0a060', '#80f0b0', '#d080ff', '#ffe080'];
const hashStr = (s) => { let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; };
const colOf = (us, u) => COL[Math.max(0, us.indexOf(u)) % COL.length];
const byScore = (us, pts) => us.slice().sort((a, b) => (pts[b] || 0) - (pts[a] || 0));
const tieKey = (c, cs) => (u) => (cs.pts[u] || 0) + (c.at && c.at[u] ? 0.5 / (1 + (c.at[u] - c.startAt) / 1000) : 0);
const shortName = (n) => (n.length > 11 ? n.slice(0, 10) + '…' : n);
function strip(g, api, pts) {
  const us = api.cs().us || [], order = byScore(us, pts), me = api.me;
  let show = order.slice(0, 3); if (!show.includes(me) && us.includes(me)) show = show.slice(0, 2).concat(me);
  panel(g, 8, 8, W - 16, 34, 10);
  g.font = '700 13px "Fredoka",sans-serif'; g.textBaseline = 'middle'; g.textAlign = 'center';
  show.forEach((u, i) => { g.fillStyle = u === me ? '#ffd77a' : colOf(us, u); g.fillText(`${order.indexOf(u) + 1}. ${u === me ? 'You' : shortName(api.name(u))} ${pts[u] || 0}`, 8 + (W - 16) * (i + 0.5) / show.length, 25); });
}
const U = { colOf, strip, tieKey, hashStr, shortName };
import { install as i19 } from './cg-crowd.js'; i19(SH);
import { install as i2 } from './cg-mini2.js'; i2(SH, U);
import { install as i3 } from './cg-mini3.js'; i3(SH, U);
import { install as i4 } from './cg-mini4.js'; i4(SH, U);
import { install as i5 } from './cg-mini5.js'; i5(SH, U);
import { install as i6 } from './cg-mini6.js'; i6(SH, U);
import { install as i7 } from './cg-mini7.js'; i7(SH, U);
import { install as i8 } from './cg-mini8.js'; i8(SH, U);
import { install as i9 } from './cg-bowling-derby.js'; i9(SH);
import { install as i10 } from './cg-sports.js'; i10(SH);
import { install as i11 } from './cg-guesswho-blokus.js'; i11(SH);
import { install as i12 } from './cg-clue.js'; i12(SH);
import { install as i13 } from './cg-risk.js'; i13(SH);
import { install as i14 } from './cg-sparkles-game.js'; i14(SH);
import { install as i15 } from './cg-party.js'; i15(SH);
import { install as i16 } from './cg-hoops.js'; i16(SH);
import { install as i17 } from './cg-four.js'; i17(SH);
import { install as i18 } from './cg-pixel-laser.js'; i18(SH);
