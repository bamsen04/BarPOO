<script setup lang="ts">
const { t } = useI18n();
const links = [
  { to: "/admin/bar", label: t("nav.bar") },
  { to: "/admin/kiosk", label: t("nav.kiosk") },
  { to: "/admin/drinks", label: t("nav.drinks") },
  { to: "/admin/notes", label: t("nav.notes") },
  { to: "/admin/statics", label: t("nav.stats") },
  { to: "/admin/logs", label: t("nav.logs") },
  { to: "/admin/qrcode", label: t("nav.qr") },
];
const menu = useTemplateRef<HTMLDialogElement>("menu");
const openMenu = () => menu.value?.showModal();
// a page with ownHeader in its meta (the bar) has the logo in its own toolbar, and opens the menu with this
provide("openMenu", openMenu);
const route = useRoute();
</script>

<template>
  <div>
    <AppBanner v-if="!route.meta.ownHeader" button @click="openMenu" />
    <slot />

    <!-- opens when the logo is pressed; closes with Esc, a press outside, or by choosing a page -->
    <dialog
      ref="menu" :aria-label="t('nav.menu')"
      class="m-auto w-[min(24rem,calc(100%-2.5rem))] bg-paper text-ink backdrop:bg-ink/50 open:animate-rise open:[animation-duration:250ms]"
      @click.self="menu?.close()"
    >
      <nav class="divide-y divide-line px-7 py-3">
        <NuxtLink
          v-for="l in links" :key="l.to" :to="l.to"
          class="block py-5 text-center font-display text-[1.75rem] leading-tight hover:text-accent"
          active-class="text-accent"
          @click="menu?.close()"
        >
          {{ l.label }}
        </NuxtLink>
      </nav>
    </dialog>
  </div>
</template>
