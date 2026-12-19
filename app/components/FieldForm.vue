<script setup lang="ts">
// Add, rename, reorder and delete the fields every recipe has (glass, ice …) – nothing is saved until "Save"
const props = defineProps<{ fields: RecipeField[]; drinks: BarDrink[] }>();
const emit = defineEmits<{ saved: []; cancel: [] }>();
const { t } = useI18n();

let nextKey = 0;
const rows = ref<{ key: number; id?: string; name: string; type: RecipeField["type"] }[]>(props.fields.map((f) => ({ ...f, key: nextKey++ })));
const usedBy = (id?: string) => (id ? props.drinks.filter((d) => d.fields[id] !== undefined).length : 0);

const list = useTemplateRef<HTMLUListElement>("list");
const { handle, row } = useDragSort(list, (from, to) => (rows.value = moveItem(rows.value, from, to)), { scrollPage: false });

async function add() {
  rows.value.push({ key: nextKey++, name: "", type: "text" });
  await nextTick();
  list.value?.lastElementChild?.querySelector("input")?.focus();
}
function remove(i: number) {
  const f = rows.value[i]!;
  const n = usedBy(f.id);
  if (!n || confirm(t("fields.confirmDelete", { name: f.name, n }))) rows.value.splice(i, 1);
}

const error = ref("");
const busy = ref(false);
async function save() {
  busy.value = true;
  error.value = "";
  try {
    await $fetch("/api/admin/fields", { method: "PUT", body: { fields: rows.value.map(({ id, name, type }) => ({ id, name, type })) } });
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
    <h2 class="text-[2rem] leading-tight">{{ t("fields.title") }}</h2>
    <p class="text-ink-soft">{{ t("fields.help") }}</p>

    <ul ref="list">
      <li v-for="(f, i) in rows" :key="f.key" class="flex items-center gap-2 py-1.5" v-bind="row(i)">
        <DragHandle :name="f.name || t('fields.new')" v-on="handle(i)" />
        <input v-model="f.name" class="field min-w-0 flex-1" type="text" maxlength="30" required :aria-label="t('fields.name')" :placeholder="t('fields.example')">
        <!-- the type is fixed once saved, as the drinks' answers depend on it -->
        <select v-model="f.type" class="field w-28! shrink-0 disabled:opacity-50" :disabled="!!f.id" :aria-label="t('fields.type')">
          <option value="text">{{ t("fields.text") }}</option>
          <option value="yesno">{{ t("fields.yesno") }}</option>
        </select>
        <button type="button" class="h-12 shrink-0 px-3 text-accent" :aria-label="t('categories.delete', { name: f.name || t('fields.new') })" @click="remove(i)">{{ t("delete") }}</button>
      </li>
    </ul>
    <button type="button" class="h-12 border border-line-strong px-6" @click="add">{{ t("fields.add") }}</button>

    <p v-if="error" role="alert" class="text-accent">{{ error }}</p>

    <div class="flex justify-end gap-2.5 pt-2">
      <button type="button" class="h-12 border border-line-strong px-6" @click="emit('cancel')">{{ t("cancel") }}</button>
      <button class="btn" :disabled="busy">{{ t("save") }}</button>
    </div>
  </form>
</template>
