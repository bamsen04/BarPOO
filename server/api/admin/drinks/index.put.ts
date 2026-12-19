// reorder the menu: { ids: [every drink id, in the new order] }
export default defineEventHandler(async (event) => {
  const body = await readBody<{ ids?: unknown } | null>(event).catch(() => null);
  const ids = Array.isArray(body?.ids) ? body.ids : [];
  const current = allDrinks().map((d) => d.id);
  // a drink may have been added or deleted on another device since the page was loaded
  if (ids.length !== current.length || !current.every((id) => ids.includes(id)))
    throw createError({ statusCode: 409, statusMessage: "The menu has changed" });

  reorderDrinks(ids);
  return { ok: true };
});
