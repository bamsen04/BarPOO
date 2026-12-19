<script setup lang="ts">
definePageMeta({ layout: "admin" });
const { t, alcoholLabel } = useI18n();
useHead({ title: t("nav.bar") });

const { isOpen, refresh: refreshBar } = useBarStatus();
const { soundOn, ding, turnOn } = useDing();
let newest: number | null = null; // time of the newest order seen (ids start over at a new event); null until the first load, which shouldn't ding
const { data: drinks, refresh: refreshDrinks } = await useFetch<BarDrink[]>("/api/admin/recipes");
const drinkOf = (id: string) => drinks.value?.find((d) => d.id === id);
const nameOf = (id: string) => drinkOf(id)?.name ?? nameFromId(id);

// pause the bar: guests can't order, but orders already in the queue stay
const switching = ref(false);
async function toggleBar() {
  switching.value = true;
  try {
    await $fetch("/api/admin/bar", { method: "POST", body: { open: !isOpen.value } });
    await refreshBar();
  } catch (e: any) {
    if (e?.statusCode === 401) return location.reload(); // login expired
    alert(t("error"));
  } finally {
    switching.value = false;
  }
}

const open = ref<Order[]>([]);
const done = ref<Order[]>([]);
const loaded = ref(false);
const live = ref(false);
const now = ref(0); // ticks so "x min ago" stays fresh

// running total of drinks to make
const tally = computed(() => {
  const counts: Record<string, number> = {};
  for (const o of open.value) for (const i of o.items) counts[i.drink] = (counts[i.drink] ?? 0) + 1;
  return counts;
});
const summary = (o: Order) =>
  o.items.map((i) => nameOf(i.drink) + (i.alcohol !== "none" ? ` (${alcoholLabel(i.alcohol).toLowerCase()})` : "")).join(", ");

let events: EventSource | undefined;
let clock: ReturnType<typeof setInterval> | undefined;
onMounted(() => {
  clock = setInterval(() => (now.value = Date.now()), 30_000);

  events = new EventSource("/api/admin/events");
  events.onopen = () => (live.value = true);
  events.onerror = () => (live.value = false);
  events.onmessage = (e) => {
    const data: OrderOverview = JSON.parse(e.data);
    const latest = Math.max(0, ...data.open.map((o) => o.createdAt));
    if (newest !== null && latest > newest) ding();
    newest = Math.max(newest ?? 0, latest);
    open.value = data.open;
    done.value = data.done;
    now.value = Date.now();
    loaded.value = true;
    refreshDrinks(); // the recipes may have been edited since the page was opened
  };
});
onUnmounted(() => {
  events?.close();
  clearInterval(clock);
});
</script>

<template>
  <div>
    <div class="flex min-h-11 items-center justify-between gap-6 border-b border-line px-8 py-2">
      <div class="flex flex-wrap gap-6">
        <span v-for="(n, id) in tally" :key="id" class="animate-rise text-[0.95rem]">
          <b class="mr-1.5 font-display text-xl font-medium">{{ n }}×</b>{{ nameOf(String(id)) }}
        </span>
      </div>
      <div class="flex items-center gap-5">
        <button v-if="!soundOn" type="button" class="h-11 border border-accent px-4 whitespace-nowrap text-accent" @click="turnOn">
          {{ t("bar.sound") }}
        </button>
        <button
          type="button" class="h-11 border px-4 whitespace-nowrap disabled:opacity-40" :disabled="switching"
          :class="isOpen ? 'border-line-strong' : 'border-ok bg-ok text-white'" @click="toggleBar"
        >
          {{ t(isOpen ? "bar.pause" : "bar.open") }}
        </button>
        <span class="eyebrow whitespace-nowrap">
          <i class="mr-2 inline-block size-2 rounded-full" :class="live ? 'animate-blink bg-ok' : 'bg-line'" />{{ t("bar.live") }}
        </span>
      </div>
    </div>
    <p v-if="!isOpen" role="status" class="bg-accent px-8 py-3 font-semibold text-white">
      {{ t("bar.paused") }}
    </p>

    <main class="px-8 pb-15">
      <TransitionGroup tag="div" leave-active-class="transition duration-300" leave-to-class="-translate-x-4 opacity-0">
        <OrderCard v-for="(o, i) in open" :key="o.id" :first="i === 0" :order="o" :now="now" :drink-of="drinkOf" />
      </TransitionGroup>
      <p v-if="loaded && !open.length" class="animate-rise py-16 text-center font-display text-2xl text-muted">{{ t("bar.empty") }}</p>

      <details class="mt-14">
        <summary class="eyebrow">{{ t("bar.done") }}</summary>
        <div v-for="o in done" :key="o.id" class="border-b border-line py-2.5 text-muted">№ {{ o.id }} {{ o.name }} – {{ summary(o) }}</div>
      </details>
    </main>
  </div>
</template>
