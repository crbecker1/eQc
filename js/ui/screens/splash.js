import { $ } from "../dom.js";

export function initSplash({ router }) {
  $("#startBtn").onclick = () => router.go("s-theme");
}
