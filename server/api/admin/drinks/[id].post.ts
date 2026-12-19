// turn a drink on or off: { disabled: true | false }
export default defineEventHandler(async (event) => {
  const drink = findDrink(getRouterParam(event, "id")!);
  const body = await readBody<{ disabled?: unknown } | null>(event).catch(() => null);
  if (!drink) throw createError({ statusCode: 404, statusMessage: "Not found" });
  if (typeof body?.disabled !== "boolean") throw createError({ statusCode: 400, statusMessage: "disabled must be true or false" });

  setDisabled(drink.id, body.disabled);
  return { id: drink.id, disabled: body.disabled };
});
