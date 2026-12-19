<script setup lang="ts">
const filter = defineModel<AlcoholFilter>({ required: true });
const { t } = useI18n();
const options: { value: AlcoholFilter; label: string }[] = [
  { value: "all", label: t("filter.all") },
  { value: "with", label: t("filter.with") },
  { value: "without", label: t("filter.without") },
];
</script>

<template>
  <div role="group" :aria-label="t('filter.label')" class="flex flex-wrap gap-2">
    <button
      v-for="o in options" :key="o.value" type="button" :aria-pressed="filter === o.value"
      class="h-11 border px-4 whitespace-nowrap transition-colors"
      :class="filter === o.value ? 'border-ink bg-ink text-paper' : 'border-line-strong'"
      @click="filter = o.value"
    >
      {{ o.label }}
    </button>
  </div>
</template>
