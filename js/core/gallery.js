import { GALLERY_SIZE } from "./config.js";

export const formatDate = (d = new Date()) => d.toLocaleDateString("en-US");

/**
 * Entries for My eQc's: real finished drawings first (newest first), padded with
 * `makeFiller()` entries up to `size`. Filler entries carry `sample: true`.
 */
export function buildGallery(past, makeFiller, size = GALLERY_SIZE) {
  const items = past.slice(0, size);
  while (items.length < size) items.push({ ...makeFiller(), sample: true });
  return items;
}

/** Only genuine drawings (no filler) — used by the pass-screen ovals. */
export const realEntries = past => past.filter(p => !p.sample);
