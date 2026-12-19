import { allCategories } from "./categories";
import { db, transaction } from "./db";
import { allFields, importFields } from "./fields";
import { addDrink, allDrinks, checkDrink, findDrink, setDisabled, updateDrink } from "./menu";

// The whole menu as one JSON file, from the export button in /admin/drinks
export const exportMenu = (): MenuFile => ({ categories: allCategories(), fields: allFields(), drinks: allDrinks() });

// Drinks already on the menu (same id) are updated and the rest are added last. Nothing is deleted.
// All or nothing: one bad drink and the menu is left as it was.
export function importMenu(file: any) {
  const bad = (error: string) => createError({ statusCode: 400, statusMessage: "Invalid menu file", data: { error } });
  if (!Array.isArray(file?.drinks) || !file.drinks.length) throw bad(t("edit.noDrinks"));

  return transaction(() => {
    const categories = importCategories(Array.isArray(file.categories) ? file.categories : []);
    const fieldIds = importFields(Array.isArray(file.fields) ? file.fields : []);
    const ownFields = (values: any) => Object.fromEntries(Object.entries(values ?? {}).map(([id, v]) => [fieldIds.get(id) ?? id, v]));
    const result = { added: 0, updated: 0 };

    file.drinks.forEach((d: any, i: number) => {
      const drink = checkDrink(
        { ...d, category: categories.get(d?.category) ?? d?.category, fields: ownFields(d?.fields) },
        `${String(d?.name ?? "").trim().slice(0, 60) || t("invalid.drinkNumber", { n: i + 1 })}: `,
      );
      // the id is used in web addresses, so anything odd gets a new one
      let id: string | undefined = typeof d.id === "string" && /^[a-z0-9-]{1,150}$/.test(d.id) ? d.id : undefined;
      if (id && findDrink(id)) {
        updateDrink(id, drink);
        result.updated++;
      } else {
        id = addDrink(drink, id).id;
        result.added++;
      }
      if (typeof d.disabled === "boolean") setDisabled(id, d.disabled);
    });
    return result;
  });
}

// Adds the categories that are missing. Returns category id in the file → category id here,
// as the same category can have another id if the file comes from another bar.
function importCategories(list: any[]) {
  const current = allCategories();
  const ids = new Map<unknown, string>();
  const add = db.prepare("INSERT INTO categories (id, position, name) VALUES (?, (SELECT COALESCE(MAX(position), -1) + 1 FROM categories), ?)");

  for (const c of list) {
    const name = String(c?.name ?? "").trim().slice(0, 30);
    if (typeof c?.id !== "string" || !c.id || !name) continue; // a drink that uses it is rejected later
    let match = current.find((x) => x.id === c.id) ?? current.find((x) => x.name.toLowerCase() === name.toLowerCase());
    if (!match) {
      match = { id: c.id, name };
      add.run(match.id, match.name);
      current.push(match);
    }
    ids.set(c.id, match.id);
  }
  return ids;
}
