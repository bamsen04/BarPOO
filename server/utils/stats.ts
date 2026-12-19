import { levelsFor } from "./items";
import { allDrinks } from "./menu";

const hourOf = (t: number) =>
  Number(new Intl.DateTimeFormat("en-GB", { hour: "2-digit", hourCycle: "h23", timeZone: "Europe/Copenhagen" }).format(t));
const pad = (n: number) => String(n).padStart(2, "0");

// everything the /admin/statics page shows, calculated from all orders (open + done)
export function getStats(orders: Order[]) {
  const items = orders.flatMap((o) => o.items);

  const drinks = allDrinks().map((d) => {
    const mine = items.filter((i) => i.drink === d.id);
    const count = (l: Level) => mine.filter((i) => i.alcohol === l).length;
    return {
      name: d.name,
      description: d.description,
      total: mine.length,
      hasAlcohol: levelsFor(d).length > 0,
      none: count("none"),
      single: count("single"),
      double: count("double"),
    };
  });

  const withAlcohol = items.filter((i) => i.alcohol !== "none").length;

  // busiest hour of the day, e.g. "21–22"
  const hours = new Map<number, number>();
  for (const o of orders) hours.set(hourOf(o.createdAt), (hours.get(hourOf(o.createdAt)) ?? 0) + 1);
  const busiest = [...hours].sort((a, b) => b[1] - a[1])[0];

  return {
    total: orders.length,
    open: orders.filter((o) => o.status === "open").length,
    guests: new Set(orders.map((o) => o.name.trim().toLowerCase())).size,
    withAlcohol,
    alcoholPct: items.length ? Math.round((withAlcohol / items.length) * 100) : 0,
    busiest: busiest ? { label: `${pad(busiest[0])}–${pad((busiest[0] + 1) % 24)}`, count: busiest[1] } : null,
    max: Math.max(1, ...drinks.map((d) => d.total)),
    ordered: drinks.filter((d) => d.total > 0).sort((a, b) => b.total - a.total),
    notOrdered: drinks.filter((d) => d.total === 0),
  };
}
