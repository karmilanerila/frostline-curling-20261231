"use strict";
/* Frostline renderer: broadcast-style top-down sheet, house, HUD. */
const TEAM_STYLE = {
  you:   { main: "#e63946", dark: "#9d1b28", label: "YOU",   name: "CRIMSON" },
  rival: { main: "#ffd60a", dark: "#b7950b", label: "RIVAL", name: "GOLD" }
};
let pebbleCache = null;

function seededRand(seed) {
  let n = seed >>> 0;
  return () => { n = (n * 1664525 + 1013904223) >>> 0; return n / 4294967296; };
}

function drawIce(ctx) {
  const grad = ctx.createLinearGradient(0, SHEET.y0, 0, SHEET.y1);
  grad.addColorStop(0, "#dceefb"); grad.addColorStop(0.5, "#f4fbff");
  grad.addColorStop(1, "#cfe6f7");
  ctx.fillStyle = "#0a2c4a"; ctx.fillRect(0, 0, 1280, 720);
  ctx.fillStyle = grad;
  roundRect(ctx, SHEET.x0 - 14, SHEET.y0 - 14, SHEET.x1 - SHEET.x0 + 28,
            SHEET.y1 - SHEET.y0 + 28, 26); ctx.fill();
  if (!pebbleCache) {
    const rand = seededRand(20261228); pebbleCache = [];
    for (let i = 0; i < 900; i++) pebbleCache.push({
      x: SHEET.x0 + rand() * (SHEET.x1 - SHEET.x0),
      y: SHEET.y0 + rand() * (SHEET.y1 - SHEET.y0), r: 0.8 + rand() * 1.6 });
  }
  ctx.fillStyle = "rgba(120,170,215,0.35)";
  for (const p of pebbleCache) { ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 7); ctx.fill(); }
  // Sheet markings: centre line, hog line, tee line, hack.
  ctx.strokeStyle = "rgba(30,90,150,0.55)"; ctx.lineWidth = 3;
  line(ctx, SHEET.x0, SHEET.houseY, SHEET.x1, SHEET.houseY);
  ctx.strokeStyle = "#e63946"; ctx.lineWidth = 7;
  line(ctx, SHEET.hogX, SHEET.y0, SHEET.hogX, SHEET.y1);
  ctx.fillStyle = "#e63946"; ctx.font = "bold 17px Arial";
  ctx.fillText("HOG LINE", SHEET.hogX - 44, SHEET.y0 + 24);
  ctx.strokeStyle = "rgba(30,90,150,0.7)"; ctx.lineWidth = 3;
  line(ctx, SHEET.houseX, SHEET.y0, SHEET.houseX, SHEET.y1);
  ctx.fillStyle = "#123c63";
  roundRect(ctx, SHEET.hackX - 26, SHEET.houseY - 8, 52, 16, 6); ctx.fill();
  ctx.font = "bold 15px Arial"; ctx.fillText("HACK", SHEET.hackX - 20, SHEET.houseY + 42);
  drawHouse(ctx);
}

function drawHouse(ctx) {
  const rings = [ [SHEET.houseR, "#1d6fd1"], [104, "#ffffff"], [58, "#e63946"], [24, "#ffffff"] ];
  for (const [r, colour] of rings) {
    ctx.beginPath(); ctx.arc(SHEET.houseX, SHEET.houseY, r, 0, 7);
    ctx.fillStyle = colour; ctx.fill();
    ctx.strokeStyle = "rgba(10,44,74,0.35)"; ctx.lineWidth = 2; ctx.stroke();
  }
  ctx.beginPath(); ctx.arc(SHEET.houseX, SHEET.houseY, 7, 0, 7);
  ctx.fillStyle = "#123c63"; ctx.fill();
  ctx.fillStyle = "#123c63"; ctx.font = "bold 18px Arial"; ctx.textAlign = "center";
  ctx.fillText("THE HOUSE", SHEET.houseX, SHEET.houseY - SHEET.houseR - 12);
  ctx.textAlign = "left";
}

