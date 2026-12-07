import { $$ } from "./dom.js";

/**
 * Minimal screen router. Each screen may register:
 *   onEnter() — render/prepare whenever the screen is shown
 *   onLeave() — clean up (timers etc.) when another screen replaces it
 */
export function createRouter(initial) {
  const screens = new Map();
  let current = initial;
  return {
    register(id, hooks = {}) { screens.set(id, hooks); },
    get current() { return current; },
    go(id) {
      screens.get(current)?.onLeave?.();
      current = id;
      screens.get(id)?.onEnter?.();
      $$(".screen").forEach(s => s.classList.toggle("on", s.id === id));
    },
  };
}
