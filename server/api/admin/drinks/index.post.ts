// add a drink
export default defineEventHandler(async (event) => {
  const drink = addDrink(await readDrink(event));
  setResponseStatus(event, 201);
  return drink;
});
