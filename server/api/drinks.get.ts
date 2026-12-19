// the guest menu: no recipes, spirits or amounts
export default defineEventHandler((): MenuDrink[] =>
  allDrinks().map((d) => ({
    id: d.id,
    name: d.name,
    description: d.description,
    category: d.category,
    alcoholLevels: levelsFor(d),
    disabled: d.disabled,
  })),
);
