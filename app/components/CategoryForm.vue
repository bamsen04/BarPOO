<script setup lang="ts">
// Add, rename, reorder and delete the menu's categories – nothing is saved until "Save"
const props = defineProps<{ categories: Category[]; drinks: BarDrink[] }>();
const emit = defineEmits<{ saved: []; cancel: [] }>();
const { t } = useI18n();

let nextKey = 0;
const rows = ref<{ key: number; id?: string; name: string }[]>(props.categories.map((c) => ({ ...c, key: nextKey++ })));
const countIn = (id?: string) => props.drinks.filter((d) => d.category === id).length;

const list = useTemplateRef<HTMLUListElement>("list");
const { handle, row } = useDragSort(list, (from, to) => (rows.value = moveItem(rows.value, from, to)), { scrollPage: false });

async function add() {
  rows.value.push({ key: nextKey++, name: "" });
  await nextTick();
  list.value?.lastElementChild?.querySelector("input")?.focus();
}

const error = ref("");
const busy = ref(false);
async function save() {
  busy.value = true;
  error.value = "";
  try {
    await $fetch("/api/admin/categories", { method: "PUT", body: { categories: rows.value.map(({ id, name }) => ({ id, name })) } });
    emit("saved");
  } catch (e: any) {
    if (e?.statusCode === 401) return location.reload(); // login expired
    error.value = e?.data?.data?.error ?? t("error");
  } finally {
    busy.value = false;
  }
}
</script>

<template>
  <form class="space-y-5 p-7" @submit.prevent="save">
    <h2 class="text-[2rem] leading-tight">{{ t("edit.categories") }}</h2>
    <p class="text-ink-soft">{{ t("categories.help") }}</p>

    <ul ref="list">
      <li v-for="(c, i) in rows" :key="c.key" class="flex items-center gap-2 py-1.5" v-bind="row(i)">
        <DragHandle :name="c.name || t('categories.new')" v-on="handle(i)" />
        <input v-model="c.name" class="field min-w-0 flex-1" type="text" maxlength="30" required :aria-label="t('categories.name')" :placeholder="t('categories.example')">
        <span v-if="countIn(c.id)" class="w-20 shrink-0 text-center text-sm text-muted">{{ t("drinks", { n: countIn(c.id) }) }}</span>
        <button v-else type="button" class="h-12 w-20 shrink-0 text-accent" :aria-label="t('categories.delete', { name: c.name || t('categories.new') })" @click="rows.splice(i, 1)">{{ t("delete") }}</button>
      </li>
    </ul>
    <button type="button" class="h-12 border border-line-strong px-6" @click="add">{{ t("categories.add") }}</button>

    <p v-if="error" role="alert" class="text-accent">{{ error }}</p>

    <div class="flex justify-end gap-2.5 pt-2">
      <button type="button" class="h-12 border border-line-strong px-6" @click="emit('cancel')">{{ t("cancel") }}</button>
      <button class="btn" :disabled="busy">{{ t("save") }}</button>
    </div>
  </form>
</template>
