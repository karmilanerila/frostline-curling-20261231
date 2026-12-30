"use strict";
/* Frostline match state: ends, hammer, shot cards, scoring. */
const STONES_PER_END = 4;
const TOTAL_ENDS = 4;
const SHOT_CARDS = [
  { id: "draw",    name: "DRAW",    power: 0.52, note: "slide to the button" },
  { id: "guard",   name: "GUARD",   power: 0.42, note: "park in front" },
  { id: "freeze",  name: "FREEZE",  power: 0.56, note: "rest against theirs" },
  { id: "takeout", name: "TAKEOUT", power: 0.86, note: "blast it out" }
];

function newMatch() {
  return {
    stones: [], end: 1, hammer: "you", score: { you: 0, rival: 0 },
    thrown: { you: 0, rival: 0 }, turn: "rival", phase: "aim",
    angle: 0, power: SHOT_CARDS[0].power, curlDir: 1, card: 0,
    sweeping: false, brush: { x: 420, y: 300 }, trail: [], sparks: [],
    banner: "", bannerSub: "", message: "Call your shot, then throw.",
    paused: false, winner: null, aiTimer: 0, charge: null, time: 0
  };
}

function stonesInHouse(stones) {
  return stones.filter(s => s.live &&
    Math.hypot(s.x - SHEET.houseX, s.y - SHEET.houseY) <= SHEET.houseR + SHEET.stoneR * 0.4)
    .sort((a, b) => Math.hypot(a.x - SHEET.houseX, a.y - SHEET.houseY) -
                    Math.hypot(b.x - SHEET.houseX, b.y - SHEET.houseY));
}

function scoreEnd(stones) {
  const ranked = stonesInHouse(stones);
  if (!ranked.length) return { team: null, points: 0 };
  const best = ranked[0].team;
  const rivalBest = ranked.find(s => s.team !== best);
  const limit = rivalBest
    ? Math.hypot(rivalBest.x - SHEET.houseX, rivalBest.y - SHEET.houseY) : Infinity;
  const points = ranked.filter(s => s.team === best &&
    Math.hypot(s.x - SHEET.houseX, s.y - SHEET.houseY) < limit).length;
  return { team: best, points };
}

function throwOrder(state) {
  // Hammer team throws last stone of the end.
  const first = state.hammer === "you" ? "rival" : "you";
  const order = [];
  for (let i = 0; i < STONES_PER_END; i++) order.push(first, state.hammer);
  return order;
}

function nextTurn(state) {
  const order = throwOrder(state);
  const thrownTotal = state.thrown.you + state.thrown.rival;
  if (thrownTotal >= order.length) return finishEnd(state);
  state.turn = order[thrownTotal];
  state.phase = "aim";
  state.aiTimer = 0;
  state.message = state.turn === "you"
    ? "Your stone — call the shot, aim, throw."
    : "Rival skip is reading the ice…";
}

function finishEnd(state) {
  const result = scoreEnd(state.stones);
  if (result.team) {
    state.score[result.team] += result.points;
    state.banner = (result.team === "you" ? "YOU SCORE " : "RIVAL SCORES ") + result.points;
    state.bannerSub = "End " + state.end + " counted from the button out.";
    state.hammer = result.team === "you" ? "rival" : "you";
  } else {
    state.banner = "BLANK END";
    state.bannerSub = "No stone in the house — hammer stays put.";
  }
  state.phase = "endBanner";
  state.aiTimer = 0;
}

function startNextEnd(state) {
  if (state.end >= TOTAL_ENDS) {
    state.phase = "matchOver";
    state.winner = state.score.you === state.score.rival ? "draw"
      : state.score.you > state.score.rival ? "you" : "rival";
    state.banner = state.winner === "draw" ? "MATCH DRAWN"
      : state.winner === "you" ? "YOU WIN THE FROSTLINE CUP" : "RIVAL TAKES THE CUP";
    state.bannerSub = "Final score  YOU " + state.score.you + " — " + state.score.rival + " RIVAL";
    return;
  }
  state.end += 1;
  state.stones = [];
  state.thrown = { you: 0, rival: 0 };
  state.banner = "";
  nextTurn(state);
}

function deliverStone(state, team, angle, power, curlDir) {
  const stone = makeStone(team, SHEET.hackX, SHEET.houseY);
  const speed = 170 + power * 610;
  stone.vx = Math.cos(angle) * speed;
  stone.vy = Math.sin(angle) * speed;
  stone.spin = curlDir;
  stone.moving = true;
  state.stones.push(stone);
  state.thrown[team] += 1;
  state.phase = "sliding";
  state.activeStone = stone;
  return stone;
}

function settleStones(state) {
  // A stone that stops short of the hog line untouched is removed.
  for (const s of state.stones) {
    if (s.live && !s.touched && s.x < SHEET.hogX) s.live = false;
  }
  state.stones = state.stones.filter(s => s.live);
  nextTurn(state);
}
