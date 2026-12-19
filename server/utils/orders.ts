import { db, transaction } from "./db";

type Row = {
  id: number;
  name: string;
  status: Order["status"];
  created_at: number;
  finished_at: number | null;
  drink: string;
  alcohol: Level;
};

// oldest first. `where` is always fixed text from this file – values go in as ? parameters
function select(where = "", ...params: (string | number)[]): Order[] {
  const rows = db
    .prepare(`SELECT o.*, i.drink, i.alcohol FROM orders o JOIN order_items i ON i.order_id = o.id ${where} ORDER BY o.id, i.id`)
    .all(...params) as unknown as Row[];

  const orders = new Map<number, Order>();
  for (const r of rows) {
    const order = orders.get(r.id) ?? {
      id: r.id,
      name: r.name,
      items: [],
      status: r.status,
      createdAt: r.created_at,
      finishedAt: r.finished_at ?? undefined,
    };
    order.items.push({ drink: r.drink, alcohol: r.alcohol });
    orders.set(r.id, order);
  }
  return [...orders.values()];
}

export const allOrders = () => select();
export const openOrders = () => select("WHERE o.status = 'open'");
export const findOrder = (id: number) => select("WHERE o.id = ?", id)[0] ?? null;

export const overview = (): OrderOverview => ({
  open: openOrders(),
  done: select("WHERE o.id IN (SELECT id FROM orders WHERE status = 'done' ORDER BY id DESC LIMIT 15)").reverse(),
});

// --- live updates for the bar ---
type Listener = (data: OrderOverview) => void;
const listeners = new Set<Listener>();
export function onOrders(fn: Listener) {
  listeners.add(fn);
  return () => void listeners.delete(fn);
}
function changed() {
  const data = overview();
  for (const fn of listeners) fn(data);
}

export function addOrder(name: string, items: OrderItem[]): Order {
  const id = transaction(() => {
    const { lastInsertRowid } = db
      .prepare("INSERT INTO orders (name, status, created_at) VALUES (?, 'open', ?)")
      .run(name, Date.now());
    const addItem = db.prepare("INSERT INTO order_items (order_id, drink, alcohol) VALUES (?, ?, ?)");
    for (const i of items) addItem.run(lastInsertRowid, i.drink, i.alcohol);
    return Number(lastInsertRowid);
  });
  changed();
  return findOrder(id)!;
}

export function finishOrder(id: number) {
  // only open orders, so pressing twice keeps the first time (used to estimate the wait, see wait.ts)
  const { changes } = db
    .prepare("UPDATE orders SET status = 'done', finished_at = ? WHERE id = ? AND status = 'open'")
    .run(Date.now(), id);
  if (changes) changed();
  return findOrder(id);
}

// a new event: removes every order, and with them the logs and statistics. The next order is № 1. The menu is kept
export function clearOrders() {
  transaction(() => {
    db.exec("DELETE FROM orders");
    db.exec("DELETE FROM sqlite_sequence WHERE name = 'orders'"); // where AUTOINCREMENT remembers the last number
  });
  changed();
}

// a wrong order: removed completely, so it doesn't count in the logs, statistics or wait. Its items go with it (ON DELETE CASCADE)
export function cancelOrder(id: number) {
  const { changes } = db.prepare("DELETE FROM orders WHERE id = ? AND status = 'open'").run(id);
  if (changes) changed();
  return changes > 0;
}
