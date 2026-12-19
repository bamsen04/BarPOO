<script setup lang="ts">
// The last step of an order: a full screen that only asks for the name. Shown with v-if
defineProps<{ order: string; sending: boolean; error?: string }>(); // order: "Cosmopolitan without alcohol"
const { t } = useI18n();
const name = defineModel<string>({ required: true });
const emit = defineEmits<{ submit: []; back: [] }>();

const dialog = useTemplateRef<HTMLDialogElement>("dialog");
onMounted(() => dialog.value?.showModal()); // also puts the cursor in the field (autofocus)
</script>

<template>
  <!-- Esc closes the dialog, which counts as going back -->
  <dialog ref="dialog" aria-labelledby="name-title" class="m-0 h-dvh max-h-none w-full max-w-none bg-paper text-ink" @close="emit('back')">
    <!-- kept near the top so the keyboard doesn't cover it -->
    <form class="mx-auto max-w-136 animate-rise px-5 pt-[10vh] pb-10 [animation-duration:350ms]" @submit.prevent="emit('submit')">
      <p class="eyebrow">{{ order }}</p>
      <h2 id="name-title" class="mt-3 text-[clamp(2.6rem,10vw,4rem)] leading-[1.05]">
        <label for="order-name">{{ t("name.title") }}</label>
      </h2>
      <input
        id="order-name" v-model="name" type="text" maxlength="40" :placeholder="t('namePlaceholder')" autocomplete="off" autofocus
        class="mt-7 h-18 w-full border-2 border-ink px-5 text-2xl focus:border-accent focus:bg-surface focus:outline-none"
      >
      <p v-if="error" role="alert" class="mt-4 text-accent">{{ error }}</p>
      <div class="mt-6 flex gap-2.5">
        <button type="button" class="h-14 border border-line-strong px-6 disabled:opacity-40" :disabled="sending" @click="emit('back')">{{ t("back") }}</button>
        <button class="btn h-14 flex-1 text-lg" :disabled="!name.trim() || sending">{{ t("name.order") }}</button>
      </div>
    </form>
  </dialog>
</template>
