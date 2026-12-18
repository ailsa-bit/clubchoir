export type HarmonyGroup = "blue" | "pink";

/** Dec 17 learning order: odd weeks learn parts/harmony in Blue, even weeks in Pink. */
export const partsHarmonyGroupForWeek = (week: number): HarmonyGroup =>
  week % 2 === 1 ? "blue" : "pink";

export const melodyGroupForWeek = (week: number): HarmonyGroup =>
  partsHarmonyGroupForWeek(week) === "blue" ? "pink" : "blue";
