import { createGame } from "../core/game.js";
import { assertRepository } from "../core/repository.js";

/**
 * Single-device GameRepository: one in-memory game, all three players share the screen.
 * Image work (cropping the strip, stitching the final PNG) is injected so this module has
 * no DOM dependency and can be tested in Node:
 *
 *   imaging.strip(section)    → the bottom edge of a section (2×HINT tall)
 *   imaging.stitch(sections)  → data URL of the three sections stitched together
 */
export function createLocalRepository({ imaging, gameOptions } = {}) {
  const game = createGame(gameOptions);
  const finals = new Map();           // gameId → history entry
  let counter = 0, currentId = null;

  const guard = gameId => { if (gameId !== currentId) throw new Error(`Unknown game ${gameId} (local mode plays one game at a time)`); };

  const repo = {
    mode: "local",
    game,                             // exposed for debugging / tests only

    async listFriends() { return game.state.friends.map(name => ({ name })); },

    async addFriend(raw) {
      const name = game.addFriend(raw);
      return name ? { name } : null;
    },

    async createGame({ theme, seconds }) {
      game.startGame({ theme, seconds });
      currentId = `local-${++counter}`;
      return { gameId: currentId };
    },

    async getTurn(gameId) {
      guard(gameId);
      const t = game.turn();
      return {
        ...t,
        theme: game.theme().name,
        seconds: game.state.secs,
        sentOn: game.state.sentOn,
        strip: t.isFirst ? null : imaging.strip(game.previousSegment()),
      };
    },

    async submitSection(gameId, section) {
      guard(gameId);
      const next = game.submitSegment(section);
      if (next === "pass") game.advance();                 // body → legs: hand straight over
      if (next === "reveal") {
        const entry = game.saveDrawing(imaging.stitch(game.state.segs));
        finals.set(gameId, { ...entry, credits: game.credits() });
      }
      return { next };
    },

    async sendInvites(gameId, invites) {
      guard(gameId);
      if (!game.confirmSend(invites.map(i => i.name))) throw new Error("Pick exactly two friends");
      game.advance();                                      // head → body
    },

    async quitGame(gameId) {
      guard(gameId);
      currentId = null;                                    // drops the waiting entry; the next createGame resets the engine
    },

    async getReveal(gameId) {
      const f = finals.get(gameId);
      if (!f) throw new Error("This drawing isn't finished yet");
      return { url: f.url, credits: f.credits };
    },

    async listMyGames() {
      const done = game.state.past.map(p => ({ gameId: undefined, url: p.url, date: p.date, names: p.names, status: "complete" }));
      // A game that has been sent but isn't finished yet waits in the list for the drawing to come back.
      const { sentOn, players, phase } = game.state;
      if (currentId && sentOn && !finals.has(currentId)) {
        done.unshift({ gameId: currentId, url: null, date: sentOn, sentTo: players.slice(1).join(", "), waitingOn: players[phase], names: players.join(", "), status: "drawing" });
      }
      return done;
    },
  };
  return assertRepository(repo);
}
