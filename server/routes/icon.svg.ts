export default defineEventHandler((event) => {
  setHeader(event, "Content-Type", "image/svg+xml");
  setHeader(event, "Cache-Control", "public, max-age=300");
  return iconSvg;
});
