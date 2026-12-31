// WHO'S THE MOLE? Eight more team games. Same shape as the ones in cg-mole-rules.js:
// g is what everybody can see, h is what only the referee knows, c.picks.x[u] is what one player alone can see.
import { hits, vs, aim, goat } from './cg-mole-hacks.js';
const rnd = Math.random, ri = (n) => Math.floor(rnd() * n), clamp = (v, a, b) => Math.max(a, Math.min(b, v)), sum = (a) => a.reduce((x, y) => x + y, 0), has = (o, u) => !!(o || {})[u], put = (o, k, v) => Object.assign({}, o || {}, { [k]: v });
export const CAST = 'overalls jeans king monster tuxedo mushroom vamp racer goblin beach bodybuilder flannel cheese frank peacock adventurer soldier hotdog carrot cupid puppetgirl chairguy valkyrie viking prcapguy goth'.split(' ');
export const DISH = ['Baby carrots', 'Pizza', 'Hot sauce', 'Cookies'];
/* Same Brain: four answers, and no obvious right one */
const BRAIN = [['Pick a snack for the road', 'Beef jerky', 'Baby carrots', 'Cheese puffs', 'Gummy worms'], ['Pick a number', '3', '7', '11', '42'], ['Where do we hide from a bear?', 'Up a tree', 'In the car', 'Behind Shad', 'We don\u2019t'], ['Pick a color', 'Red', 'Blue', 'Green', 'Purple'], ['Best pizza topping?', 'Pepperoni', 'Pineapple', 'Mushrooms', 'Just cheese'], ['Who drives?', 'Ferb', 'Chickie', 'Duke', 'Sparkles'], ['Pick a superpower', 'Flying', 'Invisible', 'Super strength', 'Never lag'], ['Worst thing to step on?', 'A LEGO', 'Dookie', 'Gum', 'A wet sock'], ['Pick an animal', 'Dog', 'Cat', 'Unicorn', 'Opossum'], ['We have one wish. What is it?', 'Money', 'A nap', 'More Cult Coins', 'Better internet'], ['Pick a dessert', 'Cake', 'Ice cream', 'Donut', 'Cookie'], ['How do we fix the computer?', 'Restart it', 'Hit it', 'Blame Ferb', 'Buy a new one'], ['Pick a direction', 'Up', 'Down', 'Left', 'Right'], ['Best time to go to bed?', '9 o\u2019clock', 'Midnight', '3 in the morning', 'Never'], ['Pick a hat', 'Visor', 'Crown', 'Cowboy hat', 'Viking helmet'], ['Pick a weapon for a food fight', 'Pie', 'Spaghetti', 'Tomato', 'Mashed potatoes'], ['What did the Mole have for lunch?', 'Worms', 'Our money', 'Soup', 'Tacos'], ['Pick a shape', 'Circle', 'Square', 'Triangle', 'Star'], ['Best party game?', 'Bowling', 'Karaoke', 'Charades', 'Hide and seek'], ['Pick a day', 'Monday', 'Friday', 'Saturday', 'Sunday']];
/* six things that look alike when they are drawn badly. Any of the six can be the answer */
const SKETCH = `Pizza|Wagon wheel|Bike tire|Clock|Dartboard|Wheel of Doom
Basketball|Pumpkin|Beach ball|Orange|Globe|Balloon
Donut|Tire|Bagel|Toilet seat|Wreath|Life preserver
Carrot|Ice cream cone|Party hat|Traffic cone|Tornado|Christmas tree
Pencil|Rocket|Crayon|Candle|Lipstick|Lighthouse
Lollipop|Magnifying glass|Tennis racket|Frying pan|Hand mirror|Stop sign
Octopus|Jellyfish|Spider|Crab|Squid|Ant
Ghost|Tooth|Bell|Lampshade|Skirt|Gumdrop
Dog|Horse|Cow|Unicorn|Donkey|Goat
Cat|Fox|Opossum|Mouse|Raccoon|Bunny
Bucket|Coffee mug|Flower pot|Trash can|Drum|Top hat
Toilet|Throne|Recliner|Rocking chair|High chair|Car seat
House|Barn|Church|Birdhouse|Dog house|Outhouse
Tent|Mountain|Volcano|Pyramid|Witch’s hat|Slice of pizza
Crown|Castle|Picket fence|Comb|Shark teeth|Birthday cake
School bus|Train|Fire truck|Camper|Toaster|Loaf of bread
Car|Roller skate|Skateboard|Shopping cart|Wagon|Tank
Boat|Taco|Watermelon slice|Bowl|Hammock|Bathtub
Banana|Moon|Smile|Boomerang|Rainbow|Croissant
Snake|Worm|Garden hose|River|Spaghetti|Shoelace
Butterfly|Bow tie|Wrapped candy|Bat|Fish|Airplane
Hammer|Axe|Golf club|Hockey stick|Cane|Toothbrush
Mushroom|Umbrella|Tree|Broccoli|Cupcake|Parachute
Glasses|Bicycle|Handcuffs|Binoculars|Headphones|Mask
Dookie|Snail|Cinnamon roll|Soft serve|Beehive|Wedding cake
TV|Microwave|Suitcase|Present|Window|Picture frame
Clown|Skull|Baby|Robot|Monkey|Teddy bear
Guitar|Shovel|Broom|Banjo|Canoe paddle|Wooden spoon
Flower|Fan|Windmill|Pinwheel|Sun|Snowflake`.split('\n').map((l) => l.split('|'));

