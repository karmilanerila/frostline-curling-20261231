"use strict";
/* Frostline rival skip: reads the house, picks draw / guard / takeout. */
function rivalPlan(state, rand) {
  const ranked = stonesInHouse(state.stones);
  const yourBest = ranked.find(s => s.team === "you");
  const rivalBest = ranked.find(s => s.team === "rival");
  const lastStone = state.thrown.rival === STONES_PER_END - 1;
  let targetX = SHEET.houseX, targetY = SHEET.houseY, power = 0.52, card = "DRAW";

  if (yourBest && (!rivalBest || ranked[0].team === "you") && rand() < 0.72) {
    // Takeout: hit your counting stone square.
    targetX = yourBest.x; targetY = yourBest.y; power = 0.84; card = "TAKEOUT";
  } else if (rivalBest && ranked[0].team === "rival" && !lastStone && rand() < 0.5) {
    // Guard the shot stone.
    targetX = rivalBest.x - 190; targetY = rivalBest.y; power = 0.42; card = "GUARD";
  } else if (yourBest && rand() < 0.4) {
    // Freeze against your stone.
    targetX = yourBest.x - 30; targetY = yourBest.y; power = 0.56; card = "FREEZE";
  }
  const wobble = (rand() - 0.5) * 0.016;
  const angle = Math.atan2(targetY - SHEET.houseY, targetX - SHEET.hackX) + wobble;
  const judgedPower = Math.max(0.2, Math.min(0.97, power + (rand() - 0.5) * 0.045));
  return { angle, power: judgedPower, curlDir: rand() < 0.5 ? -1 : 1, card };
}
