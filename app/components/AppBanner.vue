<script setup lang="ts">
// The logo: a link to the front page, or a button (admin) that opens the menu
defineProps<{ button?: boolean }>();
</script>

<template>
  <component
    :is="button ? 'button' : 'a'" v-bind="button ? { type: 'button', 'aria-haspopup': 'dialog' } : { href: '/' }"
    :aria-label="button ? 'Åbn menu' : 'The Tails'" class="block w-full px-5 pt-5 text-center"
  >
    <img src="/banner.svg" alt="The Tails" class="inline-block w-full max-w-140 animate-rise">
  </component>
</template>
