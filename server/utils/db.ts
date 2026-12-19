import { copyFileSync, existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { DatabaseSync } from "node:sqlite"; // built into Node 22.13+
import { toLevel } from "./items";
import { t } from "./site";
import { oldRecipeToSteps } from "./steps";

// One file, in the folder the server is started from
const file = join(process.cwd(), "tails.db");
export const db = new DatabaseSync(file);
db.exec("PRAGMA busy_timeout = 5000");

// all or nothing: if anything fails, the database is left as it was
export function transaction<T>(fn: () => T): T {
  db.exec("BEGIN IMMEDIATE");
  try {
    const result = fn();
    db.exec("COMMIT");
    return result;
  } catch (e) {
    db.exec("ROLLBACK");
    throw e;
  }
}

function readJson<T>(file: string): T[] {
  const path = join(process.cwd(), file);
  return existsSync(path) ? JSON.parse(readFileSync(path, "utf8")) : [];
}

// Each step runs once, in order. Never change a step that has been used – add a new one at the end.
const steps = [
  // 1: orders – and bring over the old orders.json and soldout.json (the files are not changed)
  () => {
    db.exec(`
      CREATE TABLE orders (
        id          INTEGER PRIMARY KEY AUTOINCREMENT,
        name        TEXT NOT NULL,
        status      TEXT NOT NULL CHECK (status IN ('open', 'done')),
        created_at  INTEGER NOT NULL,
        finished_at INTEGER
      );
      CREATE INDEX orders_status ON orders (status);

      CREATE TABLE order_items (
        id       INTEGER PRIMARY KEY,
        order_id INTEGER NOT NULL REFERENCES orders (id) ON DELETE CASCADE,
        drink    TEXT NOT NULL,
        alcohol  TEXT NOT NULL CHECK (alcohol IN ('none', 'single', 'double'))
      );
      CREATE INDEX order_items_order ON order_items (order_id);

      CREATE TABLE disabled_drinks (drink TEXT PRIMARY KEY);
    `);

    const addOrder = db.prepare("INSERT INTO orders (id, name, status, created_at, finished_at) VALUES (?, ?, ?, ?, ?)");
    const addItem = db.prepare("INSERT INTO order_items (order_id, drink, alcohol) VALUES (?, ?, ?)");
    for (const o of readJson<Order>("orders.json")) {
      addOrder.run(o.id, o.name, o.status, o.createdAt, o.finishedAt ?? null);
      for (const i of o.items) addItem.run(o.id, i.drink, toLevel(i.alcohol));
    }

    const disable = db.prepare("INSERT OR IGNORE INTO disabled_drinks (drink) VALUES (?)");
    for (const id of readJson<string>("soldout.json")) disable.run(id);
  },

  // 2: the menu (starts empty – add or import drinks in /admin/drinks) and settings
  () => {
    db.exec(`
      CREATE TABLE drinks (
        id               TEXT PRIMARY KEY,
        position         INTEGER NOT NULL,
        name             TEXT NOT NULL,
        description      TEXT NOT NULL,
        prep             TEXT,
        recipe           TEXT NOT NULL, -- JSON list
        top_up           TEXT,
        spirit           TEXT,          -- NULL = alcohol-free
        single_cl        REAL,
        double_cl        REAL,
        double_changes   TEXT,          -- JSON list
        alcohol_required INTEGER NOT NULL DEFAULT 0,
        disabled         INTEGER NOT NULL DEFAULT 0
      );
      CREATE TABLE settings (key TEXT PRIMARY KEY, value TEXT NOT NULL);
      DROP TABLE disabled_drinks;
    `);
  },

  // 3: the changes are for any alcohol now, not only a double
  () => db.exec("ALTER TABLE drinks RENAME COLUMN double_changes TO changes"),

  // 4: the menu tab a drink is under – the drinks already there start as cocktails
  () => db.exec("ALTER TABLE drinks ADD COLUMN category TEXT NOT NULL DEFAULT 'cocktails'"),

  // 5: the categories themselves, edited in /admin/drinks – drinks.category is the id of one of these
  () => db.exec(`
    CREATE TABLE categories (id TEXT PRIMARY KEY, position INTEGER NOT NULL, name TEXT NOT NULL);
    INSERT INTO categories (id, position, name)
    VALUES ('cocktails', 0, 'Cocktails'), ('alcohol', 1, '${t("categories.startAlcohol")}'), ('champagne', 2, 'Champagne');
  `),

  // 6: new recipes: the bar's own fields, steps in markdown and garnish. The old recipes are turned into markdown
  () => {
    db.exec(`
      CREATE TABLE fields (
        id       TEXT PRIMARY KEY,
        position INTEGER NOT NULL,
        name     TEXT NOT NULL,
        type     TEXT NOT NULL CHECK (type IN ('yesno', 'text'))
      );
      INSERT INTO fields (id, position, name, type) VALUES
        ('glass', 0, '${t("fields.startGlass")}', 'text'),
        ('ice', 1, '${t("fields.startIce")}', 'yesno'),
        ('tool', 2, '${t("fields.startTool")}', 'text'),
        ('strain', 3, '${t("fields.startStrain")}', 'text');

      ALTER TABLE drinks ADD COLUMN fields TEXT NOT NULL DEFAULT '{}'; -- JSON: field id → answer
      ALTER TABLE drinks ADD COLUMN steps TEXT NOT NULL DEFAULT '';    -- markdown
      ALTER TABLE drinks ADD COLUMN garnish TEXT;
    `);

    const old = db.prepare("SELECT id, prep, recipe, top_up FROM drinks").all() as unknown as
      { id: string; prep: string | null; recipe: string; top_up: string | null }[];
    const save = db.prepare("UPDATE drinks SET steps = ? WHERE id = ?");
    for (const d of old) save.run(oldRecipeToSteps({ prep: d.prep, recipe: JSON.parse(d.recipe), topUp: d.top_up }), d.id);

    db.exec(`
      ALTER TABLE drinks DROP COLUMN prep;
      ALTER TABLE drinks DROP COLUMN recipe;
      ALTER TABLE drinks DROP COLUMN top_up;
    `);
  },

  // 7: notes for the bartender, in markdown
  () => db.exec("CREATE TABLE notes (id INTEGER PRIMARY KEY, title TEXT NOT NULL, text TEXT NOT NULL)"),
];

const version = () => (db.prepare("PRAGMA user_version").get() as { user_version: number }).user_version;

// before a database with data in it is changed, keep a copy next to it: tails.db.v5.bak
if (version() > 0 && version() < steps.length) copyFileSync(file, `${file}.v${version()}.bak`);

transaction(() => {
  const user_version = version();
  for (const step of steps.slice(user_version)) step();
  db.exec(`PRAGMA user_version = ${Math.max(user_version, steps.length)}`);
});
