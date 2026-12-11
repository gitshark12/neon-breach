import { FLOOR, GRAVITY, clamp } from './config.js';

export const overlap = (a,b) => a.x < b.x+b.w && a.x+a.w > b.x && a.y < b.y+b.h && a.y+a.h > b.y;

// Platforms are one-way. Compare old and new feet to catch crossings.
export function move(body, dt, platforms, left, right) {
  body.x = clamp(body.x + body.vx * dt, left, right - body.w);
  const feet = body.y + body.h;
  body.vy += GRAVITY * dt;
  body.y += body.vy * dt;
  body.grounded = false;
  let surface = FLOOR;
  if (body.vy >= 0) {
    for (const ledge of platforms) {
      if (feet <= ledge.y + .1 && body.x + body.w > ledge.x && body.x < ledge.x + ledge.w)
        surface = Math.min(surface, ledge.y);
    }
    if (body.y + body.h >= surface) {
      body.y = surface - body.h;
      body.vy = 0;
      body.grounded = true;
    }
  }
}
