<script setup lang="ts">
const links = [
  { to: "/admin/bar", label: "Bar" },
  { to: "/admin/kiosk", label: "Kiosk" },
  { to: "/admin/drinks", label: "Drinks" },
  { to: "/admin/statics", label: "Statistik" },
  { to: "/admin/logs", label: "Drink Logs" },
  { to: "/admin/qrcode", label: "QR-kode" },
];
const menu = useTemplateRef<HTMLDialogElement>("menu");
</script>

<template>
  <div>
    <AppBanner button @click="menu?.showModal()" />
    <slot />

    <!-- opens when the logo is pressed; closes with Esc, a press outside, or by choosing a page -->
    <dialog
      ref="menu" aria-label="Menu"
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
