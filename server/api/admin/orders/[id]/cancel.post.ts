export default defineEventHandler((event) => {
  if (!cancelOrder(Number(getRouterParam(event, "id")) || 0))
    throw createError({ statusCode: 404, statusMessage: "No open order" });
  return { ok: true };
});
