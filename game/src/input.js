"use strict";
/* Frostline input: mouse aim/charge/sweep plus full keyboard play. */
function bindInput(canvas, state, hooks) {
  const keys = {};
  function toGame(event) {
    const rect = canvas.getBoundingClientRect();
    return { x: (event.clientX - rect.left) * 1280 / rect.width,
             y: (event.clientY - rect.top) * 720 / rect.height };
  }
  canvas.addEventListener("mousemove", event => {
    const p = toGame(event);
    state.brush = p;
    if (state.phase === "aim" && state.turn === "you" && state.charge === null) {
      const raw = Math.atan2(p.y - SHEET.houseY, Math.max(60, p.x - SHEET.hackX));
      state.angle = Math.max(-0.30, Math.min(0.30, raw));
    }
  });
  canvas.addEventListener("mousedown", () => {
    if (state.phase === "aim" && state.turn === "you") state.charge = 0.08;
    else state.sweeping = true;
  });
  window.addEventListener("mouseup", () => {
    state.sweeping = false;
    if (state.charge !== null && state.phase === "aim" && state.turn === "you") {
      state.power = state.charge;
      state.charge = null;
      hooks.throwStone();
    } else state.charge = null;
  });
  window.addEventListener("keydown", event => {
    keys[event.key.toLowerCase()] = true;
    const key = event.key.toLowerCase();
    if (key >= "1" && key <= "4") hooks.pickCard(Number(key) - 1);
    if (key === "q") state.curlDir = -1;
    if (key === "e") state.curlDir = 1;
    if (key === "p") state.paused = !state.paused;
    if (key === "r") hooks.restart();
    if (key === " " && state.phase === "aim" && state.turn === "you" && state.charge === null) {
      state.charge = 0.08; event.preventDefault();
    }
    if (key === "s") state.sweeping = true;
  });
  window.addEventListener("keyup", event => {
    const key = event.key.toLowerCase();
    keys[event.key.toLowerCase()] = false;
    if (key === "s") state.sweeping = false;
    if (key === " " && state.charge !== null && state.phase === "aim" && state.turn === "you") {
      state.power = state.charge; state.charge = null; hooks.throwStone();
    }
  });
  return keys;
}

function pollKeys(state, keys, dt) {
  if (state.phase !== "aim" || state.turn !== "you") return;
  if (keys["arrowup"]) state.power = Math.min(1, state.power + dt * 0.45);
  if (keys["arrowdown"]) state.power = Math.max(0.08, state.power - dt * 0.45);
  if (keys["arrowleft"]) state.angle = Math.max(-0.30, state.angle - dt * 0.25);
  if (keys["arrowright"]) state.angle = Math.min(0.30, state.angle + dt * 0.25);
}
