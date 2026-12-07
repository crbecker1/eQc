import { $, $$ } from "../dom.js";

/** Prototype only: any login button just continues to the splash screen. */
export function initLogin({ router }) {
  const go = () => router.go("s-splash");
  $("#loginBtn").onclick = go;
  $$("[data-login]").forEach(b => b.onclick = go);
}