export const more = ({ shuffle, clue, yes, two, named, LIST, alive, other, order }) => {
  const near = (n, k) => n + ' ' + k + (n === 1 ? '' : 's');
  return {
    sketch: {
      name: 'Bad Sketch', kind: 'draw', role: [2, 'the guessers', 'the guesser'], worth: 'Two drawings. Every one that gets guessed right earns half the money.',
      how: ['One player is the guesser. Everybody else sees the secret word, and up to six of them get to draw.', 'You take turns adding one single line to the same drawing. Nobody can see who drew which line. You get 9 seconds each.', 'When the lines are done, the guesser picks from six words that would all look a lot alike. Then you do it again with a new guesser.'],
      mole: 'Draw a line that makes it look like something else. If you are the guesser, guess wrong.', gl: 'Bends the line somebody else draws, so it lands in the wrong place. It happens on both pictures.',
      LINE: 9000, GUESS: 16000, SHOW: 7000,
      init(c, g, h) { const us = order(c), q = shuffle(SKETCH).slice(0, 2); h.gs = us.slice(0, 2); h.set = q.map((s) => { const o = shuffle(s); return { o, w: ri(o.length) }; }); const pool = [us.slice(1), us.filter((u) => u !== us[1])]; h.dr = [shuffle(pool[0]).slice(0, 6), []]; const rest = pool[1].filter((u) => !h.dr[0].includes(u)); h.dr[1] = shuffle(rest.concat(shuffle(pool[1].filter((u) => h.dr[0].includes(u))).slice(0, Math.max(0, 6 - rest.length)))).slice(0, 6); g.w = 0; g.res = []; g.old = []; this.start(c, g, h); },
      start(c, g, h) { g.guesser = h.gs[g.w]; g.od = h.dr[g.w]; g.i = 0; g.lines = []; g.ph = 'draw'; g.o = null; g.pick = null; g.ans = null; g.at = Math.max(g.st, c.now()); alive(c.cs).forEach((u) => { c.picks.x[u] = u === g.guesser ? { guess: 1 } : { word: h.set[g.w].o[h.set[g.w].w] }; }); },
      input(c, u, m, g, h) { if (m.w !== g.w) return; if (g.ph === 'draw' && u === g.od[g.i] && m.i === g.i && Array.isArray(m.p)) { let p = m.p.slice(0, 120).map((v) => clamp(Math.round(Number(v)) || 0, 0, 1000)); if (p.length < 4) return; if (h.gl && u !== h.gl && aim(c, u)) { /* bends the line they just drew */ const X = p.filter((_, i) => i % 2 === 0), Y = p.filter((_, i) => i % 2), mx = sum(X) / X.length, my = sum(Y) / Y.length, dx = ri(300) - 150, dy = ri(300) - 150; p = X.flatMap((x, i) => [clamp(Math.round(mx - (Y[i] - my) + dx), 20, 980), clamp(Math.round(my + (x - mx) + dy), 20, 980)]); h.gl = null; c.story(`bent the line ${c.name(u)} drew`); } g.lines = g.lines.concat({ u, p: p.length % 2 ? p.slice(0, -1) : p }); this.adv(c, g, h); return true; } if (g.ph === 'guess' && u === g.guesser && m.k >= 0 && m.k < 6) { this.done(c, g, h, Math.floor(m.k)); return true; } },
      adv(c, g, h) { if (g.i >= g.od.length - 1) { g.ph = 'guess'; g.o = h.set[g.w].o.slice(); g.i = -1; } else g.i++; g.at = c.now(); },
      done(c, g, h, k) { const s = h.set[g.w]; g.pick = k; g.ans = s.w; g.res = g.res.concat(k === s.w ? 1 : 0); if (g.guesser === c.picks.mole && k !== s.w) c.story(`was the guesser and picked ${k < 0 ? 'nothing' : s.o[k]} instead of ${s.o[s.w]}`); else if (g.od.includes(c.picks.mole) && k !== s.w) c.story(`helped ruin the drawing of the ${s.o[s.w]}`); g.ph = 'show'; g.at = c.now(); },
      tick(c, g, h) { const n = c.now(); if (g.ph === 'draw') { if (n < g.at + this.LINE + 900) return; this.adv(c, g, h); return true; } if (g.ph === 'guess') { if (n < g.at + this.GUESS + 500) return; this.done(c, g, h, -1); return true; } if (n < g.at + this.SHOW) return; if (g.w >= 1) return 'end'; g.w++; this.start(c, g, h); return true; },
      end(c, g, h) { const al = alive(c.cs), k = sum(g.res), bd = {}; g.res.forEach((r, i) => { if (!r) h.dr[i].forEach((u) => { bd[u] = (bd[u] || 0) + 1; }); }); const cl = clue(c, bd, 'At least one of these drew on the one nobody could guess'); return { frac: k / 2, line: `${k} of 2 drawings were guessed right. The guessers were ${LIST(h.gs.map(c.name))}.`, clue: cl, facts: [yes('Was the Mole one of the guessers in Bad Sketch?', al, (u) => h.gs.includes(u)), named(c, cl, 'Bad Sketch')] }; }
    },
    whisper: {
      name: 'Whisper Down the Line', kind: 'memory', worth: 'The closer the pattern is at the end of the line, the more money you earn.',
      how: ['The first player in line sees a pattern of six shapes. Look as long as you want, hide it, then make the same pattern.', 'The next player sees what they made, and so on down the line. Big teams are split into two lines.', 'Your whole line shares one clock. Any time you don\u2019t use goes to the players after you.'],
      mole: 'Change one or two shapes before you pass it on. Everybody after you copies your mistake. You can also burn the line\u2019s time.', gl: 'Swaps a shape in what somebody passes on, again and again down the line.',
      /* each line has 22 seconds a player, all in one clock. Everybody still to come always keeps at least 10, and nobody can use more than 45 */
      PER: 17000, KEEP: 9000, MOST: 45000, HIDE: 9000,
      lim(g, k) { return clamp(g.bank[k] - this.KEEP * (g.ln[k].length - 1 - g.ix[k]), this.KEEP, this.MOST); },
      init(c, g, h) { const us = shuffle(alive(c.cs)), k = us.length > 6 ? 2 : 1; g.ln = k === 2 ? [us.slice(0, Math.ceil(us.length / 2)), us.slice(Math.ceil(us.length / 2))] : [us]; h.first = g.ln.map(() => Array.from({ length: 6 }, () => ri(5))); h.cur = h.first.map((p) => p.slice()); h.bad = {}; h.in = {}; g.i = 0; g.ix = g.ln.map(() => 0); g.bank = g.ln.map((l) => l.length * this.PER); g.at = g.ln.map(() => g.st); g.lim = g.ln.map((_, q) => this.lim(g, q)); g.did = {}; us.forEach((u) => { c.picks.x[u] = {}; }); this.tell(c, g, h); },
      tell(c, g, h) { g.ln.forEach((l, k) => l.forEach((u, i) => { c.picks.x[u] = i === g.ix[k] ? { see: h.cur[k].slice() } : {}; })); },
      input(c, u, m, g, h) { const k = g.ln.findIndex((l) => l.includes(u)); if (k < 0 || g.ln[k][g.ix[k]] !== u || m.i !== g.ix[k] || !Array.isArray(m.p) || has(g.did, u)) return; const p = m.p.slice(0, 6).map((v) => clamp(Math.floor(Number(v)) || 0, 0, 4)); while (p.length < 6) p.push(ri(5)); h.in[u] = p; g.did = put(g.did, u, 1); return true; },
      tick(c, g, h) {
        const n = c.now(); let ch = 0; g.ln.forEach((l, k) => {
          const u = l[g.ix[k]]; if (!u) return; const here = c.cs.al.includes(u); if (here && !has(g.did, u) && n < g.at[k] + g.lim[k] + 700) return; ch = 1;
          if (here) { const was = h.cur[k]; let p = h.in[u]; if (!p) { p = was.slice(); [0, 1].forEach(() => { p[ri(6)] = ri(5); }); } p = p.slice(); if (h.gl && u !== h.gl && aim(c, u)) { const j = ri(6); p[j] = (p[j] + 1 + ri(4)) % 5; h.gl = null; c.story(`used a hack to change what ${c.name(u)} passed on`); } const d = p.filter((v, j) => v !== was[j]).length; if (d) h.bad[u] = d; h.cur[k] = p; }
          g.bank = g.bank.map((b, q) => (q === k ? Math.max(0, b - Math.min(n - g.at[k], g.lim[k])) : b)); g.ix = g.ix.map((x, q) => (q === k ? x + 1 : x)); g.at = g.at.map((x, q) => (q === k ? n : x)); g.lim = g.lim.map((x, q) => (q === k ? this.lim(g, k) : x));
        }); if (!ch) return; if (g.ln.every((l, k) => g.ix[k] >= l.length)) return 'end'; this.tell(c, g, h); return true; },
      end(c, g, h) { const al = alive(c.cs), ok = h.cur.map((p, k) => p.filter((v, j) => v === h.first[k][j]).length), L = g.ln, z = h.bad[c.picks.mole], cl = clue(c, Object.fromEntries(Object.entries(h.bad).map(([u, d]) => [u, d * d])), 'At least one of these changed the pattern'), m = Object.keys(h.bad).length; if (z) c.story(`changed ${near(z, 'shape')} before passing the pattern on`); const half = (u) => { const l = L.find((q) => q.includes(u)) || L[0]; return l.indexOf(u) < Math.ceil(l.length / 2) ? 0 : 1; }; return { frac: sum(ok) / (6 * L.length), line: (L.length > 1 ? `Line 1 ended with ${ok[0]} of 6 shapes right, and line 2 with ${ok[1]}.` : `The pattern ended with ${ok[0]} of 6 shapes right.`) + ` It got changed by ${near(m, 'player')}.`, pat: h.first.map((p, k) => [p, h.cur[k]]), clue: cl, facts: [L.length > 1 ? two('Which line was the Mole in for Whisper Down the Line?', ['Line 1', 'Line 2'], al, (u) => (L[0].includes(u) ? 0 : 1)) : null, two('Where was the Mole in the line for Whisper Down the Line?', ['Front half', 'Back half'], al, half), named(c, cl, 'Whisper Down the Line')] }; }
    },
    potluck: {
      name: 'Potluck', kind: 'mind', worth: 'Every dish the table needs earns money. Extra dishes earn nothing.',
      how: ['The table needs an exact number of each dish. The numbers are on the screen.', 'Everybody secretly picks one dish to bring. You see how many are coming, but not who is bringing what, and you can switch.', 'The doors close without warning. Then everybody sees who brought what. There are three dinners.'],
      mole: 'Watch the numbers and switch at the last moment, so two dishes are off.', gl: 'Switches other people\u2019s dishes as the doors close, at every dinner from now on.',
      T: [8000, 7000],
      deal(c, g, h) { const n = alive(c.cs).length, need = [1, 1, 1, 0]; for (let i = 3; i < n; i++) need[ri(4)]++; g.need = shuffle(need); h.in = {}; h.t = {}; h.lock = this.T[0] + ri(6000); g.cnt = [0, 0, 0, 0]; g.who = null; g.did = {}; g.at = Math.max(g.st, c.now()); },
      init(c, g, h) { g.w = 0; g.res = []; h.bad = {}; h.old = []; alive(c.cs).forEach((u) => { c.picks.x[u] = {}; }); this.deal(c, g, h); },
      input(c, u, m, g, h) { const k = Number(m.k); if (m.w !== g.w || g.who || !(k >= 0 && k < 4) || h.in[u] === k) return; h.in[u] = k; h.t[u] = c.now(); g.cnt = [0, 1, 2, 3].map((d) => Object.values(h.in).filter((v) => v === d).length); g.did = put(g.did, u, 1); return true; },
      tick(c, g, h) { const n = c.now(), al = alive(c.cs); if (!g.who) { if (n < g.at + h.lock) return; if (h.gl) { vs(c, al.filter((u) => u !== h.gl && h.in[u] != null)).slice(0, 1).forEach((u) => { h.in[u] = (h.in[u] + 1 + ri(3)) % 4; c.story(`switched the dish ${c.name(u)} was bringing`); }); h.gl = null; } const k = [0, 1, 2, 3].map((d) => al.filter((u) => h.in[u] === d).length), ok = sum(k.map((v, d) => Math.min(v, g.need[d]))); al.forEach((u) => { const d = h.in[u]; if (d == null) h.bad[u] = (h.bad[u] || 0) + 1; else if (k[d] > g.need[d]) h.bad[u] = (h.bad[u] || 0) + (h.t[u] > n - 3000 ? 2 : 0.6); }); const M = h.in[c.picks.mole]; if (M != null && k[M] > g.need[M] && h.t[c.picks.mole] > n - 4000) c.story(`switched to ${DISH[M].toLowerCase()} right before the doors closed`); g.cnt = k; g.who = Object.assign({}, h.in); h.old.push(g.who); g.res = g.res.concat(Math.round(ok / al.length * 100) / 100); g.at = n; return true; } if (n < g.at + this.T[1]) return; if (g.w >= 2) return 'end'; g.w++; this.deal(c, g, h); return true; },
      end(c, g, h) { const al = alive(c.cs), W = ['first', 'second', 'third'], F_ = h.old.map((o, i) => { const d = [0, 1, 2, 3].filter((k) => al.some((u) => o[u] === k)); return al.every((u) => o[u] != null) && { q: `What did the Mole bring to the ${W[i]} dinner in Potluck?`, o: d.map((k) => DISH[k]), a: Object.fromEntries(al.map((u) => [u, d.indexOf(o[u])])) }; }), p = sum(g.res) / 3; return { frac: clamp((p - 0.6) / 0.4, 0, 1), line: `The three dinners had ${LIST(g.res.map((r) => Math.round(r * al.length) + ' of ' + al.length))} dishes right.`, clue: clue(c, h.bad, 'At least one of these messed up a dinner'), facts: F_ }; }
    },
    shhh: {
      name: 'Shhh!', kind: 'timing', worth: 'Every carrot you get out of the barn earns money.',
      how: ['Sparkles is asleep in the barn. Tap to grab baby carrots.', 'Every tap makes noise, and everybody shares one noise meter. If it fills up, she wakes up and eats the pile.', 'When she stirs, stop. Any tap while her eyes are open is very loud. Your pile is safe each time she goes back to sleep.'],
      mole: 'Keep tapping when the noise is high, or right as her eyes open.', gl: 'Knocks over a bucket, and the noise meter jumps by half. It happens again and again.',
      SEC: 50,
      init(c, g, h) { const n = alive(c.cs).length; g.goal = n * 60; g.safe = 0; g.pile = 0; g.noise = 0; g.ph = 'sleep'; g.woke = 0; h.n = n; h.next = g.st + 7000; h.last = {}; h.at = g.st; h.pubAt = 0; h.bad = {}; alive(c.cs).forEach((u) => { c.picks.x[u] = {}; }); },
      tick(c, g, h) {
        const n = c.now(), dt = clamp((n - h.at) / 1000, 0, 0.5), al = alive(c.cs); h.at = n; if (n >= g.st + this.SEC * 1000) { g.safe += g.pile; g.pile = 0; return 'end'; } let ch = false;
        let taps = 0; al.forEach((u) => { const q = c.lv()[u], v = q && q.gn === c.cs.n ? Math.floor(Number(q.tp)) || 0 : 0, d = clamp(v - (h.last[u] || 0), 0, 4); h.last[u] = Math.max(h.last[u] || 0, v); if (!d) return; if (g.ph === 'up') return; const eyes = g.ph === 'look' && n > h.eyes + 550; g.noise += d * (eyes ? 420 : 100) / (h.n * 4.6); if (eyes) h.bad[u] = (h.bad[u] || 0) + d * 2; else { taps += d; if (g.noise > 78) h.bad[u] = (h.bad[u] || 0) + d * 0.6; } });
        if (h.gl) { g.noise += 50; h.gl = null; c.story('knocked over a bucket to make noise' + goat(c)); } if (g.ph !== 'up') g.pile += taps; g.noise = Math.max(0, g.noise - dt * (g.ph === 'up' ? 60 : 27));
        if (g.noise >= 100 && g.ph !== 'up') { g.ph = 'up'; g.woke++; g.lost = g.pile; g.pile = 0; g.noise = 100; h.next = n + 3400; ch = true; } else if (n >= h.next) { ch = true; if (g.ph === 'sleep') { g.ph = 'stir'; h.next = n + 1500; } else if (g.ph === 'stir') { g.ph = 'look'; h.eyes = n; h.next = n + 2100 + ri(1500); } else { if (g.ph === 'look') { g.safe += g.pile; g.pile = 0; } g.ph = 'sleep'; h.next = n + 4500 + ri(4500); } }
        if (ch || n - h.pubAt > 200) { h.pubAt = n; g.pub = Math.round(g.noise); return true; }
      },
      end(c, g, h) { const cl = clue(c, Object.fromEntries(Object.entries(h.bad).map(([u, v]) => [u, v > 2 ? v * v : 0])), 'At least one of these was way too loud'), z = Math.round(h.bad[c.picks.mole] || 0); if (z > 2) c.story('kept making noise at the worst moments'); return { frac: clamp(g.safe / g.goal, 0, 1), line: `You got ${g.safe} carrots out of the barn. ${g.woke ? 'Sparkles woke up ' + near(g.woke, 'time') + '.' : 'Sparkles never woke up.'}`, clue: cl, facts: [named(c, cl, 'Shhh!')] }; }
    },
    /* everybody picks, then gets a secret look at what a few others picked, and can switch. So you have something to go on, two people can honestly see different things, and the Mole has an excuse */
    brain: {
      name: 'Same Brain', kind: 'mind', worth: 'The more of you who end up on the same answer, the more money you earn.',
      how: ['A question comes up. Pick any answer you like.', 'Then your screen secretly shows what a few other players picked. Everybody sees different players.', 'Stay or switch, so you all end up on the same answer. No talking! There are five questions.'],
      mole: 'You see how many picked every answer. Switch to a small one, and say that\u2019s what you saw.', gl: 'Shows some players fake answers, on every question from now on.',
      T: [9000, 11000, 5000], Q: 5,
      init(c, g, h) { h.qs = shuffle(BRAIN).slice(0, this.Q); g.w = 0; g.res = []; h.bad = {}; this.ask(c, g, h); },
      ask(c, g, h) { const q = h.qs[g.w]; g.q = q[0]; g.o = q.slice(1); h.in = {}; g.did = {}; g.cnt = null; g.ph = 'pick'; g.at = Math.max(g.st, c.now()); alive(c.cs).forEach((u) => { c.picks.x[u] = {}; }); },
      /* who sees whom: everybody gets the next few players in a shuffled circle */
      peek(c, g, h) { const al = shuffle(alive(c.cs)), n = al.length, M = c.picks.mole, K = n > 6 ? 3 : 2, k = [0, 1, 2, 3].map((d) => al.filter((u) => h.in[u] === d).length), lie = h.gl ? shuffle(al.filter((u) => u !== M)).slice(0, Math.ceil((n - 1) * 0.5)) : [], top = k.indexOf(Math.max(...k)), low = shuffle([0, 1, 2, 3].filter((d) => d !== top)).sort((a, b) => k[a] - k[b])[0]; h.see = {}; al.forEach((u, i) => { const L = []; for (let z = 1; z < n && L.length < K; z++) { const v = al[(i + z) % n]; if (h.in[v] != null) L.push({ u: v, k: lie.includes(u) && L.length < 2 ? low : h.in[v] }); } h.see[u] = L; c.picks.x[u] = { me: h.in[u] == null ? -1 : h.in[u], see: L }; }); if (al.includes(M)) c.picks.x[M].all = k.join(); if (lie.length) { c.story(`showed ${LIST(lie.map(c.name))} fake answers`); h.gl = null; } g.ph = 'peek'; g.did = {}; g.at = c.now(); },
      input(c, u, m, g, h) { const k = Number(m.k); if (m.w !== g.w || m.p !== g.ph || g.cnt || !(k >= 0 && k < 4)) return; h.in[u] = k; g.did = put(g.did, u, 1); return true; },
      tick(c, g, h) {
        const n = c.now(), al = alive(c.cs), all = al.every((u) => has(g.did, u)); if (g.ph === 'pick') { if (n < g.at + this.T[0] + 400 && !(all && n > g.at + 2500)) return; this.peek(c, g, h); return true; }
        if (g.ph === 'peek') { if (n < g.at + this.T[1] + 400 && !(all && n > g.at + 4000)) return; const k = [0, 1, 2, 3].map((d) => al.filter((u) => h.in[u] === d).length), mx = Math.max(...k), top = k.indexOf(mx); al.forEach((u) => { if (h.in[u] == null || k[h.in[u]] < mx) h.bad[u] = (h.bad[u] || 0) + (h.in[u] == null ? 1 : 1 + (k[h.in[u]] === 1 ? 0.6 : 0)); }); g.cnt = k; g.top = mx ? top : -1; g.res = g.res.concat(Math.round(mx / al.length * 100) / 100); g.ph = 'show'; g.at = n; return true; }
        if (n < g.at + this.T[2]) return; if (g.w >= this.Q - 1) return 'end'; g.w++; this.ask(c, g, h); return true;
      },
      end(c, g, h) { const al = alive(c.cs), mx = Math.max(...Object.values(h.bad), 0), cl = clue(c, Object.fromEntries(al.map((u) => [u, (h.bad[u] || 0) >= Math.max(1, mx * 0.5) ? h.bad[u] ** 2 : 0])), 'At least one of these kept ending up on the wrong answer'), z = Math.round(h.bad[c.picks.mole] || 0); if (z > 1) c.story('kept switching to answers that didn\u2019t match'); const p = sum(g.res) / g.res.length; return { frac: clamp((p - 0.35) / 0.6, 0, 1), line: `On average, ${Math.round(p * 100)}% of you ended up on the same answer.`, clue: cl, facts: [named(c, cl, 'Same Brain')] }; }
    },
    count: {
      name: 'One at a Time', kind: 'timing', worth: 'The higher you count together, the more money you earn.',
      how: ['Count up as a team, one number at a time. Press the button to say the next number.', 'If two of you press at almost the same time, you lose three numbers.', 'You can\u2019t go twice in a row, so you have to feel out whose turn it is.'],
      mole: 'Jump in right after somebody else and call it an accident.', gl: 'Fakes a crash, so the count drops. It happens again and again, and nobody knows who did it.',
      SEC: 55, GAP: 900,
      init(c, g, h) { const n = alive(c.cs).length; g.goal = Math.min(30, 14 + n); g.k = 0; g.best = 0; g.hit = 0; g.last = null; h.t = 0; h.lock = 0; h.bad = {}; alive(c.cs).forEach((u) => { c.picks.x[u] = {}; }); },
      crash(c, g, h) { g.k = Math.max(0, g.k - 3); g.hit++; g.last = null; g.bang = c.now(); h.lock = c.now() + 1600; },
      input(c, u, m, g, h) { const n = c.now(); if (n < h.lock || n > g.st + this.SEC * 1000) return; if (n - h.t < this.GAP && h.who && u !== h.who) { h.bad[u] = (h.bad[u] || 0) + 1.5; h.bad[h.who] = (h.bad[h.who] || 0) + 0.5; if (u === c.picks.mole) h.m = (h.m || 0) + 1; this.crash(c, g, h); return true; } if (u === h.who || n - h.t < this.GAP) return; h.who = u; h.t = n; g.k++; g.best = Math.max(g.best, g.k); g.last = { u, k: g.k }; if (g.k >= g.goal) h.end = n + 1500; return true; },
      tick(c, g, h) { const n = c.now(); if (h.gl && n > h.lock && g.k > 1) { h.gl = null; c.story('faked a crash' + goat(c)); this.crash(c, g, h); return true; } if (n >= g.st + this.SEC * 1000 || (h.end && n > h.end)) return 'end'; },
      end(c, g, h) { const cl = clue(c, Object.fromEntries(Object.entries(h.bad).map(([u, v]) => [u, v >= 1 ? v * v : 0])), 'At least one of these pressed at the same time as somebody else'); if (h.m) c.story(`jumped in on top of somebody ${near(h.m, 'time')}`); return { frac: g.best / g.goal, line: `The highest you got was ${g.best}. You needed ${g.goal}. There ${g.hit === 1 ? 'was 1 crash' : 'were ' + g.hit + ' crashes'}.`, clue: cl, facts: [named(c, cl, 'One at a Time')] }; }
    },
    lineup: {
      name: 'The Lineup', kind: 'memory', worth: 'Every right answer from anybody earns money.',
      how: ['A lineup of familiar faces is on your screen for a few seconds. Remember who is there.', 'The lights go out and somebody sneaks away. Then everybody moves around.', 'Pick who is missing. Everybody answers alone, and you see how many were right. There are five lineups.'],
      mole: 'You know who left. Pick somebody else.', gl: 'Makes other people\u2019s right answers wrong, on every lineup from now on.',
      T: [6000, 11000, 4500], N: [8, 9, 10, 12, 12],
      init(c, g, h) { g.w = 0; g.res = []; h.bad = {}; this.deal(c, g, h); },
      deal(c, g, h) { const q = shuffle(CAST).slice(0, this.N[g.w]), out = q[ri(q.length)]; h.out = out; h.rest = shuffle(q.filter((k) => k !== out)); h.opt = shuffle([out, ...shuffle(CAST.filter((k) => !q.includes(k))).slice(0, 3)]); g.row = q; g.ph = 'look'; g.o = null; g.ok = null; g.gone = null; h.in = {}; g.did = {}; g.at = Math.max(g.st, c.now()); alive(c.cs).forEach((u) => { c.picks.x[u] = u === c.picks.mole ? { ans: out } : {}; }); },
      input(c, u, m, g, h) { if (m.w !== g.w || g.ph !== 'ask' || !h.opt.includes(m.k)) return; h.in[u] = m.k; g.did = put(g.did, u, 1); return true; },
      tick(c, g, h) { const n = c.now(), al = alive(c.cs); if (g.ph === 'look') { if (n < g.at + this.T[0]) return; g.ph = 'ask'; g.row = h.rest; g.o = h.opt; g.at = n; return true; } if (g.ph === 'ask') { const all = al.every((u) => has(g.did, u)); if (n < g.at + this.T[1] + 400 && !all) return; if (h.gl) { vs(c, al.filter((u) => u !== h.gl && h.in[u] === h.out)).slice(0, hits(c)).forEach((u) => { h.in[u] = ''; c.story(`made ${c.name(u)}\u2019s right answer wrong`); }); h.gl = null; } const ok = al.filter((u) => h.in[u] === h.out); al.forEach((u) => { if (!ok.includes(u)) h.bad[u] = (h.bad[u] || 0) + 1; }); g.ok = ok.length; g.gone = h.out; g.res = g.res.concat(Math.round(ok.length / al.length * 100) / 100); g.ph = 'show'; g.at = n; return true; } if (n < g.at + this.T[2]) return; if (g.w >= 4) return 'end'; g.w++; this.deal(c, g, h); return true; },
      end(c, g, h) { const al = alive(c.cs), cl = clue(c, Object.fromEntries(al.map((u) => [u, (h.bad[u] || 0) > 1 ? h.bad[u] ** 2 : 0])), 'At least one of these got a lot of them wrong'), z = h.bad[c.picks.mole] || 0; if (z) c.story(`picked the wrong person ${near(z, 'time')}`); return { frac: sum(g.res) / 5, line: `You got ${LIST(g.res.map((r) => Math.round(r * al.length)))} right answers, out of ${al.length} each time.`, clue: cl, facts: [named(c, cl, 'Lineup')] }; }
    },
    wire: {
      name: 'Cut the Wire', kind: 'timing', worth: 'The closer everybody is to zero, the more money you earn.',
      how: ['A bomb is counting down. After three seconds the clock goes dark.', 'Keep counting in your head, and cut your wire when you think it hits zero.', 'You see how far off everybody was, but not who was who. There are three bombs.'],
      mole: 'Cut a second or two early or late. Anybody could count that badly.', gl: 'Pushes other people\u2019s cuts two seconds off, on every bomb from now on.',
      X: [9, 13, 17],
      init(c, g, h) { g.w = 0; g.res = []; h.off = {}; alive(c.cs).forEach((u) => { c.picks.x[u] = {}; }); this.arm(c, g, h); },
      arm(c, g, h) { g.t0 = Math.max(g.st, c.now()) + 1500; g.x = this.X[g.w]; g.end = g.t0 + g.x * 1000; g.did = {}; h.in = {}; g.show = null; },
      input(c, u, m, g, h) { const e = Number(m.e); if (m.w !== g.w || g.show || has(g.did, u) || !isFinite(e)) return; h.in[u] = clamp(e, -g.x, 3); g.did = put(g.did, u, 1); return true; },
      tick(c, g, h) { const n = c.now(), al = alive(c.cs); if (!g.show) { if (n < g.end + 3300 && !(n > g.end + 300 && al.every((u) => has(g.did, u)))) return; if (h.gl) { vs(c, al.filter((u) => u !== h.gl && h.in[u] != null)).slice(0, 1).forEach((u) => { h.in[u] = clamp(h.in[u] + (h.in[u] < 0 ? -2 : 2), -g.x, 4); c.story(`pushed ${c.name(u)}\u2019s cut two seconds off`); }); h.gl = null; } const v = al.map((u) => { const e = h.in[u] == null ? 3 : h.in[u]; h.off[u] = (h.off[u] || 0) + Math.min(4, Math.abs(e)); if (u === c.picks.mole) h.m = (h.m || []).concat(Math.round(Math.abs(e) * 10) / 10); return Math.round(e * 10) / 10; }), a = sum(v.map((e) => Math.min(4, Math.abs(e)))) / Math.max(1, v.length); g.show = v.sort((p, q) => p - q); g.res = g.res.concat(Math.round(a * 100) / 100); g.at = n; return true; } if (n < g.at + 5500) return; if (g.w >= 2) return 'end'; g.w++; this.arm(c, g, h); return true; },
      end(c, g, h) { const cl = clue(c, Object.fromEntries(Object.entries(h.off).map(([u, v]) => [u, v > 3.3 ? v * v : 0])), 'At least one of these was way off'), p = g.res.map((a) => clamp(1 - (a - 0.25) / 1.4, 0, 1)); if (h.m && sum(h.m) > 2) c.story(`cut the wire ${LIST(h.m)} seconds off`); return { frac: sum(p) / 3, line: `On average you were ${LIST(g.res.map((a) => a.toFixed(1)))} seconds off.`, clue: cl, facts: [named(c, cl, 'Cut the Wire')] }; }
    }
  };
  void other;
};

