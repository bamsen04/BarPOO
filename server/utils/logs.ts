import { allDrinks } from "./menu";

// "12/12 at 21:25"
const part = new Intl.DateTimeFormat("en-GB", {
  day: "numeric", month: "numeric", hour: "2-digit", minute: "2-digit", hourCycle: "h23", timeZone: "Europe/Copenhagen",
});
function timeOf(time: number) {
  const p = Object.fromEntries(part.formatToParts(time).map((x) => [x.type, x.value]));
  return t("logs.time", { day: Number(p.day), month: Number(p.month), time: `${p.hour}:${p.minute}` });
}

// everyone who has ordered and what they had, most drinks first
export function getLogs(orders: Order[]): GuestLog[] {
  const names = new Map(allDrinks().map((d) => [d.id, d.name]));
  const guests = new Map<string, GuestLog>();
  for (const o of orders) {
    const key = o.name.trim().toLowerCase(); // "Anna" and "anna " are the same guest
    const guest = guests.get(key) ?? { name: o.name.trim(), total: 0, withAlcohol: 0, drinks: [] };
    guests.set(key, guest);
    for (const i of o.items) {
      guest.total++;
      if (i.alcohol !== "none") guest.withAlcohol++;
      guest.drinks.push({
        orderId: o.id,
        drink: names.get(i.drink) ?? nameFromId(i.drink),
        alcohol: i.alcohol,
        time: timeOf(o.createdAt),
        open: o.status === "open",
      });
    }
  }
  return [...guests.values()].sort((a, b) => b.total - a.total || a.name.localeCompare(b.name, site.lang));
}
