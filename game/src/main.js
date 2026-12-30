"use strict";
/* Frostline main loop: turns, sliding physics, sweeping, AI delivery. */
const canvas = document.getElementById("ice");
const ctx = canvas.getContext("2d");
let state = newMatch();
const shotParam = new URLSearchParams(location.search).get("shot");
if (shotParam) applyShotScene(state, shotParam);
else nextTurn(state);

function pickCard(index) {
  if (state.turn !== "you" || state.phase !== "aim") return;
  state.card = index;
  state.power = SHOT_CARDS[index].power;
  state.message = SHOT_CARDS[index].name + " called — " + SHOT_CARDS[index].note + ".";
}
function throwStone() {
  if (state.phase !== "aim" || state.turn !== "you") return;
  deliverStone(state, "you", state.angle, state.power, state.curlDir);
  state.message = "Stone away — hold S or mouse to sweep it home!";
}
function restart() {
  const fresh = newMatch();
  Object.assign(state, fresh);
  nextTurn(state);
}
const keys = bindInput(canvas, state, { pickCard, throwStone, restart });

function update(dt) {
  if (state.paused || shotParam) return;
  state.time += dt;
  pollKeys(state, keys, dt);
  if (state.charge !== null)
    state.charge = Math.min(1, state.charge + dt * 0.85);
  for (const t of state.trail) t.life -= dt * 0.55;
  state.trail = state.trail.filter(t => t.life > 0);
  for (const p of state.sparks) { p.life -= dt * 1.6; p.x += dt * 30; }
  state.sparks = state.sparks.filter(p => p.life > 0);

  if (state.phase === "aim" && state.turn === "rival") {
    state.aiTimer += dt;
    if (state.aiTimer > 1.15) {
      const plan = rivalPlan(state, Math.random);
      state.message = "Rival calls " + plan.card + "…";
      deliverStone(state, "rival", plan.angle, plan.power, plan.curlDir);
    }
  }
  if (state.phase === "sliding") {
    const active = state.stones.find(s => s.moving);
    const sweepingNow = state.sweeping && active && active.team === "you";
    if (active && (sweepingNow || active.team === "rival")) {
      state.trail.push({ x: active.x + 34, y: active.y + 18, life: 1 });
      if (state.trail.length > 60) state.trail.shift();
    }
    for (const s of state.stones)
      stepStone(s, dt, sweepingNow && s === active || s.team === "rival" && s.moving);
    for (let i = 0; i < state.stones.length; i++)
      for (let j = i + 1; j < state.stones.length; j++)
        if (collideStones(state.stones[i], state.stones[j]))
          for (let k = 0; k < 8; k++)
            state.sparks.push({ x: (state.stones[i].x + state.stones[j].x) / 2,
                                y: (state.stones[i].y + state.stones[j].y) / 2, life: 0.8 });
    if (!state.stones.some(s => s.moving)) settleStones(state);
  }
  if (state.phase === "endBanner") {
    state.aiTimer += dt;
    if (state.aiTimer > 2.6) startNextEnd(state);
  }
}

let last = performance.now();
function frame(now) {
  const dt = Math.min(0.033, (now - last) / 1000);
  last = now;
  update(dt);
  render(ctx, state);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
