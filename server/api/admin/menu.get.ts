// download the menu as a JSON file
export default defineEventHandler((event) => {
  const date = new Date().toISOString().slice(0, 10);
  const bar = site.title.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || "bar"; // "The Tails" → "the-tails"
  setHeader(event, "Content-Type", "application/json; charset=utf-8");
  setHeader(event, "Content-Disposition", `attachment; filename="${bar}-drinks-${date}.json"`);
  return JSON.stringify(exportMenu(), null, 2);
});
