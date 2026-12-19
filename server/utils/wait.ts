import { allOrders } from "./orders";

const MIN = 60_000;
const DEFAULT_PACE = 3 * MIN; // per drink, until the bar has finished some
const FASTEST = 1 * MIN;
const SLOWEST = 10 * MIN;

const finished = (orders: Order[]) =>
  orders.filter((o) => o.finishedAt !== undefined).sort((a, b) => a.finishedAt! - b.finishedAt!);

// typical time the bar spends on one drink: the median of the last 10
function pace(done: Order[]) {
  const times = done
    // work on a drink starts when it's ordered, or when the one before it was finished
    .map((o, i) => o.finishedAt! - Math.max(o.createdAt, done[i - 1]?.finishedAt ?? 0))
    .slice(-10)
    .sort((a, b) => a - b);
  if (!times.length) return DEFAULT_PACE;
  const mid = Math.floor(times.length / 2);
  const median = times.length % 2 ? times[mid]! : (times[mid - 1]! + times[mid]!) / 2;
  return Math.min(SLOWEST, Math.max(FASTEST, median));
}

// the wait for an open order – or, without an id, for someone ordering right now
export function estimateWait(orderId?: number): Wait {
  const orders = allOrders();
  const open = orders.filter((o) => o.status === "open");
  const ahead = orderId === undefined ? open.length : open.findIndex((o) => o.id === orderId);
  if (ahead < 0) return { minutes: 0, ahead: 0 }; // already done

  const done = finished(orders);
  const perDrink = pace(done);
  // time already spent on the first drink in the queue – never counts for more than that one drink
  const first = open[0];
  const spent = first ? Date.now() - Math.max(first.createdAt, done.at(-1)?.finishedAt ?? 0) : 0;
  const left = (ahead + 1) * perDrink - Math.min(spent, perDrink);
  return { minutes: Math.ceil(left / MIN), ahead };
}
