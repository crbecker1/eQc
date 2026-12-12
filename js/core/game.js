import { ME, PARTS, THEMES, DEFAULT_SECONDS, PICKS_REQUIRED } from "./config.js";
import { normalizeFriendName } from "./friends.js";
import { formatDate } from "./gallery.js";

/**
 * The game rules for ONE device playing all three turns (pass-the-iPad): turn order,
 * who draws what, friends and history. Pure state — it never touches the DOM or canvas.
 * Drawn sections are opaque `segment` handles supplied by the caller.
 *
 * The UI does not use this directly; it goes through a GameRepository
 * (see repository.js). data/local-repository.js wraps this engine.
 */
export function createGame({ me = ME, themes = THEMES, friends = ["Joe", "Sam", "Peter"] } = {}) {
  const state = {
    theme: 0,                       // index into themes
    secs: DEFAULT_SECONDS,          // drawing time per section
    friends: [...friends],
    players: [],                    // [me, ...picks] once the head is sent
    phase: 0,                       // 0 head · 1 body · 2 legs
    segs: [null, null, null],       // finished sections (opaque handles)
    sentOn: null,                   // date the head was sent to friends (null until then)
    past: [],                       // finished drawings { url, date, names }
  };

  const api = {
    state,
    me,
    theme: () => themes[state.theme],

    /** Begin a new game with the given theme (name) and per-section seconds. */
    startGame({ theme, seconds = DEFAULT_SECONDS } = {}) {
      const i = themes.findIndex(t => t.name === theme);
      state.theme = i >= 0 ? i : 0;
      state.secs = seconds;
      state.phase = 0; state.segs = [null, null, null]; state.players = [me]; state.sentOn = null;
    },

    /** The current turn. */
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
    /** Lock in the chain: me → picks[0] → picks[1]. Returns false unless exactly PICKS_REQUIRED friends are given. */
    confirmSend(picks) {
      if (picks.length !== PICKS_REQUIRED) return false;
      state.players = [me, ...picks];
      state.sentOn = formatDate();
      return true;
    },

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
