import { THEMES, DEFAULT_SECONDS } from "./config.js";

/**
 * The theme/time a player is choosing on the theme screen, before a game exists.
 * Pure UI-agnostic state; its result is handed to `repository.createGame()`.
 */
export function createDraft(themes = THEMES) {
  const state = { theme: 0, secs: DEFAULT_SECONDS };
  return {
    state, themes,
    theme: () => themes[state.theme],
    next() { state.theme = (state.theme + 1) % themes.length; },
    prev() { state.theme = (state.theme + themes.length - 1) % themes.length; },
    /** Pick a drawing time; picking the selected one again returns to the default. */
    toggleSeconds(s) { state.secs = state.secs === s ? DEFAULT_SECONDS : s; return state.secs; },
    /** The part-specific detail after the dash, e.g. "eyes, teeth, horns". */
    detail: i => (themes[state.theme].lines[i].split(" — ")[1] || ""),
    /** What to pass to createGame(). */
    toGameOptions: () => ({ theme: themes[state.theme].name, seconds: state.secs }),
  };
}
