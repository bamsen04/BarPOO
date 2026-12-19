<script setup lang="ts">
// Add a drink (no `drink` given) or edit one
const props = defineProps<{ drink: BarDrink | null; categories: Category[]; fields: RecipeField[]; drinks: BarDrink[] }>();
const emit = defineEmits<{ saved: []; cancel: [] }>();
const { t } = useI18n();

const d = props.drink;
const a = d?.alcohol;
const form = reactive({
  name: d?.name ?? "",
  description: d?.description ?? "",
  category: d?.category ?? props.categories[0]?.id ?? "",
  fields: Object.fromEntries(props.fields.map((f) => [f.id, d?.fields[f.id] ?? ""])) as RecipeFieldValues, // "" = not filled in
  steps: d?.steps ?? "",
  garnish: d?.garnish ?? "",
  kind: (!a ? "none" : a.required ? "required" : "optional") as "none" | "optional" | "required",
  spirit: a?.spirit ?? "",
  single: (a?.single ?? "") as number | "",
  double: (a?.double ?? "") as number | "",
  changes: a?.changes?.join("\n") ?? "",
});
const kinds = [
  { value: "none", label: t("form.kindNone") },
  { value: "optional", label: t("form.kindOptional") },
  { value: "required", label: t("form.kindRequired") },
] as const;

// what the other drinks say in a text field, as suggestions: "Coupe", "Highball" …
const used = (id: string) => [...new Set(props.drinks.map((x) => x.fields[id]).filter((v) => typeof v === "string"))].sort();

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

function save() {
  const body = {
    name: form.name,
    description: form.description,
    category: form.category,
    fields: form.fields,
    steps: form.steps,
    garnish: form.garnish,
    alcohol: form.kind === "none" ? null : {
      spirit: form.spirit,
      single: form.single,
      double: form.double,
      changes: form.changes.split("\n"),
      required: form.kind === "required",
    },
  };
  return run(() => d
    ? $fetch(`/api/admin/drinks/${d.id}`, { method: "PUT", body })
    : $fetch("/api/admin/drinks", { method: "POST", body }));
}

function remove() {
  if (d && confirm(t("form.confirmDelete", { drink: d.name }))) run(() => $fetch(`/api/admin/drinks/${d.id}`, { method: "DELETE" }));
}
</script>

<template>
  <form class="space-y-5 p-7" @submit.prevent="save">
    <h2 class="text-[2rem] leading-tight">{{ d ? d.name : t("edit.new") }}</h2>

    <label class="block">
      <span class="mb-2 block eyebrow">{{ t("name") }}</span>
      <input v-model="form.name" class="field" type="text" maxlength="60" required>
    </label>
    <label class="block">
      <span class="mb-2 block eyebrow">{{ t("form.description") }}</span>
      <input v-model="form.description" class="field" type="text" maxlength="200" placeholder="Cola + Ginger beer">
    </label>
    <label class="block">
      <span class="mb-2 block eyebrow">{{ t("form.category") }}</span>
      <select v-model="form.category" class="field">
        <option v-for="c in categories" :key="c.id" :value="c.id">{{ c.name }}</option>
      </select>
    </label>

    <!-- the bar's own fields, see FieldForm -->
    <div v-if="fields.length" class="grid gap-5 sm:grid-cols-2">
      <label v-for="f in fields" :key="f.id" class="block">
        <span class="mb-2 block eyebrow">{{ f.name }}</span>
        <select v-if="f.type === 'yesno'" v-model="form.fields[f.id]" class="field">
          <option value="">–</option>
          <option :value="true">{{ t("yes") }}</option>
          <option :value="false">{{ t("no") }}</option>
        </select>
        <template v-else>
          <input v-model="form.fields[f.id]" class="field" type="text" maxlength="60" :list="`field-${f.id}`" autocomplete="off">
          <datalist :id="`field-${f.id}`"><option v-for="v in used(f.id)" :key="v" :value="v" /></datalist>
        </template>
      </label>
    </div>

    <MarkdownInput v-model="form.steps" :label="t('form.steps')" :placeholder="t('form.stepsExample')" required />
    <label class="block">
      <span class="mb-2 block eyebrow">{{ t("recipe.garnish") }}</span>
      <input v-model="form.garnish" class="field" type="text" maxlength="200" :placeholder="t('form.garnishExample')">
    </label>

    <fieldset>
      <legend class="mb-2 eyebrow">{{ t("form.alcohol") }}</legend>
      <div class="flex gap-2">
        <label v-for="k in kinds" :key="k.value" class="relative flex-1 cursor-pointer">
          <input v-model="form.kind" type="radio" name="kind" :value="k.value" class="peer absolute opacity-0">
          <span class="block border border-line-strong px-2 py-3 text-center transition-colors peer-checked:border-ink peer-checked:bg-ink peer-checked:text-paper peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-accent">{{ k.label }}</span>
        </label>
      </div>
    </fieldset>

    <template v-if="form.kind !== 'none'">
      <div class="grid grid-cols-2 gap-5 sm:grid-cols-[1fr_7rem_7rem]">
        <label class="col-span-2 block sm:col-span-1">
          <span class="mb-2 block eyebrow">{{ t("form.spirit") }}</span>
          <input v-model="form.spirit" class="field" type="text" maxlength="60" required placeholder="Vodka">
        </label>
        <label class="block">
          <span class="mb-2 block eyebrow">{{ t("form.single") }}</span>
          <input v-model.number="form.single" class="field" type="number" min="0.5" max="50" step="0.5" required>
        </label>
        <label class="block">
          <span class="mb-2 block eyebrow">{{ t("form.double") }}</span>
          <input v-model.number="form.double" class="field" type="number" min="0.5" max="50" step="0.5">
        </label>
      </div>
      <p class="text-sm text-muted">{{ t("form.doubleHelp") }}</p>
      <label class="block">
        <span class="mb-2 block eyebrow">{{ t("form.changes") }}</span>
        <textarea v-model="form.changes" class="field h-auto py-3" rows="2" :placeholder="t('form.changesExample')" />
      </label>
    </template>

    <p v-if="error" role="alert" class="text-accent">{{ error }}</p>

    <div class="flex gap-2.5 pt-2">
      <button v-if="d" type="button" class="h-12 px-3 text-accent" :disabled="busy" @click="remove">{{ t("delete") }}</button>
      <button type="button" class="ml-auto h-12 border border-line-strong px-6" @click="emit('cancel')">{{ t("cancel") }}</button>
      <button class="btn" :disabled="busy">{{ t("save") }}</button>
    </div>
  </form>
</template>
