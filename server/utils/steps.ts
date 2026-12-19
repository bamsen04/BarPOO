import { t } from "./site";

// Recipes used to be a list of ingredients with two extra lines. This turns one into markdown,
// for the old drinks in the database and for menu files exported back then.
export function oldRecipeToSteps(old: { prep?: string | null; recipe: string[]; topUp?: string | null }) {
  const list = [...old.recipe, ...(old.topUp ? [t("recipe.topUp", { what: old.topUp })] : [])].map((x) => `- ${x}`).join("\n");
  return old.prep ? `**${old.prep}**\n\n${list}` : list;
}
