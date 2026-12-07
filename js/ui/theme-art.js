/** Theme artwork. Only Monster is designed in Figma; the rest are simple placeholders (see design.md → Known deviations). */
const SV = body => `<svg class="fig" viewBox="0 0 120 120" fill="none" stroke="#1a1a1a" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round">${body}</svg>`;
const ACC = { Monster: "#ff5a36", Robot: "#2a7de1", Alien: "#3fae49", Pirate: "#e5322d", Dragon: "#8e44c9" };

const ART = {
  Robot: c => SV(`<path d="M60 10v14"/><circle cx="60" cy="8" r="4" fill="${c}"/><rect x="24" y="24" width="72" height="66" rx="12" fill="${c}"/><rect x="38" y="42" width="16" height="16" fill="#fff"/><rect x="66" y="42" width="16" height="16" fill="#fff"/><path d="M40 76h40M48 70v12M60 70v12M72 70v12"/><path d="M14 52v22M106 52v22"/>`),
  Alien: c => SV(`<path d="M18 52C18 22 38 10 60 10s42 12 42 42c0 28-20 54-42 54S18 80 18 52z" fill="${c}"/><path d="M30 50c10-6 22-2 26 10-12 4-24 0-26-10zM90 50c-10-6-22-2-26 10 12 4 24 0 26-10z" fill="#1a1a1a"/><path d="M54 84h12"/><path d="M44 12L36 2M76 12l8-10"/>`),
  Pirate: c => SV(`<circle cx="60" cy="72" r="34" fill="#f7d9b5"/><path d="M22 50c0-30 76-30 76 0z" fill="${c}"/><path d="M12 50h96"/><circle cx="76" cy="68" r="8" fill="#1a1a1a"/><circle cx="46" cy="68" r="5" fill="#fff"/><path d="M42 90c12 8 24 8 36 0"/><path d="M68 62L98 44"/>`),
  Dragon: c => SV(`<path d="M30 36L22 8l22 16M90 36l8-28-22 16" fill="#fff"/><path d="M20 70c-6-30 14-46 40-46s46 16 40 46c-4 20-20 30-40 30S24 90 20 70z" fill="${c}"/><circle cx="44" cy="56" r="7" fill="#fff"/><circle cx="76" cy="56" r="7" fill="#fff"/><circle cx="45" cy="57" r="3" fill="#1a1a1a"/><circle cx="75" cy="57" r="3" fill="#1a1a1a"/><circle cx="52" cy="82" r="3" fill="#1a1a1a"/><circle cx="68" cy="82" r="3" fill="#1a1a1a"/>`),
};

/** HTML for a theme's artwork. */
export const themeArt = name => (ART[name] ? ART[name](ACC[name]) : `<img src="assets/monster.svg" alt="">`);   // Monster comes straight from Figma
/** Two-line card title: "Exquisite<br>Monster". */
export const themeTitle = name => `Exquisite<br>${name}`;
