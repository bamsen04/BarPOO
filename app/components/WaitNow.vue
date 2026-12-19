<script setup lang="ts">
// "Ventetid lige nu: ca. 6 min" – shown before ordering, refreshed every 10 seconds
const { data: wait, refresh } = useFetch<Wait>("/api/wait");

let timer: ReturnType<typeof setInterval> | undefined;
onMounted(() => {
  refresh();
  timer = setInterval(() => refresh(), 10_000);
});
onUnmounted(() => clearInterval(timer));
</script>

<template>
  <p v-if="wait" class="text-ink-soft">
    Ventetid lige nu: <b class="font-semibold text-ink">ca. {{ wait.minutes }} min</b>
  </p>
</template>
