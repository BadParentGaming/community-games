// Bad Parent Party: the mini games it can pick from, with short settings so the party keeps moving.
// k: 'solo' games run on each phone and report a score. The rest share one referee.
export const MINIS = [
  { id: 'quick-draw' }, { id: 'dont-blink', o: { n: 5 } }, { id: 'island-push', o: { time: 70 } }, { id: 'bombs-away', o: { time: 90 } }, { id: 'fishy-business', o: { time: 50 } }, { id: 'snake-grass', o: { time: 75 } }, { id: 'conveyor-chaos', o: { time: 50 } }, { id: 'tower-trouble', o: { time: 70 } }, { id: 'defend-junk', o: { waves: 2 } },
  { id: 'great-escape', o: { len: 6, after: 20, time: 110 } }, { id: 'jump-conclusions', o: { len: 6, after: 20, time: 110 } }, { id: 'falling-apart', o: { time: 60 } }, { id: 'claim-fame', o: { time: 55 } }, { id: 'screwball-speedway', o: { laps: 2, after: 15, time: 100 }, name: 'Kumquat Speedway' }, { id: 'push-it', o: { rooms: 1, after: 25, time: 90 } },
  { id: 'home-run-derby', o: { pitches: 6 } }, { id: 'free-throws', o: { time: 45 } }, { id: 'field-goal', o: { kicks: 4 } }, { id: 'track-meet' }, { id: 'jump-hoops', o: { time: 60 } }, { id: 'rps-tourney', o: { best: 'one throw' } }, { id: 'busy-streets', o: { after: 15, time: 80 } }, { id: 'pick-side', o: { secs: 7 } }, { id: 'parent-ball', o: { time: 60, to: 3 } }, { id: 'pixel-painter', o: { rounds: 2, secs: 35 } }, { id: 'laser-dodge', o: { hp: 'one hit and out' } },
  { id: 'five-ounces', k: 'solo', o: { time: 40 } }, { id: 'whack-a-parent', k: 'solo', o: { time: 40 } }, { id: 'airport-bears', k: 'solo', o: { time: 45 } }, { id: 'red-light', k: 'solo', o: { time: 50 } }, { id: 'coconut-chop', k: 'solo', o: { time: 30, chops: 90 } }, { id: 'steady-hand', k: 'solo', o: { time: 60 } }, { id: 'memory-tiles', k: 'solo', o: { time: 75 } }, { id: 'branch-leap', k: 'solo', o: { time: 40 } }, { id: 'dalgona', k: 'solo', o: { time: 75 } },
  { id: 'letter-stack', k: 'solo', o: { time: 110, wob: 'gentle', adv: true, word: 'SPARKLES' }, words: ['UNICORNS', 'SPARKLES', 'KUMQUATS', 'PENALIZE', 'CORRUPTS'] }, { id: 'fire-rope', k: 'solo', o: { time: 60, diff: 'easy' } }, { id: 'simmotion', k: 'solo', o: { time: 60, every: 9 } }, { id: 'dig-puzzle', k: 'solo', o: { time: 90, depth: 'shallow' } }, { id: 'pole-balance', k: 'solo', o: { time: 60, diff: 'calm' } }, { id: 'ball-maze', k: 'solo', o: { time: 75 } }, { id: 'tiki-drums', k: 'solo', o: { time: 40 }, name: 'Bongo Drums' }, { id: 'glass-bridge', k: 'solo', o: { time: 60, steps: 12 } },
  { id: 'tower-stack', k: 'solo', o: { time: 50 } }, { id: 'clock-out', k: 'solo', o: { n: 3 } }, { id: 'snack-attack', o: { time: 45 } }, { id: 'plinko', o: { aim: 5, time: 120 } }, { id: 'cookies', o: { time: 45, count: 44 } },
  { id: 'car-wash', k: 'solo', o: { time: 75 } }, { id: 'kumquat-fizz', o: {} }, { id: 'flag-crank', o: {} }, { id: 'downhill', o: { time: 100 } }, { id: 'carrot-patch', o: { time: 150 } }, { id: 'cake-off', o: { time: 120 } }, { id: 'ghost-gallery', o: { time: 75 } }, { id: 'coin-rain', o: { time: 25 } }, { id: 'permission-slips', k: 'solo', o: { time: 45 } },
  { id: 'lights-out', k: 'solo', o: { time: 70 } }, { id: 'sort-it-out', k: 'solo', o: { time: 40 } }, { id: 'saucer-swarm', o: { time: 30 } }, { id: 'high-cards', o: { time: 60 } }, { id: 'handy-ferb', k: 'solo', o: { time: 60 } }, { id: 'barrel-roundup', k: 'solo', o: { time: 40 } }, { id: 'face-mash', o: { time: 100 } }, { id: 'ball-pit', o: { time: 100 } },
  { id: 'train-trouble', k: 'solo', o: { time: 60 } }, { id: 'carnival-shootout', k: 'solo', o: { time: 30 } }, { id: 'kumquat-sniper', k: 'solo', o: { time: 35 } }, { id: 'cut-the-wire', o: { time: 600 } }, { id: 'over-here', o: {} }, { id: 'pump-it', o: { time: 75 } }, { id: 'dizzy-eyes', k: 'solo', o: { time: 40 } }, { id: 'ice-breaker', o: { time: 90 } }, { id: 'wipe-out', o: { time: 45 } }, { id: 'face-finder', k: 'solo', o: { time: 50 } }, { id: 'water-ski', o: { time: 45 } }, { id: 'row-your-boat', o: { time: 120 } }, { id: 'paper-plane', o: { time: 100 } }, { id: 'table-tennis', k: 'solo', o: { time: 45 } },
  { id: 'scooter-scuffle', o: { time: 50 } }, { id: 'bumper-pop', o: { time: 120 } }, { id: 'sock-toss', o: { time: 60 } }, { id: 'off-you-go', o: { time: 32 } }, { id: 'cart-attack', o: { time: 60 } }, { id: 'run-for-it', o: { time: 34 } }, { id: 'look-out', o: { time: 32 } }, { id: 'my-balloons', o: { time: 36 } }, { id: 'snow-chance', o: { time: 36 } }, { id: 'left-out', o: { time: 40 } }, { id: 'possum-paint', o: { time: 42 } },
  { id: 'domino-dads', o: {} },
  { id: 'fore-ball', o: {} },
  { id: 'true-colors', o: {"rounds": 3} },
  { id: 'drive-thru', o: {"rounds": 3} },
  { id: 'closest-pin', o: {"rounds": 3} },
  { id: 'boo-doors', o: {} },
  { id: 'story-smash', o: {"time": 150} },
  { id: 'pizza-night', o: {"time": 70} },
  { id: 'uphill-battle', o: {"time": 50} },
  { id: 'got-mail', o: {"time": 65} },
  { id: 'rocket-hopper', o: {"time": 45} },
  { id: 'feed-the-kids', o: {"time": 45} },
  { id: 'hot-feet', o: {"time": 90} },
  { id: 'flag-copy', o: {"time": 120} },
  { id: 'dont-pick', o: { rounds: 3 } }, { id: 'size-matters', o: { rounds: 3 } }, { id: 'whats-in-box', o: { rounds: 3 } }, { id: 'too-close', o: { rounds: 3 } }, { id: 'split-steak', o: { rounds: 3 } }, { id: 'opossum-hotel', o: { rounds: 3 } }, { id: 'hot-dookie', o: { time: 260 } }, { id: 'dont-push', o: { time: 100 } }, { id: 'ferb-goal', o: { time: 30 } }, { id: 'poke-parents', o: { time: 42 } },
];
/* how a mini game pays. Knockouts and last one standing: the winner takes 10 and that's it. Everything else pays by place, so most people get some */
const WINNER = new Set(['quick-draw', 'flag-copy', 'hot-feet', 'story-smash', 'boo-doors', 'rps-tourney', 'dont-blink', 'island-push', 'bombs-away', 'snake-grass', 'falling-apart', 'pick-side', 'laser-dodge', 'parent-ball', 'fire-rope', 'pole-balance', 'red-light', 'glass-bridge', 'steady-hand', 'dalgona', 'hot-dookie', 'dont-push', 'cut-the-wire', 'ghost-gallery', 'saucer-swarm', 'high-cards', 'ice-breaker', 'downhill', 'water-ski', 'wipe-out', 'row-your-boat', 'paper-plane', 'pump-it', 'cake-off', 'face-mash', 'coin-rain']);
/* first gets 10. After that 5 down to 1, until three out of four players have something */
export const paysAll = (id) => !WINNER.has(id), payAt = (i, n) => { const m = Math.max(2, Math.ceil(n * 0.75)); return !i ? 10 : i >= m ? 0 : m < 3 ? 3 : Math.round(5 - 4 * (i - 1) / (m - 2)); };
export const miniById = (id) => MINIS.find((m) => m.id === id);
