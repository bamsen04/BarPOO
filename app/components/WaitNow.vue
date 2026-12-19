<script setup lang="ts">
// "Current wait: about 6 min" – shown before ordering, refreshed every 10 seconds
const { t } = useI18n();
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
    {{ t("wait.now") }} <b class="font-semibold text-ink">{{ t("wait.about", { n: wait.minutes }) }}</b>
  </p>
</template>
