// edit a note
export default defineEventHandler(async (event) => {
  if (!updateNote(Number(getRouterParam(event, "id")) || 0, await readNote(event)))
    throw createError({ statusCode: 404, statusMessage: "Not found" });
  return { ok: true };
});
