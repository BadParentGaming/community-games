// Bad Parent Party: the mini games it can pick from, with short settings so the party keeps moving.
// k: 'solo' games run on each phone and report a score. The rest share one referee.
export const MINIS = [
  { id: 'quick-draw' }, { id: 'dont-blink', o: { n: 5 } }, { id: 'island-push', o: { time: 70 } }, { id: 'bombs-away', o: { time: 90 } }, { id: 'fishy-business', o: { time: 50 } }, { id: 'snake-grass', o: { time: 75 } }, { id: 'conveyor-chaos', o: { time: 50 } }, { id: 'tower-trouble', o: { time: 70 } }, { id: 'defend-junk', o: { waves: 2 } },
  { id: 'great-escape', o: { len: 6, after: 20, time: 110 } }, { id: 'jump-conclusions', o: { len: 6, after: 20, time: 110 } }, { id: 'falling-apart', o: { time: 60 } }, { id: 'claim-fame', o: { time: 55 } }, { id: 'screwball-speedway', o: { laps: 2, after: 15, time: 100 }, name: 'Kumquat Speedway' }, { id: 'push-it', o: { rooms: 1, after: 25, time: 90 } },
  { id: 'bowling', o: { frames: 2 } }, { id: 'home-run-derby', o: { pitches: 6 } }, { id: 'free-throws', o: { time: 45 } }, { id: 'field-goal', o: { kicks: 4 } }, { id: 'track-meet' }, { id: 'jump-hoops', o: { time: 60 } },
  { id: 'five-ounces', k: 'solo', o: { time: 40 } }, { id: 'whack-a-parent', k: 'solo', o: { time: 40 } }, { id: 'airport-bears', k: 'solo', o: { time: 45 } }, { id: 'red-light', k: 'solo', o: { time: 50 } }, { id: 'coconut-chop', k: 'solo', o: { time: 30, chops: 90 } }, { id: 'steady-hand', k: 'solo', o: { time: 60 } }, { id: 'memory-tiles', k: 'solo', o: { time: 75 } }, { id: 'branch-leap', k: 'solo', o: { time: 40 } }, { id: 'dalgona', k: 'solo', o: { time: 75, diff: 'easy' } },
];
export const miniById = (id) => MINIS.find((m) => m.id === id);
