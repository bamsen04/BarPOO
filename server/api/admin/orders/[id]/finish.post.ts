export default defineEventHandler((event) => {
  const order = finishOrder(Number(getRouterParam(event, "id")));
  if (!order) throw createError({ statusCode: 404, statusMessage: "Not found" });
  return order;
});