function drawStone(ctx, s) {
  ctx.beginPath(); ctx.ellipse(s.x + 4, s.y + 7, SHEET.stoneR, SHEET.stoneR * 0.82, 0, 0, 7);
  ctx.fillStyle = "rgba(10,40,70,0.30)"; ctx.fill();
  const body = ctx.createRadialGradient(s.x - 6, s.y - 7, 3, s.x, s.y, SHEET.stoneR + 2);
  body.addColorStop(0, "#fdfdfd"); body.addColorStop(0.55, "#c9d4dd"); body.addColorStop(1, "#7e93a5");
  ctx.beginPath(); ctx.arc(s.x, s.y, SHEET.stoneR, 0, 7); ctx.fillStyle = body; ctx.fill();
  ctx.strokeStyle = "#54687a"; ctx.lineWidth = 2; ctx.stroke();
  const rand = seededRand(Math.floor(s.x * 7 + s.y * 13));
  ctx.fillStyle = "rgba(70,90,110,0.5)";
  for (let i = 0; i < 9; i++) {
    const a = rand() * 6.28, d = 4 + rand() * 11;
    ctx.beginPath(); ctx.arc(s.x + Math.cos(a) * d, s.y + Math.sin(a) * d, 1.3, 0, 7); ctx.fill();
  }
  const style = TEAM_STYLE[s.team];
  ctx.beginPath(); ctx.arc(s.x, s.y, 10.5, 0, 7); ctx.fillStyle = style.main; ctx.fill();
  ctx.strokeStyle = style.dark; ctx.lineWidth = 2; ctx.stroke();
  ctx.strokeStyle = "#ffffff"; ctx.lineWidth = 4.5; ctx.lineCap = "round";
  line(ctx, s.x - 7, s.y - 3, s.x + 7, s.y - 3);
  ctx.lineCap = "butt";
}

function drawSweeper(ctx, x, y, team, phase) {
  const style = TEAM_STYLE[team];
  const sway = Math.sin(phase) * 7;
  ctx.strokeStyle = "#123c63"; ctx.lineWidth = 6; ctx.lineCap = "round";
  line(ctx, x, y + 8, x - 9, y + 30); line(ctx, x, y + 8, x + 10, y + 30);
  ctx.strokeStyle = style.main; ctx.lineWidth = 11;
  line(ctx, x, y - 16, x + 3, y + 10);
  ctx.beginPath(); ctx.arc(x, y - 25, 10, 0, 7); ctx.fillStyle = "#f2c49b"; ctx.fill();
  ctx.beginPath(); ctx.arc(x, y - 28, 10, Math.PI, 0); ctx.fillStyle = style.dark; ctx.fill();
  ctx.strokeStyle = "#8a5a2b"; ctx.lineWidth = 5;
  line(ctx, x + 4, y - 6, x + 34 + sway, y + 26);
  ctx.fillStyle = "#123c63";
  roundRect(ctx, x + 22 + sway, y + 24, 30, 9, 4); ctx.fill();
  ctx.lineCap = "butt";
}

function drawTrail(ctx, state) {
  for (const t of state.trail) {
    ctx.beginPath(); ctx.arc(t.x, t.y, 13 * t.life, 0, 7);
    ctx.fillStyle = "rgba(255,214,64," + (0.30 * t.life) + ")"; ctx.fill();
  }
  if (state.trail.length > 1) {
    ctx.strokeStyle = "rgba(255,170,0,0.75)"; ctx.lineWidth = 5; ctx.lineCap = "round";
    ctx.beginPath(); ctx.moveTo(state.trail[0].x, state.trail[0].y);
    for (const t of state.trail) ctx.lineTo(t.x, t.y);
    ctx.stroke(); ctx.lineCap = "butt";
  }
}

