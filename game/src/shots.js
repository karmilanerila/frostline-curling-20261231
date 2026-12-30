"use strict";
/* Frostline screenshot scenes: real game states for the dossier cover set. */
function placeStone(state, team, x, y, moving) {
  const s = makeStone(team, x, y);
  s.touched = true;
  if (moving) { s.vx = 320; s.vy = -26; s.moving = true; s.spin = -1; }
  state.stones.push(s);
  return s;
}
function brushTrail(state, x0, y0, x1, y1) {
  state.trail = [];
  for (let i = 0; i <= 26; i++) {
    const t = i / 26;
    state.trail.push({ x: x0 + (x1 - x0) * t,
                       y: y0 + (y1 - y0) * t + Math.sin(t * 9) * 16,
                       life: 0.35 + t * 0.65 });
  }
}
function baseScene(state) {
  state.end = 3; state.score = { you: 5, rival: 4 }; state.hammer = "you";
  state.thrown = { you: 3, rival: 3 }; state.time = 2.4;
}
function applyShotScene(state, shot) {
  baseScene(state);
  if (shot === "1") {           // Cover: sweeping a draw into a crowded house.
    state.phase = "sliding"; state.turn = "you"; state.sweeping = true;
    state.message = "Sweeping the draw home — two reds counting, hammer in hand.";
    placeStone(state, "you", 1004, 348); placeStone(state, "rival", 1052, 398);
    placeStone(state, "you", 946, 420); placeStone(state, "rival", 1086, 306);
    placeStone(state, "rival", 880, 300);
    placeStone(state, "you", 742, 392, true);
    brushTrail(state, 470, 438, 756, 388);
  } else if (shot === "2") {    // Calling the shot: preview arc + cards.
    state.phase = "aim"; state.turn = "you"; state.card = 3;
    state.power = SHOT_CARDS[3].power; state.angle = -0.028; state.curlDir = 1;
    state.message = "TAKEOUT called — the arc is true, blast gold off the button.";
    placeStone(state, "rival", 1008, 356); placeStone(state, "you", 958, 428);
    placeStone(state, "rival", 1092, 414); placeStone(state, "you", 902, 292);
    brushTrail(state, 300, 470, 560, 430);
  } else if (shot === "3") {    // End counted.
    state.phase = "endBanner"; state.turn = "you";
    state.banner = "YOU SCORE 2";
    state.bannerSub = "End 3 counted from the button out — hammer passes to RIVAL.";
    state.message = "Two reds closer than gold's best. End 3 is yours.";
    placeStone(state, "you", 1002, 350); placeStone(state, "you", 1044, 386);
    placeStone(state, "rival", 1108, 330); placeStone(state, "rival", 918, 452);
    placeStone(state, "you", 856, 318); placeStone(state, "rival", 1130, 440);
    brushTrail(state, 520, 452, 880, 392);
  } else if (shot === "4") {    // Rival takeout collision.
    state.phase = "sliding"; state.turn = "rival"; state.sweeping = true;
    state.message = "Rival takeout connects — gold drives red toward the boards.";
    placeStone(state, "you", 1016, 358); placeStone(state, "rival", 972, 344, true);
    placeStone(state, "you", 950, 436); placeStone(state, "rival", 1088, 420);
    placeStone(state, "rival", 896, 286);
    brushTrail(state, 560, 300, 950, 340);
    for (let i = 0; i < 16; i++)
      state.sparks.push({ x: 994 + Math.cos(i) * 26, y: 350 + Math.sin(i * 2.3) * 22, life: 0.9 });
  }
  return state;
}
