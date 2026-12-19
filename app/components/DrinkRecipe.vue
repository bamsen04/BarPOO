<script setup lang="ts">
const props = defineProps<{ drink: Drink; alcohol: Level }>();
const { t, alcoholLabel } = useI18n();
const steps = computed(() => [...props.drink.recipe, ...(props.drink.topUp ? [t("recipe.topUp", { what: props.drink.topUp })] : [])]);
// "Double alcohol · 4 cl Vodka"
const spirit = computed(() => {
  const a = props.drink.alcohol;
  return a && props.alcohol !== "none" ? `${alcoholLabel(props.alcohol)} · ${a[props.alcohol]} cl ${a.spirit}` : null;
});
</script>

<template>
  <div>
    <h3 class="text-xl">{{ drink.name }}</h3>
    <p v-if="drink.prep" class="mt-1.5 text-accent">{{ t("recipe.prep", { what: drink.prep }) }}</p>

    <!-- numbered cells in a wrapping row – uses the iPad's width -->
    <ol class="mt-2.5 grid grid-cols-[repeat(auto-fit,minmax(200px,1fr))] gap-x-6 gap-y-2">
      <li v-for="(step, i) in steps" :key="i" class="flex gap-2.5 text-lg">
        <span class="font-display text-muted">{{ i + 1 }}</span>{{ step }}
      </li>
    </ol>

    <div v-if="spirit" class="mt-3 border-l-3 border-accent bg-surface px-3.5 py-2.5">
      <b class="text-lg">+ {{ spirit }}</b>
      <ul v-if="drink.alcohol?.changes?.length" class="mt-1.5 list-disc pl-5">
        <li v-for="c in drink.alcohol.changes" :key="c">{{ c }}</li>
      </ul>
    </div>
  </div>
</template>
