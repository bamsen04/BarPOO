export default defineEventHandler(async (event) => {
  const body = await readBody<{ pin?: unknown } | null>(event).catch(() => null);
  const r = tryPin(event, String(body?.pin ?? ""));
  if (r === "ok") return { ok: true };
  setResponseStatus(event, r === "locked" ? 429 : 401);
  return { error: r === "locked" ? "Vent lidt og prøv igen" : "Forkert kode" };
});
