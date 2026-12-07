import { $ } from "../dom.js";
import { themeArt, themeTitle } from "../theme-art.js";
import { friendRow } from "./friends-list.js";

export function initSend({ game, router }) {
  const renderFriends = () => {
    $("#friends").innerHTML = game.state.friends.map(n => friendRow(n, game.pickIndex(n), false)).join("");
    $("#sendBtn").disabled = !game.canSend();
  };

  $("#friends").onclick = e => {
    const f = e.target.closest(".friend"); if (!f) return;
    game.togglePick(f.dataset.n); renderFriends();
  };
  const add = () => {
    if (game.addFriend($("#addName").value)) $("#addName").value = "";
    renderFriends();
  };
  $("#addBtn").onclick = add;
  $("#addName").addEventListener("keydown", e => { if (e.key === "Enter") add(); });
  $("#sendBtn").onclick = () => { if (game.confirmSend()) { game.advance(); router.go("s-pass"); } };

  router.register("s-send", {
    onEnter() {
      const name = game.theme().name;
      game.resetPicks(); renderFriends();
      $("#sendArt").innerHTML = themeArt(name); $("#sendThName").innerHTML = themeTitle(name);
    },
  });
}