/* practice players for these eight */
const CX = { Carrot: 1 }; void CX;
export const moreBot = (b, c, s, put_, n, bad, M, live) => {
  const cs = c.cs, g = cs.gg, h = c.picks.g, u = b.u, x = c.picks.x[u] || {}, once = (id, a, z, f) => { if (s.d[id]) return; if (!s.d['t' + id]) s.d['t' + id] = n + a + rnd() * z; if (n < s.d['t' + id]) return; s.d[id] = 1; f(); };
  if (cs.gid === 'sketch') { if (g.ph === 'draw' && g.od[g.i] === u) once('d' + g.w + g.i, 1500, 3500, () => { const a = rnd() * 6, r = 120 + rnd() * 260, p = []; for (let i = 0; i <= 14; i++) p.push(500 + Math.cos(a + i * 0.22) * r, 500 + Math.sin(a + i * 0.22) * r * (0.6 + rnd() * 0.1)); put_({ w: g.w, i: g.i, p }); }); if (g.ph === 'guess' && g.guesser === u) once('g' + g.w, 3000, 6000, () => put_({ w: g.w, k: !bad && rnd() < 0.62 ? h.set[g.w].w : ri(6) })); }
  else if (cs.gid === 'whisper') { const k = g.ln.findIndex((l) => l.includes(u)); if (k >= 0 && g.ln[k][g.ix[k]] === u && x.see && n > g.at[k] + 1500) once('w', 6000, 14000, () => { const p = x.see.slice(); if (bad || rnd() > s.sk + 0.05) p[ri(6)] = ri(5); if (bad) p[ri(6)] = ri(5); put_({ i: g.ix[k], p }); }); }
  else if (cs.gid === 'potluck') { if (g.who) return; const id = 'p' + g.w; if (n < (s.d['n' + id] || (s.d['n' + id] = n + 1000 + rnd() * 3500))) return; s.d['n' + id] = n + 1500 + rnd() * 3000; const me = h.in[u], open = [0, 1, 2, 3].filter((k) => g.cnt[k] < g.need[k]), full = [0, 1, 2, 3].filter((k) => g.cnt[k] >= g.need[k]); if (M && rnd() < 0.5 && full.length) return put_({ w: g.w, k: full[ri(full.length)] }); if (me == null || (g.cnt[me] > g.need[me] && open.length && rnd() < 0.55)) put_({ w: g.w, k: open.length ? open[ri(open.length)] : ri(4) }); }
  else if (cs.gid === 'shhh') { if (n < (s.nt || 0)) return; s.nt = n + 300 + rnd() * 350; const loud = g.noise > 62; if (g.ph === 'sleep' && (!loud || (M && rnd() < 0.7) || rnd() < 0.12) || (g.ph !== 'sleep' && g.ph !== 'up' && rnd() < (M ? 0.35 : 0.05))) { s.tp = (s.tpn === cs.n ? s.tp : 0) + 1; s.tpn = cs.n; live({ tp: s.tp, gn: cs.n }); } }
  else if (cs.gid === 'brain') { if (g.ph === 'pick') once('b' + g.w, 1200, 5000, () => { const fav = (g.q.length * 7 + g.w) % 4; put_({ w: g.w, p: 'pick', k: rnd() < 0.4 ? fav : ri(4) }); }); else if (g.ph === 'peek' && x.see) once('p' + g.w, 3000, 5500, () => { const v = [0, 0, 0, 0].map(() => rnd() * 0.5); if (bad && x.all) { x.all.split(',').forEach((q, i) => { v[i] -= Number(q) || 9; }); } else { x.see.forEach((q) => { v[q.k]++; }); if (x.me >= 0) v[x.me] += rnd() < 0.15 ? 3 : 0.9; } put_({ w: g.w, p: 'peek', k: v.indexOf(Math.max(...v)) }); }); }
  else if (cs.gid === 'count') { if (n < (s.ct || (s.ct = n + 500 + rnd() * 6000))) return; s.ct = n + 2500 + rnd() * cs.al.length * 1500; if (M && n - h.t < 700 && rnd() < 0.6) return put_({ go: 1 }); if (n - h.t > 800 || rnd() < 0.25) put_({ go: 1 }); }
  else if (cs.gid === 'lineup') { if (g.ph === 'ask') once('l' + g.w, 2000, 6000, () => put_({ w: g.w, k: !bad && rnd() < s.sk ? h.out : h.opt.filter((k) => k !== h.out)[ri(3)] })); }
  else if (cs.gid === 'wire') { if (g.show) return; if (!s.d['x' + g.w]) s.d['x' + g.w] = g.end + (bad ? (rnd() < 0.5 ? -1 : 1) * (1.4 + rnd()) : (rnd() + rnd() - 1) * 1.3) * 1000; if (n >= s.d['x' + g.w] && !s.d['z' + g.w]) { s.d['z' + g.w] = 1; put_({ w: g.w, e: (n - g.end) / 1000 }); } }
};
