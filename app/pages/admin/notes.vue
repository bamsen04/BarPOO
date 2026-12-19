<script setup lang="ts">
// How-tos for the bartender, e.g. how to twist a lemon. Can also be opened from the bar
definePageMeta({ layout: "admin" });
const { t } = useI18n();
useHead({ title: t("nav.notes") });

const { data: notes, refresh } = await useFetch<Note[]>("/api/admin/notes");

const dialog = useTemplateRef<HTMLDialogElement>("dialog");
const editing = ref<Note | null>(null); // null = a new note
const formKey = ref(0); // a fresh form every time the dialog opens
function edit(n: Note | null) {
  editing.value = n;
  formKey.value++;
  dialog.value?.showModal();
}
function saved() {
  dialog.value?.close();
  refresh();
}
</script>

<template>
  <div>
    <main class="mx-auto max-w-240 px-5 pb-20">
      <div class="mt-10 flex flex-wrap items-center justify-between gap-4">
        <h1 class="text-[clamp(2.4rem,8vw,3.5rem)] leading-[1.05]">{{ t("nav.notes") }}</h1>
        <button type="button" class="btn" @click="edit(null)">{{ t("notes.new") }}</button>
      </div>
      <p class="mt-3 mb-7 text-ink-soft">{{ t("notes.help") }}</p>

      <p v-if="!notes?.length" class="border-t border-line py-7 text-muted">{{ t("notes.empty") }}</p>
      <article v-for="n in notes" :key="n.id" class="border-t border-line py-6">
        <div class="flex items-start justify-between gap-4">
          <h2 class="min-w-0 text-[1.75rem] leading-tight wrap-anywhere">{{ n.title }}</h2>
          <button type="button" class="h-11 shrink-0 border border-line-strong px-4" @click="edit(n)">{{ t("notes.edit") }}</button>
        </div>
        <MarkdownText v-if="n.text" :text="n.text" class="mt-3 text-lg" />
      </article>
    </main>

    <dialog ref="dialog" :aria-label="t('nav.notes')" class="m-auto w-[min(44rem,calc(100%-2rem))] bg-paper text-ink backdrop:bg-ink/50">
      <NoteForm v-if="formKey" :key="formKey" :note="editing" @saved="saved" @cancel="dialog?.close()" />
    </dialog>
  </div>
</template>
