// open or pause the bar: { open: true | false }
export default defineEventHandler(async (event): Promise<BarStatus> => {
  const body = await readBody<{ open?: unknown } | null>(event).catch(() => null);
  if (typeof body?.open !== "boolean") throw createError({ statusCode: 400, statusMessage: "open must be true or false" });
  setBarOpen(body.open);
  return { open: body.open };
});
