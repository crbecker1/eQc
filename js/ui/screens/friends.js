import { $ } from "../dom.js";
import { friendRow } from "./friends-list.js";

export function initFriends({ repo, router }) {
  router.register("s-friends", {
    async onEnter() { $("#friendsList").innerHTML = (await repo.listFriends()).map(f => friendRow(f.name, -1, true)).join(""); },
  });
}
