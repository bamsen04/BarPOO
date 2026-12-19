<script setup lang="ts">
// How to make a drink: the bar's own fields (glass, ice …), what to add of alcohol, the steps and the garnish
const props = defineProps<{ drink: Drink; alcohol: Level; fields: RecipeField[] }>();
const { t, alcoholLabel } = useI18n();

// only the fields that are filled in for this drink
const facts = computed(() => props.fields.flatMap((f) => {
  const v = props.drink.fields[f.id];
  return v === undefined ? [] : [{ id: f.id, name: f.name, value: typeof v === "boolean" ? t(v ? "yes" : "no") : v }];
}));
// "Double alcohol · 4 cl Vodka"
const spirit = computed(() => {
  const a = props.drink.alcohol;
  return a && props.alcohol !== "none" ? `${alcoholLabel(props.alcohol)} · ${a[props.alcohol]} cl ${a.spirit}` : null;
});
</script>

<template>
  <div class="space-y-6">
    <dl v-if="facts.length" class="flex flex-wrap gap-2.5">
      <div v-for="f in facts" :key="f.id" class="min-w-28 border border-line-strong px-4 py-2.5">
        <dt class="eyebrow">{{ f.name }}</dt>
        <dd class="mt-0.5 font-display text-xl leading-tight wrap-anywhere">{{ f.value }}</dd>
      </div>
    </dl>

    <div v-if="spirit" class="border-l-3 border-accent bg-surface px-4 py-3">
      <b class="text-xl">+ {{ spirit }}</b>
      <ul v-if="drink.alcohol?.changes?.length" class="mt-1.5 list-disc pl-5 text-lg">
        <li v-for="c in drink.alcohol.changes" :key="c">{{ c }}</li>
      </ul>
    </div>

    <MarkdownText :text="drink.steps" class="text-xl leading-relaxed" />

    <div v-if="drink.garnish" class="border-t border-line pt-4">
      <h3 class="font-sans eyebrow">{{ t("recipe.garnish") }}</h3>
      <p class="mt-1 font-display text-2xl leading-tight wrap-anywhere">{{ drink.garnish }}</p>
    </div>
  </div>
</template>
