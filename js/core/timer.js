import { LOW_TIME_SECONDS } from "./config.js";

/** 90 → "1:30" */
export const formatTime = secs => `${Math.floor(secs / 60)}:${String(secs % 60).padStart(2, "0")}`;

export const isLowTime = secs => secs <= LOW_TIME_SECONDS;

/** Fraction of the progress bar still filled (0–1). */
export const timeFraction = (left, total) => (total > 0 ? Math.max(0, left / total) : 0);

/**
 * One-second countdown. Calls `onTick(left)` immediately and every second after,
 * then `onDone()` once when it reaches zero. `stop()` is safe to call at any time.
 */
export function createCountdown(seconds, { onTick = () => {}, onDone = () => {} } = {}) {
  let left = seconds, id = null, stopped = false;
  const stop = () => { stopped = true; clearTimeout(id); };
  const step = () => {
    if (stopped) return;
    left--; onTick(left);
    if (left <= 0) { stopped = true; onDone(); } else id = setTimeout(step, 1000);
  };
  onTick(left);
  id = setTimeout(step, 1000);
  return { stop, remaining: () => left };
}
