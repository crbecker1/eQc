import { MAX_NAME_LENGTH, PICKS_REQUIRED } from "./config.js";

/**
 * Turn whatever the user typed into a display name.
 * An email contributes only the part before the "@"; the first letter is capitalised.
 * Returns "" when nothing usable was typed.
 */
export function normalizeFriendName(raw) {
  let v = String(raw ?? "").trim();
  if (v.includes("@")) v = v.split("@")[0];
  return v ? v.charAt(0).toUpperCase() + v.slice(1, MAX_NAME_LENGTH) : "";
}

/** If the user typed an email, return it (lower-cased); otherwise "". Used to address invites. */
export function extractEmail(raw) {
  const v = String(raw ?? "").trim().toLowerCase();
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v) ? v : "";
}

/**
 * Select/deselect a friend for the drawing chain. Returns a new list;
 * at most PICKS_REQUIRED names, and list order is drawing order.
 */
export function togglePick(picks, name) {
  if (picks.includes(name)) return picks.filter(n => n !== name);
  return picks.length < PICKS_REQUIRED ? [...picks, name] : picks;
}

export const canSend = picks => picks.length === PICKS_REQUIRED;
