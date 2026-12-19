import type { H3Event } from "h3";
import { allCategories } from "./categories";
import { db, transaction } from "./db";

type Row = {
  id: string;
  name: string;
  description: string;
  prep: string | null;
  recipe: string;
  top_up: string | null;
  spirit: string | null;
  single_cl: number | null;
  double_cl: number | null;
  changes: string | null;
  alcohol_required: number;
  category: string;
  disabled: number;
};

const toDrink = (r: Row): BarDrink => ({
  id: r.id,
  name: r.name,
  description: r.description,
  category: r.category,
  prep: r.prep ?? undefined,
  recipe: JSON.parse(r.recipe),
  topUp: r.top_up ?? undefined,
  alcohol: r.spirit === null ? undefined : {
    spirit: r.spirit,
    single: r.single_cl!,
    double: r.double_cl ?? undefined,
    changes: r.changes ? JSON.parse(r.changes) : undefined,
    required: r.alcohol_required === 1,
  },
  disabled: r.disabled === 1,
});

export const allDrinks = () =>
  (db.prepare("SELECT * FROM drinks ORDER BY position, name").all() as unknown as Row[]).map(toDrink);

export function findDrink(id: string) {
  const row = db.prepare("SELECT * FROM drinks WHERE id = ?").get(id) as unknown as Row | undefined;
  return row ? toDrink(row) : null;
}

// the columns shared by adding and editing, in the same order as in the SQL below
const values = (d: DrinkInput) => [
  d.name, d.description, d.prep ?? null, JSON.stringify(d.recipe), d.topUp ?? null,
  d.alcohol?.spirit ?? null, d.alcohol?.single ?? null, d.alcohol?.double ?? null,
  d.alcohol?.changes?.length ? JSON.stringify(d.alcohol.changes) : null,
  d.alcohol?.required ? 1 : 0, d.category,
];

// "Rødgrød Fizz" → "roedgroed-fizz"; the id never changes, so old orders still match after a rename
function newId(name: string) {
  const base = name.toLowerCase()
    .replace(/æ/g, "ae").replace(/ø/g, "oe").replace(/å/g, "aa")
    .normalize("NFD").replace(/[̀-ͯ]/g, "")
    .replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || "drink";
  let id = base;
  for (let n = 2; findDrink(id); n++) id = `${base}-${n}`;
  return id;
}

export function addDrink(d: DrinkInput, id = newId(d.name)) {
  db.prepare(`
    INSERT INTO drinks (name, description, prep, recipe, top_up, spirit, single_cl, double_cl, changes, alcohol_required, category, id, position)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, (SELECT COALESCE(MAX(position), -1) + 1 FROM drinks))
  `).run(...values(d), id);
  return findDrink(id)!;
}

export function updateDrink(id: string, d: DrinkInput) {
  db.prepare(`
    UPDATE drinks SET name = ?, description = ?, prep = ?, recipe = ?, top_up = ?, spirit = ?,
      single_cl = ?, double_cl = ?, changes = ?, alcohol_required = ?, category = ?
    WHERE id = ?
  `).run(...values(d), id);
  return findDrink(id);
}

export const deleteDrink = (id: string) => void db.prepare("DELETE FROM drinks WHERE id = ?").run(id);

export const setDisabled = (id: string, off: boolean) =>
  void db.prepare("UPDATE drinks SET disabled = ? WHERE id = ?").run(off ? 1 : 0, id);

// put the menu in the order of these ids
export function reorderDrinks(ids: string[]) {
  const move = db.prepare("UPDATE drinks SET position = ? WHERE id = ?");
  transaction(() => ids.forEach((id, i) => move.run(i, id)));
}

// reads and checks the form from /admin/drinks
export const readDrink = async (event: H3Event) => checkDrink(await readBody<any>(event).catch(() => null));

// `where` goes in front of the error, to tell which drink in an imported file is wrong
export function checkDrink(body: any, where = ""): DrinkInput {
  const bad = (error: string) => createError({ statusCode: 400, statusMessage: "Invalid drink", data: { error: where + error } });
  const text = (v: unknown, max = 200) => String(v ?? "").trim().slice(0, max);
  const lines = (v: unknown) => (Array.isArray(v) ? v.map((x) => text(x)).filter(Boolean) : []);
  const cl = (v: unknown) => (typeof v === "number" && v > 0 && v <= 50 ? v : undefined);

  const name = text(body?.name, 60);
  const recipe = lines(body?.recipe);
  if (!name) throw bad("Drinken skal have et navn.");
  if (!recipe.length) throw bad("Opskriften skal have mindst én linje.");
  if (!allCategories().some((c) => c.id === body.category)) throw bad("Vælg en kategori.");

  const drink: DrinkInput = {
    name,
    description: text(body.description),
    category: body.category,
    prep: text(body.prep) || undefined,
    recipe,
    topUp: text(body.topUp) || undefined,
  };
  if (body.alcohol) {
    const spirit = text(body.alcohol.spirit, 60);
    const single = cl(body.alcohol.single);
    if (!spirit || !single) throw bad("Skriv både spiritus og antal cl for en enkelt.");
    drink.alcohol = {
      spirit,
      single,
      double: cl(body.alcohol.double),
      changes: lines(body.alcohol.changes),
      required: body.alcohol.required === true,
    };
  }
  return drink;
}
