<script setup lang="ts">
// Add a note (no `note` given) or edit one
const props = defineProps<{ note: Note | null }>();
const emit = defineEmits<{ saved: []; cancel: [] }>();
const { t } = useI18n();

const form = reactive({ title: props.note?.title ?? "", text: props.note?.text ?? "" });
const error = ref("");
const busy = ref(false);

async function run(request: () => Promise<unknown>) {
  busy.value = true;
  error.value = "";
  try {
    await request();
    emit("saved");
  } catch (e: any) {
    if (e?.statusCode === 401) return location.reload(); // login expired
    error.value = e?.data?.data?.error ?? t("error");
  } finally {
    busy.value = false;
  }
}
const n = props.note;
const save = () => run(() => n
  ? $fetch(`/api/admin/notes/${n.id}`, { method: "PUT", body: form })
  : $fetch("/api/admin/notes", { method: "POST", body: form }));
function remove() {
  if (n && confirm(t("notes.confirmDelete", { title: n.title }))) run(() => $fetch(`/api/admin/notes/${n.id}`, { method: "DELETE" }));
}
</script>

<template>
  <form class="space-y-5 p-7" @submit.prevent="save">
    <h2 class="text-[2rem] leading-tight wrap-anywhere">{{ n ? n.title : t("notes.new") }}</h2>

    <label class="block">
      <span class="mb-2 block eyebrow">{{ t("notes.title") }}</span>
      <input v-model="form.title" class="field" type="text" maxlength="80" required :placeholder="t('notes.titleExample')">
    </label>
    <MarkdownInput v-model="form.text" :label="t('notes.text')" :rows="12" />

    <p v-if="error" role="alert" class="text-accent">{{ error }}</p>

    <div class="flex gap-2.5 pt-2">
      <button v-if="n" type="button" class="h-12 px-3 text-accent" :disabled="busy" @click="remove">{{ t("delete") }}</button>
      <button type="button" class="ml-auto h-12 border border-line-strong px-6" @click="emit('cancel')">{{ t("cancel") }}</button>
      <button class="btn" :disabled="busy">{{ t("save") }}</button>
    </div>
  </form>
</template>
