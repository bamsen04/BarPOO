// save all recipe fields: { fields: [{ id?, name, type }] } in the order they should be shown
export default defineEventHandler(async (event) => {
  const bad = (error: string) => createError({ statusCode: 400, statusMessage: "Invalid fields", data: { error } });
  const body = await readBody<any>(event).catch(() => null);
  if (!Array.isArray(body?.fields)) throw bad(t("error"));

  const list = body.fields.map((f: any) => ({
    id: typeof f?.id === "string" ? f.id : undefined,
    name: String(f?.name ?? "").trim().slice(0, 30),
    type: f?.type === "yesno" ? "yesno" : "text",
  })) as { id?: string; name: string; type: RecipeField["type"] }[];
  if (list.some((f) => !f.name)) throw bad(t("invalid.fieldNames"));
  if (new Set(list.map((f) => f.name.toLowerCase())).size < list.length) throw bad(t("invalid.fieldTwice"));

  return saveFields(list);
});
