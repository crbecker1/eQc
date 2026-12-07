import { $ } from "../dom.js";
import { friendRow } from "./friends-list.js";

export function initFriends({ game, router }) {
  router.register("s-friends", {
    onEnter() { $("#friendsList").innerHTML = game.state.friends.map(n => friendRow(n, game.pickIndex(n), true)).join(""); },
  });
}
