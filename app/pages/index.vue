<script setup lang="ts">
useHead({ title: "The Tails – Bestil en drink" });

// the numbers start over at a new event, so createdAt tells whether № 1 is still the same order (missing on older ones)
type Waiting = { id: number; createdAt?: number; name: string; drink: string };
const { isOpen, refresh: refreshBar } = useBarStatus();
const { data: drinks, refresh: refreshDrinks } = await useFetch<MenuDrink[]>("/api/drinks");

const name = ref("");
const selected = ref<string | null>(null);
const alcohol = ref<Level>("none");
const drink = computed(() => drinks.value?.find((d) => d.id === selected.value));
// first choice is "none", or "single" when alcohol is required
watch(selected, () => (alcohol.value = drink.value?.alcoholLevels[0] ?? "none"));
// the menu is refreshed while the page is open – let go of a drink that has just been turned off
watch(drinks, () => {
  if (drink.value?.disabled)selected.value = null;
});

const filter = ref<AlcoholFilter>("all");
const category = ref("all"); // or the id of a category
const visible = computed(() => drinks.value?.filter((d) =>
  (category.value === "all" || d.category === category.value) && matchesFilter(d, filter.value)) ?? []);
const intro = ref(true); // the staggered entrance is only for the first view, not when filtering
watch([filter, category], () => {
  intro.value = false;
  if (!visible.value.some((d) => d.id === selected.value)) selected.value = null; // never order a hidden drink
});

// "Overrask mig" has picked a drink: select it and show it – the guest still orders it themselves
async function showSurprise(d: MenuDrink) {
  filter.value = "all";
  category.value = d.category;
  selected.value = d.id;
  alcohol.value = d.alcoholLevels[0] ?? "none"; // start over, also when this drink was already selected with alcohol
  await nextTick();
  document.getElementById(`d-${d.id}`)?.scrollIntoView({ block: "center", behavior: "smooth" });
}

// the name screen, after the drink is chosen – closes if the drink is turned off or the bar is paused
const naming = ref(false);
watch([drink, isOpen], () => {
  if (!drink.value || !isOpen.value) naming.value = false;
});

// ---- remembered order (so the page survives a refresh while waiting) ----
const KEY = "tails-order";
const store = {
  get(): Waiting | null { try { return JSON.parse(localStorage.getItem(KEY)!); } catch { return null; } },
  set(v: Waiting | null) { try { v ? localStorage.setItem(KEY, JSON.stringify(v)) : localStorage.removeItem(KEY); } catch {} },
};

const waiting = ref<Waiting | null>(null);
const ready = ref(false);
const wait = ref<Wait | null>(null);
let timer: ReturnType<typeof setTimeout> | undefined;

async function poll() {
  if (!waiting.value) return;
  try {
    const { id, createdAt } = waiting.value;
    const order = await $fetch<Wait & { status: string; createdAt: number }>(`/api/orders/${id}`);
    if (createdAt && order.createdAt !== createdAt) return orderAgain(); // someone else's, from a new event
    ready.value = order.status === "done";
    wait.value = { minutes: order.minutes, ahead: order.ahead };
    if (ready.value) return;
  } catch (e: any) {
    if (e?.statusCode === 404) return orderAgain(); // order no longer exists
    if (e?.statusCode === 401) return location.reload(); // login expired → PIN page
  }
  timer = setTimeout(poll, 3000);
}

function orderAgain() {
  clearTimeout(timer);
  store.set(null);
  waiting.value = null;
  wait.value = null;
  ready.value = false;
  selected.value = null;
  scrollTo({ top: 0 });
}

// ---- place the order ----
const sending = ref(false);
const sent = ref<string | null>(null); // drink name shown in the "Bestilt" overlay

