<script setup lang="ts">
const { t } = useI18n();
</script>

<template>
  <!-- shown instead of the menu while the bar is paused -->
  <section class="animate-rise py-20 text-center" role="status">
    <h1 class="text-[clamp(2.4rem,9vw,4rem)] leading-[1.05]">{{ t("paused.title") }}</h1>
    <p class="mx-auto mt-5 max-w-120 text-lg text-pretty text-ink-soft">{{ t("paused.text") }}</p>
  </section>
</template>
