import { $ } from "../dom.js";
import { buildGallery, formatDate } from "../../core/gallery.js";
import { sampleFigureURL } from "../sample-figure.js";

/** The gallery's entries: the user's games (newest first), padded with seeded samples. Shared with the nav's counter. */
export const eqcList = async repo =>
  buildGallery(await repo.listMyGames(), () => ({ url: sampleFigureURL(), date: formatDate(), names: "Joe, Peter" }));

export function initEqcs({ repo, router }) {
  router.register("s-eqcs", {
    async onEnter() {
      $("#egrid").innerHTML = (await eqcList(repo)).map(p =>
        `<div class="ecard"><span>${p.date}</span><div class="fr" style="background-image:url(${p.url})"></div><span>${p.names}</span></div>`).join("");
    },
  });
}
