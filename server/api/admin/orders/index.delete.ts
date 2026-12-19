// "Start nyt event" in /admin/statics
export default defineEventHandler(() => {
  clearOrders();
  return { ok: true };
});
