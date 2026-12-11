export const VERSION = '0.1.0';
export const WIDTH = 480;
export const HEIGHT = 270;
export const FLOOR = 224;
export const STEP = 1 / 60;
export const GRAVITY = 585;
export const clamp = (v, min, max) => Math.max(min, Math.min(max, v));
