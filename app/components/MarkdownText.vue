<script setup lang="ts">
// Markdown shown as text with headings, lists and so on. The look is .markdown in main.css
defineProps<{ text: string }>();
</script>

<template>
  <div class="markdown" v-html="renderMarkdown(text)" />
</template>
