export type AlcoholFilter = "all" | "with" | "without";

// a drink that can be made both ways is shown under both "with" and "without"
export function matchesFilter(d: MenuDrink, filter: AlcoholFilter) {
  if (filter === "with") return d.alcoholLevels.length > 0;
  if (filter === "without") return !d.alcoholLevels.length || d.alcoholLevels.includes("none");
  return true;
}