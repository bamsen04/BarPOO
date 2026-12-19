// delete a note
export default defineEventHandler((event) => {
  deleteNote(Number(getRouterParam(event, "id")) || 0);
  return { ok: true };
});
