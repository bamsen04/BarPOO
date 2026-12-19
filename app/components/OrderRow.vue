<script setup lang="ts">
// One order in the list to the left in the bar. Pressing it shows the recipe, see CurrentOrder
const props = defineProps<{
  order: Order;
  now: number;
  active: boolean;
  nameOf: (drink: string) => string;
}>();
const { t, locale, alcoholLabel } = useI18n();

const time = computed(() => new Date(props.order.createdAt).toLocaleTimeString(locale, { hour: "2-digit", minute: "2-digit" }));
const ago = computed(() => {
  const m = Math.floor((props.now - props.order.createdAt) / 60_000);
  return m < 1 ? t("bar.justNow") : t("bar.ago", { n: m });
});
</script>

<template>
  <button
    type="button" :aria-pressed="active"
    class="block w-full animate-slide-in border-b border-l-4 border-b-line px-5 py-3.5 text-left transition-colors"
    :class="active ? 'border-l-accent bg-surface' : 'border-l-transparent active:bg-surface'"
  >
    <span class="flex justify-between gap-3 text-sm text-muted">
      <span>№ {{ order.id }}</span><span>{{ time }} · {{ ago }}</span>
    </span>
    <span v-for="(it, i) in order.items" :key="i" class="mt-1 block">
      <span class="block font-display text-[1.35rem] leading-tight wrap-anywhere">{{ nameOf(it.drink) }}</span>
      <span v-if="it.alcohol !== 'none'" class="text-sm font-semibold text-accent">{{ alcoholLabel(it.alcohol) }}</span>
    </span>
    <span class="mt-0.5 block text-ink-soft wrap-anywhere">{{ order.name }}</span>
  </button>
</template>