async function placeOrder() {
  const d = drink.value;
  const guest = name.value.trim();
  if (!d || !guest || sending.value) return;
  sending.value = true;
  try {
    const order = await $fetch("/api/orders", { method: "POST", body: { name: guest, drink: d.id, alcohol: alcohol.value } });
    naming.value = false;
    sent.value = orderLabel(d, alcohol.value);
    waiting.value = { id: order.id, createdAt: order.createdAt, name: guest, drink: sent.value };
    wait.value = { minutes: order.minutes, ahead: order.ahead };
    ready.value = false;
    store.set(waiting.value);
    scrollTo({ top: 0 });
    poll();
  } catch (e: any) {
    if (e?.statusCode === 401) return location.reload();
    if (e?.statusCode === 423) return refreshBar(); // just paused → shows the pause screen
    if (e?.statusCode === 410) refreshDrinks();
    alert(e?.statusCode === 409
      ? "Du har allerede en bestilling på vej – vent til den er leveret."
      : e?.statusCode === 410
        ? `Vi mangler desværre ingredienser til ${d.name} – vælg en anden.`
        : "Noget gik galt – prøv igen.");
  } finally {
    sending.value = false;
  }
}

let menuTimer: ReturnType<typeof setInterval> | undefined;
onMounted(() => {
  waiting.value = store.get();
  poll();
  menuTimer = setInterval(() => refreshDrinks(), 15_000);
});
onUnmounted(() => {
  clearTimeout(timer);
  clearInterval(menuTimer);
});
</script>

<template>
  <div>
    <main class="mx-auto max-w-6xl px-5 pb-35">
      <StatusPanel v-if="waiting" :order="waiting" :ready="ready" :wait="wait" :paused="!isOpen" @again="orderAgain" />
      <BarPaused v-else-if="!isOpen" />

      <form v-else id="order-form" @submit.prevent="naming = !!drink">
        <section class="pt-12 pb-10">
          <h1 class="mt-5 animate-rise text-[clamp(2.6rem,11vw,4.5rem)] leading-[1.02] [animation-delay:100ms]">
            Hvad har du lyst til at drikke?
          </h1>
          <p class="mt-5 max-w-136 animate-rise text-lg text-pretty text-ink-soft [animation-delay:250ms]">
            Vælg én drink og skriv dit navn. Når den er leveret, kan du bestille igen.
          </p>
          <WaitNow class="mt-5 animate-rise text-lg [animation-delay:350ms]" />
        </section>

        <SurpriseMe :drinks="drinks ?? []" class="mb-9 animate-rise [animation-delay:400ms]" @pick="showSurprise" />

        <CategoryTabs v-model="category" :drinks="drinks ?? []" class="mb-5 animate-rise [animation-delay:450ms]" />
        <AlcoholFilterBar v-model="filter" class="mb-6 animate-rise [animation-delay:450ms]" />

        <div class="border-t border-line">
          <p v-if="!visible.length" class="py-7 text-ink-soft">Ingen drinks her – prøv en anden kategori.</p>
          <DrinkOption
            v-for="(d, i) in visible" :key="d.id"
            v-model:selected="selected" v-model:alcohol="alcohol"
            :drink="d" :style="{ animationDelay: intro ? `${500 + i * 90}ms` : '0ms' }"
          />
        </div>
      </form>
    </main>

    <div v-if="!waiting && isOpen" class="fixed inset-x-0 bottom-0 border-t border-line bg-paper py-3.5">
      <div class="mx-auto max-w-6xl px-5">
        <button form="order-form" class="btn w-full max-w-136" :disabled="!drink">
          {{ drink ? `Videre med ${orderLabel(drink, alcohol)}` : "Vælg en drink" }}
        </button>
      </div>
    </div>

    <NameScreen
      v-if="naming && drink" v-model="name" :order="orderLabel(drink, alcohol)" :sending="sending"
      @submit="placeOrder" @back="naming = false"
    />

    <SentOverlay v-if="sent" :drink="sent" @done="sent = null" />
  </div>
</template>
