<script setup lang="ts">
// "All" + the categories from /admin/drinks – a tab is only shown when there are drinks in it
const props = defineProps<{ drinks: MenuDrink[] }>();
const category = defineModel<string>({ required: true }); // "all" or the id of a category
const { t } = useI18n();
const { data: categories, refresh } = useFetch<Category[]>("/api/categories");
const tabs = computed(() => [
  { id: "all", name: t("menu.all") },
  ...(categories.value ?? []).filter((c) => props.drinks.some((d) => d.category === c.id)),
]);

// keep the tabs as fresh as the menu
let timer: ReturnType<typeof setInterval> | undefined;
onMounted(() => (timer = setInterval(() => refresh(), 15_000)));
onUnmounted(() => clearInterval(timer));
</script>

<template>
  <div role="group" :aria-label="t('menu.category')" class="flex overflow-x-auto border-b border-line">
    <button
      v-for="tab in tabs" :key="tab.id" type="button" :aria-pressed="category === tab.id"
      class="h-13 shrink-0 border-b-3 px-5 font-display text-xl transition-colors"
      :class="category === tab.id ? 'border-accent' : 'border-transparent text-muted hover:text-ink'"
      @click="category = tab.id"
    >
      {{ tab.name }}
    </button>
  </div>
</template>
