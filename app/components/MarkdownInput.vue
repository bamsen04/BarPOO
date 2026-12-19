<script setup lang="ts">
// A text box for markdown, with a button to see how it will look
defineProps<{ label: string; rows?: number; required?: boolean; placeholder?: string }>();
const text = defineModel<string>({ required: true });
const { t } = useI18n();
const id = useId();
const preview = ref(false);
</script>

<template>
  <div>
    <div class="mb-2 flex items-end justify-between gap-4">
      <label class="eyebrow" :for="id">{{ label }}</label>
      <button type="button" class="-my-2 py-2 text-sm text-accent" :aria-pressed="preview" @click="preview = !preview">{{ t(preview ? "markdown.edit" : "markdown.preview") }}</button>
    </div>
    <textarea v-if="!preview" :id="id" v-model="text" class="field h-auto py-3" :rows="rows ?? 8" maxlength="10000" :required="required" :placeholder="placeholder" />
    <MarkdownText v-else:text="text" class="min-h-24 border border-line bg-surface px-4 py-3 text-lg" />
    <p class="mt-1.5 text-sm text-muted">{{ t("markdown.help") }}</p>
  </div>
</template>
