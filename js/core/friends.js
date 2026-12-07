import { MAX_NAME_LENGTH } from "./config.js";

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
