// for old orders of drinks that have been deleted: "mango-monkey" → "Mango Monkey"
export const nameFromId = (id: string) =>
  id.split("-").map((w) => w.charAt(0).toUpperCase() + w.slice(1)).join(" ");
