// download the menu as a JSON file
export default defineEventHandler((event) => {
  const date = new Date().toISOString().slice(0, 10);
  setHeader(event, "Content-Type", "application/json; charset=utf-8");
  setHeader(event, "Content-Disposition", `attachment; filename="the-tails-drinks-${date}.json"`);
  return JSON.stringify(exportMenu(), null, 2);
});
