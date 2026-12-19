<script setup lang="ts">
// Says clearly whether a drink has alcohol in it
const props = defineProps<{ levels: Level[] }>();
const badge = computed(() => {
  if (!props.levels.length) return { text: "Alkoholfri", look: "border-ok text-ok" };
  if (props.levels.includes("none")) return { text: "Vælg med eller uden alkohol", look: "border-accent text-accent" };
  return { text: "Indeholder alkohol", look: "border-accent bg-accent text-white" };
});
</script>

<template>
  <span class="inline-block border px-2 py-1 text-xs font-semibold tracking-[0.08em] uppercase" :class="badge.look">{{ badge.text }}</span>
</template>
