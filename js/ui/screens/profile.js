import { $ } from "../dom.js";

/** Prototype only: nothing is saved. The avatar mirrors the first letter of the name. */
export function initProfile() {
  $("#pName").addEventListener("input", e => { $("#profAv").textContent = (e.target.value.trim()[0] || "C").toUpperCase(); });
}
