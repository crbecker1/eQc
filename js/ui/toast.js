import { $, $$ } from "./dom.js";

let timer;
export function toast(msg) {
  const t = $("#toast");
  t.textContent = msg; t.classList.add("on");
  clearTimeout(timer); timer = setTimeout(() => t.classList.remove("on"), 1800);
}

/** Buttons with data-toast="…" show that message (prototype stubs for unbuilt features). */
export const bindToastButtons = () => $$("[data-toast]").forEach(b => b.addEventListener("click", () => toast(b.dataset.toast)));
