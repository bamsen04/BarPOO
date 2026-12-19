export default defineEventHandler((event) => {
  if (!bannerSvg) throw createError({ statusCode: 404, statusMessage: "No banner" });
  setHeader(event, "Content-Type", "image/svg+xml");
  setHeader(event, "Cache-Control", "public, max-age=300");
  return bannerSvg;
});
