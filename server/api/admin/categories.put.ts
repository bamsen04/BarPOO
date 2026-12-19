// save all categories: { categories: [{ id?, name }] } in the order they should be shown
export default defineEventHandler(async (event) => {
  const bad = (error: string) => createError({ statusCode: 400, statusMessage: "Invalid categories", data: { error } });
  const body = await readBody<any>(event).catch(() => null);
  if (!Array.isArray(body?.categories)) throw bad(t("error"));

  const list = body.categories.map((c: any) => ({
    id: typeof c?.id === "string" ? c.id : undefined,
    name: String(c?.name ?? "").trim().slice(0, 30),
  })) as { id?: string; name: string }[];
  if (list.some((c) => !c.name)) throw bad(t("invalid.categoryNames"));
  if (new Set(list.map((c) => c.name.toLowerCase())).size < list.length) throw bad(t("invalid.categoryTwice"));

  return saveCategories(list);
});
