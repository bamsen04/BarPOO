<script setup lang="ts">
// The menu: add, edit, reorder and delete drinks and categories, or turn a drink off when an ingredient has run out.
// The whole menu can also be exported to a JSON file and imported again.
definePageMeta({ layout: "admin" });
const { t } = useI18n();
useHead({ title: t("nav.drinks") });

const { data: drinks, refresh } = await useFetch<BarDrink[]>("/api/admin/recipes");
const { data: categories, refresh: refreshCategories } = await useFetch<Category[]>("/api/categories");
const { data: fields, refresh: refreshFields } = await useFetch<RecipeField[]>("/api/admin/fields");

const dialog = useTemplateRef<HTMLDialogElement>("dialog");
const showing = ref<"drink" | "categories" | "fields">("drink"); // what the dialog is for
const editing = ref<BarDrink | null>(null); // null = a new drink
const formKey = ref(0); // a fresh form every time the dialog opens
function openDialog(what: "drink" | "categories" | "fields") {
  showing.value = what;
  formKey.value++;
  dialog.value?.showModal();
}
function edit(d: BarDrink | null) {
  editing.value = d;
  openDialog("drink");
}
function saved() {
  dialog.value?.close();
  refresh();
  refreshCategories();
  refreshFields();
}

const saving = ref<string | null>(null);
async function toggle(d: BarDrink) {
  saving.value = d.id;
  try {
    await $fetch(`/api/admin/drinks/${d.id}`, { method: "POST", body: { disabled: !d.disabled } });
    await refresh();
  } catch (e: any) {
    if (e?.statusCode === 401) return location.reload(); // login expired
    alert(t("error"));
  } finally {
    saving.value = null;
  }
}

const fileInput = useTemplateRef<HTMLInputElement>("fileInput");
const importing = ref(false);
async function importFile() {
  const input = fileInput.value;
  const file = input?.files?.[0];
  if (!input || !file) return;
  importing.value = true;
  try {
    const text = await file.text();
    input.value = ""; // so the same file can be chosen again
    let menu: any;
    try {
      menu = JSON.parse(text);
    } catch {
      return alert(t("edit.badJson"));
    }
    if (!Array.isArray(menu?.drinks)) return alert(t("edit.noDrinks"));
    if (!confirm(t("edit.confirmImport", { n: menu.drinks.length }))) return;

    const { added, updated } = await $fetch<{ added: number; updated: number }>("/api/admin/menu", { method: "POST", body: menu });
    await Promise.all([refresh(), refreshCategories(), refreshFields()]);
    alert(t("edit.imported", { added, updated }));
  } catch (e: any) {
    if (e?.statusCode === 401) return location.reload(); // login expired
    alert(e?.data?.data?.error ?? t("error"));
  } finally {
    importing.value = false;
  }
}

const list = useTemplateRef<HTMLUListElement>("list");
const { handle, row } = useDragSort(list, move);

async function move(from: number, to: number) {
  const d = drinks.value?.[from];
  if (!d || saving.value !== null) return;
  drinks.value = moveItem(drinks.value!, from, to); // show it right away
  saving.value = d.id;
  try {
    await $fetch("/api/admin/drinks", { method: "PUT", body: { ids: drinks.value.map((x) => x.id) } });
  } catch (e: any) {
    if (e?.statusCode === 401) return location.reload(); // login expired
    await refresh(); // back to the saved order
    alert(t(e?.statusCode === 409 ? "edit.changedElsewhere" : "error"));
  } finally {
    saving.value = null;
  }
}
</script>

<template>
  <div>
    <main class="mx-auto max-w-240 px-5 pb-20">
      <div class="mt-10 flex flex-wrap items-center justify-between gap-4">
        <h1 class="text-[clamp(2.4rem,8vw,3.5rem)] leading-[1.05]">{{ t("nav.drinks") }}</h1>
        <div class="flex flex-wrap gap-2.5">
          <a href="/api/admin/menu" download class="inline-flex h-12 items-center border border-line-strong px-6">{{ t("edit.export") }}</a>
          <button type="button" class="h-12 border border-line-strong px-6" :disabled="importing" @click="fileInput?.click()">{{ t("edit.import") }}</button>
          <input ref="fileInput" type="file" accept=".json,application/json" class="hidden" :aria-label="t('edit.importLabel')" @change="importFile">
          <button type="button" class="h-12 border border-line-strong px-6" @click="openDialog('categories')">{{ t("edit.categories") }}</button>
          <button type="button" class="h-12 border border-line-strong px-6" @click="openDialog('fields')">{{ t("fields.title") }}</button>
          <button type="button" class="btn" @click="edit(null)">{{ t("edit.new") }}</button>
        </div>
      </div>
      <p class="mt-3 mb-7 text-ink-soft">
        {{ t("edit.help") }}
      </p>

      <ul ref="list" class="border-t border-line">
        <li v-for="(d, i) in drinks" :key="d.id" class="flex items-center justify-between gap-4 border-b border-line" v-bind="row(i)">
          <DragHandle :name="d.name" v-on="handle(i)" />

          <button type="button" class="min-w-0 flex-1 py-4 text-left hover:text-accent" :class="{ 'opacity-50': d.disabled }" @click="edit(d)">
            <span class="block font-display text-2xl leading-tight">{{ d.name }}</span>
            <span class="mt-1 block text-sm text-muted">{{ d.description }}</span>
          </button>

          <button
            type="button" role="switch" :aria-checked="!d.disabled" :aria-label="t('edit.canOrder', { drink: d.name })" :disabled="saving !== null"
            class="flex shrink-0 items-center gap-3 py-2" @click="toggle(d)"
          >
            <span class="text-sm" :class="d.disabled ? 'text-accent' : 'text-ok'">{{ t(d.disabled ? "edit.off" : "edit.on") }}</span>
            <span class="h-8 w-14 rounded-full p-1 transition-colors" :class="d.disabled ? 'bg-line-strong' : 'bg-ok'">
              <span class="block size-6 rounded-full bg-white transition-transform" :class="{ 'translate-x-6': !d.disabled }" />
            </span>
          </button>
        </li>
      </ul>
    </main>

    <dialog
      ref="dialog" :aria-label="showing === 'drink' ? 'Drink' : t(showing === 'fields' ? 'fields.title' : 'edit.categories')"
      class="m-auto w-[min(40rem,calc(100%-2rem))] bg-paper text-ink backdrop:bg-ink/50"
    >
      <template v-if="formKey">
        <DrinkForm v-if="showing === 'drink'" :key="`drink-${formKey}`" :drink="editing" :categories="categories ?? []" :fields="fields ?? []" :drinks="drinks ?? []" @saved="saved" @cancel="dialog?.close()" />
        <FieldForm v-else-if="showing === 'fields'" :key="`fields-${formKey}`" :fields="fields ?? []" :drinks="drinks ?? []" @saved="saved" @cancel="dialog?.close()" />
        <CategoryForm v-else :key="`categories-${formKey}`" :categories="categories ?? []" :drinks="drinks ?? []" @saved="saved" @cancel="dialog?.close()" />
      </template>
    </dialog>
  </div>
</template>
