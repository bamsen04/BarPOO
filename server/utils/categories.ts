import { db, transaction } from "./db";

export const allCategories = () =>
  db.prepare("SELECT id, name FROM categories ORDER BY position").all() as unknown as Category[];

// Saves the whole list: new order, new names, added ones (no id yet) and removed ones (left out)
export function saveCategories(input: { id?: string; name: string }[]) {
  transaction(() => {
    const current = allCategories();
    const unused = new Map(current.map((c) => [c.id, c])); // what is left at the end has been removed
    const next = input.map(({ id, name }) => ({
      id: id && unused.delete(id) ? id : crypto.randomUUID(), // the id never changes, so a rename keeps its drinks
      name,
    }));

    for (const c of unused.values()) {
      if (db.prepare("SELECT 1 FROM drinks WHERE category = ? LIMIT 1").get(c.id))
        throw createError({
          statusCode: 409,
          statusMessage: "Category has drinks",
          data: { error: `Der er drinks i "${c.name}". Flyt dem til en anden kategori først.` },
        });
    }

    db.exec("DELETE FROM categories");
    const add = db.prepare("INSERT INTO categories (id, position, name) VALUES (?, ?, ?)");
    next.forEach((c, i) => add.run(c.id, i, c.name));
  });
  return allCategories();
}
