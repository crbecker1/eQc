import { $ } from "../dom.js";
import { canSend, togglePick } from "../../core/friends.js";
import { themeArt, themeTitle } from "../theme-art.js";
import { friendRow } from "./friends-list.js";

export function initSend({ repo, session, router }) {
  let friends = [], picks = [];     // picks = chosen names, in drawing order

  const render = () => {
    $("#friends").innerHTML = friends.map(f => friendRow(f.name, picks.indexOf(f.name), false)).join("");
    $("#sendBtn").disabled = !canSend(picks);
  };

  $("#friends").onclick = e => {
    const f = e.target.closest(".friend"); if (!f) return;
    picks = togglePick(picks, f.dataset.n); render();
  };
  const add = async () => {
    if (await repo.addFriend($("#addName").value)) $("#addName").value = "";
    friends = await repo.listFriends(); render();
  };
  $("#addBtn").onclick = add;
  $("#addName").addEventListener("keydown", e => { if (e.key === "Enter") add(); });
  $("#sendBtn").onclick = async () => {
    await repo.sendInvites(session.gameId, picks.map(n => friends.find(f => f.name === n)));
    router.go("s-pass");
  };

  router.register("s-send", {
    async onEnter() {
      picks = []; friends = await repo.listFriends(); render();
      const turn = await repo.getTurn(session.gameId);
      $("#sendArt").innerHTML = themeArt(turn.theme); $("#sendThName").innerHTML = themeTitle(turn.theme);
    },
  });
}
