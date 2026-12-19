<script setup lang="ts">
// The logo: a link to the front page, or a button (admin) that opens the menu. small = fits in a toolbar
// Shows the banner from .env, or the bar's name as text when there isn't one
defineProps<{ button?: boolean; small?: boolean }>();
const { title, banner } = useSite().value;
const { t } = useI18n();
</script>

<template>
  <component
    :is="button ? 'button' : 'a'" v-bind="button ? { type: 'button', 'aria-haspopup': 'dialog' } : { href: '/' }"
    :aria-label="button ? t('openMenu') : title" :class="small ? 'flex h-11 shrink-0 items-center' : 'block w-full px-5 pt-5 text-center'"
  >
    <!-- :src, not src: the banner comes from the server, so the build must not look for the file -->
    <img v-if="banner" :src="'/banner.svg'" :alt="title" :class="small ? 'h-8 w-auto max-w-52' : 'inline-block w-full max-w-140 animate-rise'">
    <span v-else class="font-display leading-tight" :class="small ? 'max-w-52 truncate text-2xl' : 'inline-block animate-rise text-[clamp(2.4rem,9vw,4rem)] wrap-anywhere'">{{ title }}</span>
  </component>
</template>
