// add a note
export default defineEventHandler(async (event) => {
  addNote(await readNote(event));
  setResponseStatus(event, 201);
  return { ok: true };
});