function drawPreview(ctx, state) {
  if (state.phase !== "aim" || state.turn !== "you") return;
  const preview = simulatePreview(state.angle, state.power, state.curlDir);
  ctx.fillStyle = "rgba(230,57,70,0.9)";
  preview.points.forEach((p, i) => {
    ctx.beginPath(); ctx.arc(p.x, p.y, 4.5, 0, 7); ctx.fill();
  });
  ctx.strokeStyle = "#e63946"; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.arc(preview.restX, preview.restY, SHEET.stoneR + 5, 0, 7); ctx.stroke();
  ctx.fillStyle = "#e63946"; ctx.font = "bold 16px Arial";
  ctx.fillText("CALL: " + SHOT_CARDS[state.card].name, Math.min(preview.restX - 52, 1090), preview.restY - 34);
}

function drawHud(ctx, state) {
  ctx.fillStyle = "#081f38"; ctx.fillRect(0, 0, 1280, 96);
  ctx.fillStyle = "#ffffff"; ctx.font = "900 40px Arial";
  ctx.fillText("FROSTLINE", 34, 58);
  ctx.fillStyle = "#8fc7f2"; ctx.font = "bold 16px Arial";
  ctx.fillText("CHAMPIONSHIP CURLING", 36, 82);
  scoreBox(ctx, 392, "YOU", state.score.you, TEAM_STYLE.you.main,
           state.hammer === "you", state.turn === "you");
  ctx.fillStyle = "#ffffff"; ctx.font = "900 30px Arial"; ctx.textAlign = "center";
  ctx.fillText("—", 640, 60); ctx.textAlign = "left";
  scoreBox(ctx, 688, "RIVAL", state.score.rival, TEAM_STYLE.rival.main,
           state.hammer === "rival", state.turn === "rival");
  ctx.fillStyle = "#ffd60a"; roundRect(ctx, 1010, 18, 232, 62, 12); ctx.fill();
  ctx.fillStyle = "#081f38"; ctx.font = "900 30px Arial"; ctx.textAlign = "center";
  ctx.fillText("END " + state.end + " / " + TOTAL_ENDS, 1126, 52);
  ctx.font = "bold 16px Arial";
  ctx.fillText("HAMMER: " + (state.hammer === "you" ? "YOU" : "RIVAL"), 1126, 74);
  ctx.textAlign = "left";
  // Stones remaining pips
  for (let i = 0; i < STONES_PER_END; i++) {
    pip(ctx, 430 + i * 30, 88, TEAM_STYLE.you.main, i >= state.thrown.you);
    pip(ctx, 726 + i * 30, 88, TEAM_STYLE.rival.main, i >= state.thrown.rival);
  }
}

function scoreBox(ctx, x, label, score, colour, hasHammer, active) {
  ctx.fillStyle = active ? "#144a7d" : "#0d3257";
  roundRect(ctx, x, 14, 210, 66, 12); ctx.fill();
  ctx.strokeStyle = colour; ctx.lineWidth = active ? 4 : 2; ctx.stroke();
  ctx.fillStyle = colour; ctx.font = "900 24px Arial";
  ctx.fillText(label, x + 16, 46);
  ctx.fillStyle = "#ffffff"; ctx.font = "900 42px Arial"; ctx.textAlign = "right";
  ctx.fillText(String(score), x + 192, 62); ctx.textAlign = "left";
}

function pip(ctx, x, y, colour, left) {
  ctx.beginPath(); ctx.arc(x, y, 8, 0, 7);
  ctx.fillStyle = left ? colour : "rgba(255,255,255,0.18)"; ctx.fill();
  ctx.strokeStyle = "rgba(255,255,255,0.7)"; ctx.lineWidth = 1.5; ctx.stroke();
}

