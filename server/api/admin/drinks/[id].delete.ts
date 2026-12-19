// delete a drink – not while someone is waiting for it, the bar still needs the recipe
export default defineEventHandler((event) => {
  const id = getRouterParam(event, "id")!;
  if (openOrders().some((o) => o.items.some((i) => i.drink === id)))
    throw createError({
      statusCode: 409,
      statusMessage: "Has open orders",
      data: { error: t("invalid.hasOrders") },
    });
  deleteDrink(id);
  return { ok: true };
});
