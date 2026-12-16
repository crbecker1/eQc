/**
 * GameRepository — the seam between the UI and wherever game state lives.
 *
 * The UI only ever talks to a repository, never to game state directly. Two implementations:
 *   data/local-repository.js     one device, in memory (pass-the-iPad; also the offline demo)
 *   data/supabase-repository.js  remote play (planned — see docs/backend-design.md)
 *
 * All methods are async so a remote implementation can drop in without UI changes.
 *
 * @typedef {Object} Turn
 * @property {number}  phase      0 head · 1 body · 2 legs
 * @property {string}  part       "head" | "body" | "legs"
 * @property {string}  label      e.g. "BODY 2/3"
 * @property {string}  player     who is drawing now
 * @property {?string} previous   who drew the previous section (null on the first turn)
 * @property {boolean} isFirst
 * @property {boolean} isLast
 * @property {string}  line       the brief for this part, e.g. "a monster head — eyes, teeth, horns"
 * @property {string}  theme      theme name
 * @property {number}  seconds    drawing time for this section
 * @property {?string} sentOn     date the head was sent to friends (null before sending)
 * @property {*}       strip      ONLY the bottom edge of the previous section (null on the first turn).
 *                                A CanvasImageSource whose height is 2×HINT; never the full drawing.
 *
 * @typedef {Object} Friend       { name: string, email?: string }
 * @typedef {Object} GameSummary  { gameId: string, url: ?string, date: string, names: string, status: "complete"|"drawing" }
 *                                 A "drawing" game has no url yet; `date` is when it was sent, `sentTo` the friends it was sent to, `waitingOn` who has it now.
 * @typedef {Object} Reveal       { url: string, credits: {part:string, player:string}[] }
 *
 * @typedef {Object} GameRepository
 * @property {() => Promise<Friend[]>} listFriends
 * @property {(raw: string) => Promise<?Friend>} addFriend              name or email; null if empty/duplicate
 * @property {(opts: {theme:string, seconds:number}) => Promise<{gameId:string}>} createGame
 * @property {(gameId:string) => Promise<Turn>} getTurn                 the turn that is currently being played
 * @property {(gameId:string, section:*) => Promise<{next:"send"|"pass"|"reveal"}>} submitSection
 * @property {(gameId:string, invites:Friend[]) => Promise<void>} sendInvites   exactly PICKS_REQUIRED, in drawing order
 * @property {(gameId:string) => Promise<void>} quitGame               abandon an unfinished game; it leaves listMyGames
 * @property {(gameId:string) => Promise<Reveal>} getReveal             only once the game is complete
 * @property {() => Promise<GameSummary[]>} listMyGames                 newest first
 */

export const REPOSITORY_METHODS = ["listFriends", "addFriend", "createGame", "getTurn", "submitSection", "sendInvites", "quitGame", "getReveal", "listMyGames"];

/** Throws if `repo` is missing part of the contract. Cheap guard for new implementations. */
export function assertRepository(repo) {
  const missing = REPOSITORY_METHODS.filter(m => typeof repo?.[m] !== "function");
  if (missing.length) throw new Error(`Repository is missing: ${missing.join(", ")}`);
  return repo;
}
