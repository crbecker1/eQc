/**
 * Game constants. No DOM, no side effects — safe to import from Node tests.
 * Anything a designer might tweak (palette, tool sizes, drawing times) lives here.
 */

/** Placeholder name for the first player until real accounts exist. */
export const ME = "Alex";

/** Logical drawing-pad size in px, and the height of the overlap strip handed to the next player. */
export const PAD = { W: 760, H: 500, HINT: 56 };

/** Figma's draw screen shows 1:30 until a time is picked on the theme card. */
export const DEFAULT_SECONDS = 180;

/** The three turns of a game, in order. */
export const PARTS = ["head", "body", "legs"];

/** Selectable drawing times: [seconds, label]. */
export const TIMES = [[180, "3 min"], [300, "5 min"], [480, "8 min"]];

/** Timer turns red at or below this many seconds. */
export const LOW_TIME_SECONDS = 10;

/** How many friends must be picked to start (body artist + legs artist). */
export const PICKS_REQUIRED = 2;
export const MAX_NAME_LENGTH = 14;

/** Number of cards shown on My eQc's. */
export const GALLERY_SIZE = 12;

/** 19-colour palette from the Figma file (index 0 is the default ink). */
export const PALETTE = [
  "#1a1a1a", "#e5322d", "#3fae49", "#fd0074", "#838383", "#f76b15", "#0d9b8a", "#8e44c9", "#cecece", "#ff9a1f",
  "#3358d4", "#fd0074", "#f0f0f0", "#ffdc00", "#2a7de1", "#ff6fb1", "#fcfcfc", "#fffab8", "#8ec8f6",
];

/** Stroke width in px per tool: [small, large]. */
export const WIDTH = { pen: [2, 5], marker: [8, 16], brush: [14, 28], eraser: [20, 56] };

/** Seconds after the last Apple Pencil contact during which finger touches are ignored (palm rejection). */
export const PALM_REJECT_MS = 4000;

/** Themes in ROYGBIV order; `color` is the category colour used for the artwork and the carousel dots. */
export const THEMES = [
  { name: "Monster",   color: "#e5322d", lines: ["a monster head — eyes, teeth, horns", "a monster body — claws, fur, spikes", "monster legs — hooves, tentacles, feet"] },
  { name: "Pirate",    color: "#ff8a1f", lines: ["a pirate head — hat, eye patch, beard", "a pirate body — hook hand, sash, parrot", "pirate legs — peg leg, boots, a barrel"] },
  { name: "Submarine", color: "#ffd21f", lines: ["a submarine front — periscope, portholes, a bow", "a submarine middle — hatches, pipes, a crew", "submarine bottom — propeller, fins, a hull"] },
  { name: "Alien",     color: "#3fae49", lines: ["an alien head — too many eyes, a glowing dome", "an alien body — gills, extra arms, slime", "alien legs — tentacles, hover jets, claws"] },
  { name: "Robot",     color: "#2a7de1", lines: ["a robot head — antenna, dials, a screen face", "a robot body — buttons, pipes, arms", "robot legs — wheels, springs, treads"] },
  { name: "Airplane",  color: "#4b3fb8", lines: ["an airplane nose — cockpit, propeller, a grin", "an airplane body — wings, windows, engines", "airplane tail — fins, wheels, jet trails"] },
  { name: "Dragon",    color: "#8e44c9", lines: ["a dragon head — horns, nostrils, a flame", "a dragon body — wings, scales, a belly", "dragon legs — talons and a spiky tail"] },
];
