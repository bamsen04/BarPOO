<script setup lang="ts">
// Add a drink (no `drink` given) or edit one
const props = defineProps<{ drink: BarDrink | null; categories: Category[] }>();
const emit = defineEmits<{ saved: []; cancel: [] }>();

const d = props.drink;
const a = d?.alcohol;
const form = reactive({
  name: d?.name ?? "",
  description: d?.description ?? "",
  category: d?.category ?? props.categories[0]?.id ?? "",
  prep: d?.prep ?? "",
  recipe: d?.recipe.join("\n") ?? "",
  topUp: d?.topUp ?? "",
  kind: (!a ? "none" : a.required ? "required" : "optional") as "none" | "optional" | "required",
  spirit: a?.spirit ?? "",
  single: (a?.single ?? "") as number | "",
  double: (a?.double ?? "") as number | "",
  changes: a?.changes?.join("\n") ?? "",
});
const kinds = [
  { value: "none", label: "Alkoholfri" },
  { value: "optional", label: "Kan vælges" },
  { value: "required", label: "Altid med" },
] as const;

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
    error.value = e?.data?.data?.error ?? "Noget gik galt – prøv igen.";
  } finally {
    busy.value = false;
  }
}

function save() {
  const body = {
    name: form.name,
    description: form.description,
    category: form.category,
    prep: form.prep,
    recipe: form.recipe.split("\n"),
    topUp: form.topUp,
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
  if (d && confirm(`Slet ${d.name} fra menuen?`)) run(() => $fetch(`/api/admin/drinks/${d.id}`, { method: "DELETE" }));
}
</script>

<template>
  <form class="space-y-5 p-7" @submit.prevent="save">
    <h2 class="text-[2rem] leading-tight">{{ d ? d.name : "Ny drink" }}</h2>

    <label class="block">
      <span class="mb-2 block eyebrow">Navn</span>
      <input v-model="form.name" class="field" type="text" maxlength="60" required>
    </label>
    <label class="block">
      <span class="mb-2 block eyebrow">Beskrivelse til gæsterne</span>
      <input v-model="form.description" class="field" type="text" maxlength="200" placeholder="Cola + Ginger beer">
    </label>
    <label class="block">
      <span class="mb-2 block eyebrow">Kategori</span>
      <select v-model="form.category" class="field">
        <option v-for="c in categories" :key="c.id" :value="c.id">{{ c.name }}</option>
      </select>
    </label>
    <label class="block">
      <span class="mb-2 block eyebrow">Opskrift – én ingrediens pr. linje</span>
      <textarea v-model="form.recipe" class="field h-auto py-3" rows="5" required placeholder="2 cl Limejuice" />
    </label>
    <div class="grid gap-5 sm:grid-cols-2">
      <label class="block">
        <span class="mb-2 block eyebrow">Forberedelse</span>
        <input v-model="form.prep" class="field" type="text" maxlength="200">
      </label>
      <label class="block">
        <span class="mb-2 block eyebrow">Top op med</span>
        <input v-model="form.topUp" class="field" type="text" maxlength="200" placeholder="Danskvand">
      </label>
    </div>

    <fieldset>
      <legend class="mb-2 eyebrow">Alkohol</legend>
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
          <span class="mb-2 block eyebrow">Spiritus</span>
          <input v-model="form.spirit" class="field" type="text" maxlength="60" required placeholder="Vodka">
        </label>
        <label class="block">
          <span class="mb-2 block eyebrow">Enkelt, cl</span>
          <input v-model.number="form.single" class="field" type="number" min="0.5" max="50" step="0.5" required>
        </label>
        <label class="block">
          <span class="mb-2 block eyebrow">Dobbelt, cl</span>
          <input v-model.number="form.double" class="field" type="number" min="0.5" max="50" step="0.5">
        </label>
      </div>
      <p class="text-sm text-muted">Lad "Dobbelt" stå tom, hvis man kun kan få en enkelt.</p>
      <label class="block">
        <span class="mb-2 block eyebrow">Ændringer med alkohol – én pr. linje</span>
        <textarea v-model="form.changes" class="field h-auto py-3" rows="2" placeholder="10 cl Tranebærjuice i stedet for 12" />
      </label>
    </template>

    <p v-if="error" role="alert" class="text-accent">{{ error }}</p>

    <div class="flex gap-2.5 pt-2">
      <button v-if="d" type="button" class="h-12 px-3 text-accent" :disabled="busy" @click="remove">Slet</button>
      <button type="button" class="ml-auto h-12 border border-line-strong px-6" @click="emit('cancel')">Fortryd</button>
      <button class="btn" :disabled="busy">Gem</button>
    </div>
  </form>
</template>
