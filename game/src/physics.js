"use strict";
/* Frostline physics: stone motion, curl, sweeping friction, collisions. */
const SHEET = { x0: 64, x1: 1216, y0: 118, y1: 602, hackX: 168, hogX: 596,
                houseX: 1012, houseY: 360, houseR: 152, stoneR: 17 };
const FRICTION = 140;          // px/s^2 baseline ice deceleration
const SWEEP_RELIEF = 0.42;    // sweeping cuts friction by this fraction
const CURL_ACCEL = 15;        // lateral acceleration from handle rotation
const RESTITUTION = 0.92;     // stone-on-stone energy kept

function makeStone(team, x, y) {
  return { team, x, y, vx: 0, vy: 0, spin: 0, moving: false, live: true, touched: false };
}
function stoneSpeed(s) { return Math.hypot(s.vx, s.vy); }

function stepStone(s, dt, sweeping) {
  if (!s.moving) return;
  const speed = stoneSpeed(s);
  if (speed <= 0) { s.moving = false; return; }
  const ux = s.vx / speed, uy = s.vy / speed;
  // Curl: lateral drift grows as the stone slows, like real pebbled ice.
  const curl = CURL_ACCEL * s.spin * Math.min(1, 140 / Math.max(speed, 40));
  s.vx += -uy * curl * dt;
  s.vy += ux * curl * dt;
  const decel = FRICTION * (sweeping ? 1 - SWEEP_RELIEF : 1);
  const next = Math.max(0, speed - decel * dt);
  const scale = speed > 0 ? next / speed : 0;
  s.vx *= scale; s.vy *= scale;
  s.x += s.vx * dt; s.y += s.vy * dt;
  if (next < 4) { s.vx = 0; s.vy = 0; s.moving = false; }
  if (s.x > SHEET.x1 + 30 || s.y < SHEET.y0 - 26 || s.y > SHEET.y1 + 26) s.live = false;
}

function collideStones(a, b) {
  const dx = b.x - a.x, dy = b.y - a.y;
  const dist = Math.hypot(dx, dy), min = SHEET.stoneR * 2;
  if (dist === 0 || dist >= min) return false;
  const nx = dx / dist, ny = dy / dist, overlap = (min - dist) / 2;
  a.x -= nx * overlap; a.y -= ny * overlap;
  b.x += nx * overlap; b.y += ny * overlap;
  const rel = (a.vx - b.vx) * nx + (a.vy - b.vy) * ny;
  if (rel > 0) {
    const impulse = rel * (1 + RESTITUTION) / 2;
    a.vx -= impulse * nx; a.vy -= impulse * ny;
    b.vx += impulse * nx; b.vy += impulse * ny;
    a.moving = stoneSpeed(a) > 4; b.moving = stoneSpeed(b) > 4;
    a.touched = true; b.touched = true;
    return true;
  }
  return false;
}

function simulatePreview(angle, power, curlDir) {
  const ghost = makeStone("you", SHEET.hackX, SHEET.houseY);
  const speed = 170 + power * 610;
  ghost.vx = Math.cos(angle) * speed; ghost.vy = Math.sin(angle) * speed;
  ghost.spin = curlDir; ghost.moving = true;
  const points = [];
  for (let i = 0; i < 420 && ghost.moving && ghost.live; i++) {
    stepStone(ghost, 1 / 60, false);
    if (i % 4 === 0) points.push({ x: ghost.x, y: ghost.y });
  }
  return { points, restX: ghost.x, restY: ghost.y };
}
