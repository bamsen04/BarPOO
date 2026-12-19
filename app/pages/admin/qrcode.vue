<script setup lang="ts">
definePageMeta({ layout: "admin" });
const { t } = useI18n();
useHead({ title: t("nav.qr") });

const { data } = await useFetch("/api/admin/qrcode");
</script>

<template>
  <main class="mx-auto max-w-120 px-5 pt-4 pb-14 text-center">
    <template v-if="data">
      <div role="img" :aria-label="t('qr.label')" class="mx-auto mt-6 max-w-105 animate-rise [animation-delay:200ms] [&_svg]:h-auto [&_svg]:w-full" v-html="data.svg" />
      <p class="mt-5 animate-rise font-display text-[1.4rem] [animation-delay:350ms]">
        {{ t("qr.scan") }}
        <small class="mt-1.5 block font-sans text-base text-muted">{{ t("qr.type", { host: data.host }) }}</small>
      </p>
      <div class="mt-7 animate-rise [animation-delay:500ms]">
        <!-- extra left padding balances the letter-spacing -->
        <span class="inline-block border border-ink py-2 pr-2 pl-[calc(8px+0.5em)] font-display text-5xl leading-normal tracking-[0.5em]">{{ data.pin }}</span>
        <small class="mt-2 block eyebrow">{{ t("qr.code") }}</small>
      </div>
    </template>
  </main>
</template>
