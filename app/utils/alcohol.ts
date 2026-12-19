export const ALCOHOL_CHOICE: Record<Level, string> = { none: "Ingen", single: "Enkelt", double: "Dobbelt" };
export const ALCOHOL_LABEL: Record<Level, string> = { none: "Uden alkohol", single: "Enkelt alkohol", double: "Dobbelt alkohol" };

export type AlcoholFilter = "all" | "with" | "without";

// a drink that can be made both ways is shown under both "Med alkohol" and "Uden alkohol"
export function matchesFilter(d: MenuDrink, filter: AlcoholFilter) {
  if (filter === "with") return d.alcoholLevels.length > 0;
  if (filter === "without") return !d.alcoholLevels.length || d.alcoholLevels.includes("none");
  return true;
}

// "Cosmopolitan med dobbelt alkohol" – drinks that are always alcohol-free are just "Mojito"
export function orderLabel(d: MenuDrink, alcohol: Level) {
  if (!d.alcoholLevels.length) return d.name;
  return `${d.name} ${{ none: "uden alkohol", single: "med alkohol", double: "med dobbelt alkohol" }[alcohol]}`;
}
