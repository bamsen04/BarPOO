<script setup lang="ts">
const { lang, title } = useSite().value;
useHead({
  htmlAttrs: { lang },
  titleTemplate: (page) => (page ? `${title} – ${page}` : title), // pages only set their own part
  link: [{ rel: "icon", type: "image/svg+xml", href: "/icon.svg" }],
});
</script>

<template>
  <NuxtLayout>
    <NuxtPage />
  </NuxtLayout>
</template>
