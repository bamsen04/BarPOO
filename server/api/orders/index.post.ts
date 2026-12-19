export default defineEventHandler(async (event) => {
  const body = await readBody<{ name?: unknown; drink?: unknown; alcohol?: unknown } | null>(event).catch(() => null);
  const name = String(body?.name ?? "").trim().slice(0, 40);
  const drink = findDrink(String(body?.drink ?? ""));

  if (!isBarOpen()) throw createError({ statusCode: 423, statusMessage: "The bar is paused" });
  if (!name) throw createError({ statusCode: 400, statusMessage: "Name required" });
  if (!drink || drink.disabled) throw createError({ statusCode: 410, statusMessage: "Drink not available" });

  // one open order per guest
  if (openOrders().some((o) => o.name.toLowerCase() === name.toLowerCase()))
    throw createError({ statusCode: 409, statusMessage: "Already has an open order" });

  setResponseStatus(event, 201);
  const order = addOrder(name, [{ drink: drink.id, alcohol: allowedLevel(drink, body?.alcohol) }]);
  notifyOrder(order, drink.name);
  return { id: order.id, createdAt: order.createdAt, ...estimateWait(order.id) };
});
