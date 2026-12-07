import { ME, PARTS, THEMES, DEFAULT_SECONDS, PICKS_REQUIRED } from "./config.js";
import { normalizeFriendName } from "./friends.js";
import { formatDate } from "./gallery.js";

/**
 * The game's business logic: themes, timing choice, friends, turn order and history.
 * Pure state + rules — it never touches the DOM or canvas. Drawn sections are stored as
 * opaque `segment` handles supplied by the UI (in the browser they are canvases).
 */
export function createGame({ me = ME, themes = THEMES, friends = ["Joe", "Sam", "Peter"] } = {}) {
  const state = {
    theme: 0,                       // index into themes
    secs: DEFAULT_SECONDS,          // drawing time per section
    friends: [...friends],
    picks: [],                      // chosen friends, in drawing order
    players: [],                    // [me, ...picks] once sent
    phase: 0,                       // 0 head · 1 body · 2 legs
    segs: [null, null, null],       // finished sections (opaque handles)
    past: [],                       // finished drawings { url, date, names }
  };

  const api = {
    state,
    me,

    /* ---- themes & timing ---- */
    theme: () => themes[state.theme],
    themes,
    nextTheme() { state.theme = (state.theme + 1) % themes.length; },
    prevTheme() { state.theme = (state.theme + themes.length - 1) % themes.length; },
    /** Pick a drawing time; picking the selected one again returns to the default. */
    toggleSeconds(s) { state.secs = state.secs === s ? DEFAULT_SECONDS : s; return state.secs; },
    /** The part-specific detail after the dash, e.g. "eyes, teeth, horns". */
    detail: i => (themes[state.theme].lines[i].split(" — ")[1] || ""),

    /* ---- starting ---- */
    startGame() { state.phase = 0; state.segs = [null, null, null]; state.picks = []; state.players = [me]; },

    /* ---- the current turn ---- */
    turn() {
      const ph = state.phase;
      return {
        phase: ph, part: PARTS[ph], number: ph + 1,
        label: `${PARTS[ph].toUpperCase()} ${ph + 1}/${PARTS.length}`,
        player: state.players[ph], previous: ph > 0 ? state.players[ph - 1] : null,
        isFirst: ph === 0, isLast: ph === PARTS.length - 1,
        line: themes[state.theme].lines[ph],
      };
    },
    /** Store the finished section; returns which screen comes next: "send" | "pass" | "reveal". */
    submitSegment(segment) {
      state.segs[state.phase] = segment;
      if (state.phase === PARTS.length - 1) return "reveal";
      return state.phase === 0 ? "send" : "pass";
    },
    /** Hand over to the next player. */
    advance() { state.phase++; return api.turn(); },
    /** Section the next player continues from. */
    previousSegment: () => state.segs[state.phase - 1],

    /* ---- friends ---- */
    /** Add a friend from free text/email. Returns the added name, or null if empty/duplicate. */
    addFriend(raw) {
      const name = normalizeFriendName(raw);
      if (!name || state.friends.includes(name)) return null;
      state.friends.push(name);
      return name;
    },
    /** Select/deselect a friend; at most PICKS_REQUIRED, order = drawing order. */
    togglePick(name) {
      const i = state.picks.indexOf(name);
      if (i >= 0) state.picks.splice(i, 1);
      else if (state.picks.length < PICKS_REQUIRED) state.picks.push(name);
    },
    pickIndex: name => state.picks.indexOf(name),
    canSend: () => state.picks.length === PICKS_REQUIRED,
    /** Lock in the chain: me → pick #1 → pick #2. */
    confirmSend() { if (!api.canSend()) return false; state.players = [me, ...state.picks]; return true; },
    resetPicks() { state.picks = []; },

    /* ---- finishing ---- */
    credits: () => PARTS.map((p, i) => ({ part: p, player: state.players[i] })),
    /** Record the stitched drawing in history and return the entry. */
    saveDrawing(url, date = formatDate()) {
      const entry = { url, date, names: state.players.slice(0, PARTS.length).join(", ") };
      state.past.unshift(entry);
      return entry;
    },
  };
  return api;
}