function drawCardsAndPower(ctx, state) {
  SHOT_CARDS.forEach((card, i) => {
    const x = 64 + i * 196, y = 652, selected = state.card === i && state.turn === "you";
    ctx.fillStyle = selected ? "#e63946" : "#0d3257";
    roundRect(ctx, x, y, 182, 54, 10); ctx.fill();
    ctx.strokeStyle = selected ? "#ffffff" : "#3d7ab5"; ctx.lineWidth = selected ? 3 : 1.5; ctx.stroke();
    ctx.fillStyle = "#ffffff"; ctx.font = "900 21px Arial";
    ctx.fillText((i + 1) + "  " + card.name, x + 14, y + 24);
    ctx.font = "14px Arial"; ctx.fillStyle = selected ? "#ffe3e6" : "#a9cdea";
    ctx.fillText(card.note, x + 14, y + 44);
  });
  const px = 872, pw = 344;
  ctx.fillStyle = "#0d3257"; roundRect(ctx, px, 652, pw, 54, 10); ctx.fill();
  ctx.fillStyle = "#ffffff"; ctx.font = "bold 15px Arial";
  ctx.fillText("POWER", px + 14, 672);
  ctx.fillStyle = "rgba(255,255,255,0.2)"; roundRect(ctx, px + 14, 680, pw - 28, 14, 7); ctx.fill();
  const shown = state.charge !== null ? state.charge : state.power;
  const grad = ctx.createLinearGradient(px, 0, px + pw, 0);
  grad.addColorStop(0, "#2ec4b6"); grad.addColorStop(0.65, "#ffd60a"); grad.addColorStop(1, "#e63946");
  ctx.fillStyle = grad; roundRect(ctx, px + 14, 680, (pw - 28) * shown, 14, 7); ctx.fill();
  ctx.fillStyle = "#ffffff"; ctx.font = "900 20px Arial"; ctx.textAlign = "right";
  ctx.fillText(Math.round(shown * 100) + "%", px + pw - 14, 672); ctx.textAlign = "left";
}

function drawBanner(ctx, state) {
  if (!state.banner) return;
  ctx.fillStyle = "rgba(6,26,46,0.82)"; roundRect(ctx, 290, 268, 700, 150, 20); ctx.fill();
  ctx.strokeStyle = "#ffd60a"; ctx.lineWidth = 4; ctx.stroke();
  ctx.fillStyle = "#ffffff"; ctx.font = "900 46px Arial"; ctx.textAlign = "center";
  ctx.fillText(state.banner, 640, 336);
  ctx.font = "20px Arial"; ctx.fillStyle = "#bfe0f7";
  ctx.fillText(state.bannerSub, 640, 376);
  ctx.textAlign = "left";
}

function render(ctx, state) {
  drawIce(ctx);
  drawPreview(ctx, state);
  drawTrail(ctx, state);
  for (const s of state.stones) if (s.live) drawStone(ctx, s);
  if (state.phase === "aim" && state.turn === "you")
    drawStone(ctx, makeStone("you", SHEET.hackX, SHEET.houseY));
  const active = state.stones.find(s => s.moving);
  if (active) {
    drawSweeper(ctx, active.x + 26, active.y - 58, active.team, state.time * 14);
    drawSweeper(ctx, active.x + 30, active.y + 34, active.team, state.time * 14 + 2);
    if (state.sweeping) {
      ctx.fillStyle = "#ffaa00"; ctx.font = "900 26px Arial";
      ctx.fillText("SWEEP! SWEEP!", active.x - 70, active.y - 96);
    }
  }
  for (const p of state.sparks) {
    ctx.beginPath(); ctx.arc(p.x, p.y, 3.5 * p.life, 0, 7);
    ctx.fillStyle = "rgba(255,190,40," + p.life + ")"; ctx.fill();
  }
  drawHud(ctx, state);
  drawCardsAndPower(ctx, state);
  ctx.fillStyle = "#ffffff"; ctx.font = "bold 19px Arial";
  ctx.fillText(state.message, 64, 636);
  ctx.font = "15px Arial"; ctx.fillStyle = "#a9cdea"; ctx.textAlign = "right";
  ctx.fillText("Mouse aim • hold throw • S sweep • Q/E curl • 1-4 shot", 1216, 636);
  ctx.textAlign = "left";
  drawBanner(ctx, state);
  if (state.paused) {
    ctx.fillStyle = "rgba(6,26,46,0.7)"; ctx.fillRect(0, 0, 1280, 720);
    ctx.fillStyle = "#ffffff"; ctx.font = "900 54px Arial"; ctx.textAlign = "center";
    ctx.fillText("PAUSED — press P", 640, 370); ctx.textAlign = "left";
  }
}

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r); ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r); ctx.closePath();
}
function line(ctx, x1, y1, x2, y2) {
  ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke();
}
