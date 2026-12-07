import { ICONS } from "./icons.js";

export const $ = (sel, root = document) => root.querySelector(sel);
export const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];

/** Fill every <i class="ic" data-i="name"> with its inline SVG. */
export const hydrateIcons = (root = document) => $$(".ic[data-i]", root).forEach(e => { e.innerHTML = ICONS[e.dataset.i] || ""; });

const LOGO = `<img src="assets/snail-logo.svg" alt=""><div class="wm"><b>eQc</b><span>Draw</span></div>`;
export const hydrateLogos = (root = document) => $$("[data-logo]", root).forEach(e => { e.innerHTML = LOGO; });

/** Mark exactly one button of a group as `.sel`. */
export const selectOne = (group, chosen) => group.forEach(b => b.classList.toggle("sel", b === chosen));
