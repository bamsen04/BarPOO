<script setup lang="ts">
// What you grab to move a row, see useDragSort
defineProps<{ name: string }>();
</script>

<template>
  <!-- touch-none: dragging the handle must not scroll the page -->
  <button
    type="button" :aria-label="`Flyt ${name} – træk, eller brug piletasterne`"
    class="flex h-14 w-11 shrink-0 cursor-grab! touch-none items-center justify-center text-2xl text-muted select-none active:cursor-grabbing! [-webkit-touch-callout:none]"
    @contextmenu.prevent
  >⠿</button>
</template>
