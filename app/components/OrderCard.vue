<script setup lang="ts">
// Compact order row for the bar (iPad, landscape). The recipe opens underneath.
const props = defineProps<{
  order: Order;
  now: number;
  drinkOf: (id: string) => Drink | undefined;
  first: boolean; // the top order always shows its recipe
}>();

const { t, locale, alcoholLabel } = useI18n();
const showRecipe = ref(false);
const busy = ref(false); // finishing or cancelling

const time = computed(() => new Date(props.order.createdAt).toLocaleTimeString(locale,{ hour: "2-digit", minute: "2-digit" }));
const ago = computed(() => {
  const m = Math.floor((props.now - props.order.createdAt) / 60_000);
  return m < 1 ? t("bar.justNow") : t("bar.ago", { n: m });
});

async function send(action: "finish" | "cancel") {
  busy.value = true;
  try {
    await $fetch<unknown>(`/api/admin/orders/${props.order.id}/${action}`, { method: "POST" }); // the live stream then removes the row
  } catch {
    busy.value = false;
    alert(t("error"));
  }
}
function cancel() {
  if (confirm(t("bar.confirmCancel", { id: props.order.id, name: props.order.name }))) send("cancel");
}
</script>

<template>
  <section class="animate-slide-in border-b border-line">
    <div class="grid grid-cols-[3.2rem_minmax(7rem,11rem)_8.5rem_1fr_auto] items-center gap-4 py-2.5">
      <span class="font-display text-muted">№ {{ order.id }}</span>
      <h2 class="text-[1.45rem] leading-[1.1] wrap-anywhere">{{ order.name }}</h2>
      <span class="text-sm text-muted">{{ time }} · {{ ago }}</span>

      <div class="flex flex-wrap gap-x-6 gap-y-1.5">
        <span v-for="(it, i) in order.items" :key="i" class="inline-flex items-center gap-3">
          <strong class="font-display text-[1.45rem] font-medium">{{ drinkOf(it.drink)?.name ?? nameFromId(it.drink) }}</strong>
          <span v-if="it.alcohol !== 'none'" class="border border-accent px-2 py-1 text-xs font-semibold tracking-[0.12em] text-accent uppercase">
            {{ alcoholLabel(it.alcohol) }}
          </span>
        </span>
      </div>

      <div class="flex gap-2.5">
        <button v-if="!first" class="h-11 border px-4 whitespace-nowrap" :class="showRecipe ? 'border-ink' : 'border-line-strong'" :aria-expanded="showRecipe" @click="showRecipe = !showRecipe">
          {{ t("bar.recipe") }} {{ showRecipe ? "▴" : "▾" }}
        </button>
        <button class="h-11 border border-accent px-4 whitespace-nowrap text-accent disabled:opacity-40" :disabled="busy" @click="cancel">{{ t("bar.cancel") }}</button>
        <button class="btn h-11 px-7" :disabled="busy" @click="send('finish')">{{ t("bar.finish") }}</button>
      </div>
    </div>

    <div v-if="first || showRecipe" class="animate-rise pb-4 pl-[3.2rem] [animation-duration:300ms]">
      <template v-for="(it, i) in order.items" :key="i">
        <DrinkRecipe v-if="drinkOf(it.drink)" :drink="drinkOf(it.drink)!" :alcohol="it.alcohol" />
      </template>
    </div>
  </section>
</template>
