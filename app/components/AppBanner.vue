<script setup lang="ts">
// The logo: a link to the front page, or a button (admin) that opens the menu
// Shows the banner from .env, or the bar's name as text when there isn't one
defineProps<{ button?: boolean }>();
const { title, banner } = useSite().value;
const { t } = useI18n();
</script>

<template>
  <component
    :is="button ? 'button' : 'a'" v-bind="button ? { type: 'button', 'aria-haspopup': 'dialog' } : { href: '/' }"
    :aria-label="button ? t('openMenu') : title" class="block w-full px-5 pt-5 text-center"
  >
    <!-- :src, not src: the banner comes from the server, so the build must not look for the file -->
    <img v-if="banner" :src="'/banner.svg'":alt="title" class="inline-block w-full max-w-140 animate-rise">
    <span v-else class="inline-block animate-rise font-display text-[clamp(2.4rem,9vw,4rem)] leading-tight wrap-anywhere">{{ title }}</span>
  </component>
</template>
