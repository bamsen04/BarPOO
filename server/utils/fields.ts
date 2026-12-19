import { db, transaction } from "./db";

// The bar's own recipe fields, shared by all drinks: "Glass" (text), "Ice" (yes/no) …
export const allFields = () =>
  db.prepare("SELECT id, name, type FROM fields ORDER BY position").all() as unknown as RecipeField[];

const insert = (f: RecipeField, position: number) =>
  void db.prepare("INSERT INTO fields (id, position, name, type) VALUES (?, ?, ?, ?)").run(f.id, position, f.name, f.type);

// Saves the whole list: new order, new names, added ones (no id yet) and removed ones (left out).
// What the drinks say in a removed field is no longer shown, and goes away when the drink is saved.
export function saveFields(input: { id?: string; name: string; type: RecipeField["type"] }[]) {
  transaction(() => {
    const unused = new Map(allFields().map((f) => [f.id, f]));
    const next = input.map(({ id, name, type }) => {
      const old = id ? unused.get(id) : undefined;
      if (!old) return { id: crypto.randomUUID(), name, type };
      unused.delete(old.id);
      return { ...old, name }; // the type can't change, as the drinks' answers depend on it
    });
    db.exec("DELETE FROM fields");
    next.forEach(insert);
  });
  return allFields();
}

// Adds the fields that are missing. Returns field id in the file → field id here (see importCategories)
export function importFields(list: any[]) {
  const current = allFields();
  const ids = new Map<string, string>();
  for (const f of list) {
    const name = String(f?.name ?? "").trim().slice(0, 30);
    if (typeof f?.id !== "string" || !f.id || !name || (f.type !== "yesno" && f.type !== "text")) continue;
    const same = current.filter((x) => x.type === f.type);
    let match = same.find((x) => x.id === f.id) ?? same.find((x) => x.name.toLowerCase() === name.toLowerCase());
    if (!match) {
      match = { id: current.some((x) => x.id === f.id) ? crypto.randomUUID() : f.id, name, type: f.type } as RecipeField;
      insert(match, current.length);
      current.push(match);
    }
    ids.set(f.id, match.id);
  }
  return ids;
}

// keeps the answers that fit the fields: true/false for yes/no, and text that isn't empty
export function checkFields(values: any): RecipeFieldValues {
  const result: RecipeFieldValues = {};
  for (const f of allFields()) {
    const v = values?.[f.id];
    if (f.type === "yesno" && typeof v === "boolean") result[f.id] = v;
    if (f.type === "text" && typeof v === "string" && v.trim()) result[f.id] = v.trim().slice(0, 60);
  }
  return result;
}
