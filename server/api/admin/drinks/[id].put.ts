// edit a drink
export default defineEventHandler(async (event) => {
  const drink = updateDrink(getRouterParam(event, "id")!, await readDrink(event));
  if (!drink) throw createError({ statusCode: 404, statusMessage: "Not found" });
  return drink;
});
