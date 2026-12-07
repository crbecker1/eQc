import { $ } from "../dom.js";
import { buildGallery, formatDate } from "../../core/gallery.js";
import { sampleFigureURL } from "../sample-figure.js";

/** The gallery's entries (real drawings, padded with seeded samples). Shared with the nav's counter. */
export const eqcList = game => buildGallery(game.state.past, () => ({ url: sampleFigureURL(), date: formatDate(), names: "Joe, Peter" }));

export function initEqcs({ game, router }) {
  router.register("s-eqcs", {
    onEnter() {
      $("#egrid").innerHTML = eqcList(game).map(p =>
        `<div class="ecard"><span>${p.date}</span><div class="fr" style="background-image:url(${p.url})"></div><span>${p.names}</span></div>`).join("");
    },
  });
}
