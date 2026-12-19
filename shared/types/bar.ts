// Types only – Nuxt makes these available everywhere without imports.

export type Lang = "en" | "da";
export type Site = { lang: Lang; title: string; banner: boolean }; // from .env; banner = there is a banner to show

export type Level = "none" | "single" | "double";

export type Alcohol = {
  spirit: string; // what the bartender adds
  single: number; // cl for a single
  double?: number; // cl for a double – leave out if a double isn't offered
  changes?: string[]; // what to change in the recipe when it's made with alcohol (single or double)
  required?: boolean; // true = cannot be made without alcohol
};

export type Category = { id: string; name: string }; // a tab on the menu, edited in /admin/drinks

// the full drink, with recipe – only sent to the bar
export type Drink = {
  id: string;
  name: string;
  description: string;
  category: string; // id of a Category
  fields: RecipeFieldValues;
  steps: string; // markdown
  garnish?: string;
  alcohol?: Alcohol;
};

// the bar's own fields on every recipe, e.g. "Glass" (text) or "Ice" (yes/no), edited in /admin/drinks
export type RecipeField = { id: string; name: string; type: "yesno" | "text" };
export type RecipeFieldValues = Record<string, string | boolean>; // field id → answer, left out when not filled in

export type NoteInput = { title: string; text: string }; // text is markdown
export type Note = NoteInput & { id: number };

export type BarDrink = Drink & { disabled: boolean }; // disabled = turned off in /admin/drinks
export type DrinkInput = Omit<Drink, "id">; // the form in /admin/drinks
export type MenuFile = { categories: Category[]; fields: RecipeField[]; drinks: BarDrink[] }; // the exported JSON file

export type BarStatus = { open: boolean }; // is the bar taking orders?

// what guests get from /api/drinks
export type MenuDrink = {
  id: string;
  name: string;
  description: string;
  category: string; // id of a Category
  alcoholLevels: Level[];
  disabled: boolean; // can't be made right now
};

export type OrderItem = { drink: string; alcohol: Level };

export type Order = {
  id: number;
  name: string;
  items: OrderItem[];
  status: "open" | "done";
  createdAt: number;
  finishedAt?: number; // missing on older orders
};

// estimated wait: whole minutes (0 = any moment now) and how many orders are in front
export type Wait = { minutes: number; ahead: number };

// one guest in /api/admin/logs, with everything they've ordered (oldest first)
export type GuestLog = {
  name: string;
  total: number;
  withAlcohol: number;
  drinks: { orderId: number; drink: string; alcohol: Level; time: string; open: boolean }[];
};

// what the bar gets from /api/admin/events
export type OrderOverview = { open: Order[]; done: Order[] };
