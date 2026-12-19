export default defineEventHandler((event) => {
  const order = findOrder(Number(getRouterParam(event, "id")) || 0);
  if (!order) throw createError({ statusCode: 404, statusMessage: "Not found" });
  return { id: order.id, createdAt: order.createdAt, status: order.status, ...estimateWait(order.id) };
});
