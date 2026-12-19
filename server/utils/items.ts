// which alcohol choices a guest gets for a drink (empty = no alcohol option at all)
export function levelsFor(d: Pick<Drink, "alcohol">): Level[] {
  if (!d.alcohol) return [];
  const levels: Level[] = d.alcohol.required ? [] : ["none"];
  levels.push("single");
  if (d.alcohol.double) levels.push("double");
  return levels;
}

// the oldest orders stored alcohol as true/false
export const toLevel = (v: unknown): Level =>
  v === "double" ? "double" : v === "single" || v === true ? "single" : "none";

// make sure the chosen alcohol level is one this drink actually offers
export function allowedLevel(d: Drink, alcohol: unknown): Level {
  const want = toLevel(alcohol);
  const levels = levelsFor(d);
  if (!levels.length) return "none";
  if (levels.includes(want)) return want;
  // no double → single; alcohol required but "none" asked for → first choice
  return want === "double" ? "single" : levels[0]!;
}
