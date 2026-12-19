<script setup lang="ts">
// The order being made: fills the right side of the bar. The recipe scrolls, the buttons stay at the bottom
const props = defineProps<{
  order: Order;
  fields: RecipeField[];
  drinkOf: (id: string) => Drink | undefined;
  nameOf: (drink: string) => string;
}>();
const { t, alcoholLabel } = useI18n();

const busy = ref(false); // finishing or cancelling
async function send(action: "finish" | "cancel") {
  busy.value = true;
  try {
    await $fetch<unknown>(`/api/admin/orders/${props.order.id}/${action}`, { method: "POST" }); // the live stream then removes the order
  } catch (e: any) {
    if (e?.statusCode === 401) return location.reload(); // login expired
    busy.value = false;
    alert(t("error"));
  }
}
function cancel() {
  if (confirm(t("bar.confirmCancel", { id: props.order.id, name: props.order.name }))) send("cancel");
}
</script>

<template>
  <section class="flex min-h-0 flex-col">
    <div class="min-h-0 flex-1 overflow-y-auto px-8 py-6">
      <p class="text-lg text-muted">№ {{ order.id }} · <b class="font-semibold text-ink wrap-anywhere">{{ order.name }}</b></p>
      <div v-for="(it, i) in order.items" :key="i" class="mt-2 mb-8">
        <div class="mb-6 flex flex-wrap items-center gap-x-5 gap-y-2">
          <h1 class="text-[clamp(2.2rem,4.5vw,3.2rem)] leading-[1.05] wrap-anywhere">{{ nameOf(it.drink) }}</h1>
          <span v-if="it.alcohol !== 'none'" class="bg-accent px-3 py-1.5 text-sm font-semibold tracking-[0.1em] text-white uppercase">
            {{ alcoholLabel(it.alcohol) }}
          </span>
        </div>
        <DrinkRecipe v-if="drinkOf(it.drink)" :drink="drinkOf(it.drink)!" :alcohol="it.alcohol" :fields="fields" />
      </div>
    </div>

    <div class="flex shrink-0 gap-3 border-t border-line px-8 py-4">
      <button type="button" class="h-16 border border-accent px-6 text-lg text-accent disabled:opacity-40" :disabled="busy" @click="cancel">{{ t("bar.cancel") }}</button>
      <button type="button" class="btn h-16 flex-1 text-xl" :disabled="busy" @click="send('finish')">{{ t("bar.finish") }}</button>
    </div>
  </section>
</template>
