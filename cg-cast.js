// Every avatar a player can pick, with its picture.
import { SPR as A, ALIAS } from './cg-avatars.js';
import { SPR2 } from './cg-avatars2.js';
export const CH = {}; const ALL = { ...A, ...SPR2 };
Object.keys(ALL).forEach((k) => { const s = ALL[k], c = CH[k] = { k, name: s.name, w: s.w, h: s.h, n: s.n || 7, bounce: !!s.bounce, glide: !!s.glide, img: new Image() }; c.img.src = s.sheet; });
Object.keys(ALIAS).forEach((k) => { if (!CH[k] && CH[ALIAS[k]]) Object.defineProperty(CH, k, { value: CH[ALIAS[k]], enumerable: false }); });
