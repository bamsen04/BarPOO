export default defineEventHandler(async (event) => {
  const body = await readBody<{ password?: unknown } | null>(event).catch(() => null);
  const r = tryAdmin(event, String(body?.password ?? ""));
  if (r === "ok") return { ok: true };
  setResponseStatus(event, r === "locked" ? 429 : 401);
  return { error: r === "locked" ? "Vent lidt og prøv igen" : "Forkert adgangskode" };
});
