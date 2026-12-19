<script setup lang="ts">
// Made for a tablet: the orders to the left, the recipe for the current one to the right, and nothing but those two scroll
definePageMeta({ layout: "admin", ownHeader: true });
const { t, alcoholLabel } = useI18n();
useHead({ title: t("nav.bar") });
const openMenu = inject<() => void>("openMenu"); // from the layout

const { isOpen, refresh: refreshBar } = useBarStatus();
const { soundOn, ding, turnOn } = useDing();
let newest: number | null = null; // time of the newest order seen (ids start over at a new event); null until the first load, which shouldn't ding
const [{ data: drinks, refresh: refreshDrinks }, { data: fields, refresh: refreshFields }, { data: notes, refresh: refreshNotes }] = await Promise.all([
  useFetch<BarDrink[]>("/api/admin/recipes"),
  useFetch<RecipeField[]>("/api/admin/fields"),
  useFetch<Note[]>("/api/admin/notes"),
]);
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

// the order shown to the right: the one that was pressed, otherwise the oldest
const selected = ref<number | null>(null);
const current = computed(() => open.value.find((o) => o.id === selected.value) ?? open.value[0]);

const notesDialog = useTemplateRef<HTMLDialogElement>("notesDialog");
function openNotes() {
  refreshNotes();
  notesDialog.value?.showModal();
}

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
    if (!data.open.some((o) => o.id === selected.value)) selected.value = null; // finished → back to the oldest
    now.value = Date.now();
    loaded.value = true;
    refreshDrinks(); // the recipes may have been edited since the page was opened
    refreshFields();
  };
});
onUnmounted(() => {
  events?.close();
  clearInterval(clock);
});
</script>

<template>
  <!-- on a phone the two parts are under each other, and the page scrolls as usual -->
  <div class="flex flex-col md:h-dvh">
    <div class="flex shrink-0 items-center gap-6 border-b border-line px-5 py-2 max-md:flex-wrap">
      <AppBanner button small @click="openMenu?.()" />
      <!-- scrolls sideways, so a busy night doesn't take space from the recipe -->
      <div class="flex min-w-0 flex-1 gap-6 overflow-x-auto whitespace-nowrap">
        <span v-for="(n, id) in tally" :key="id" class="animate-rise text-[0.95rem]">
          <b class="mr-1.5 font-display text-xl font-medium">{{ n }}×</b>{{ nameOf(String(id)) }}
        </span>
      </div>
      <div class="flex shrink-0 items-center gap-3">
        <button type="button" class="h-11 border border-line-strong px-4" @click="openNotes">{{ t("nav.notes") }}</button>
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
    <p v-if="!isOpen" role="status" class="shrink-0 bg-accent px-5 py-3 font-semibold text-white">
      {{ t("bar.paused") }}
    </p>

    <main class="grid min-h-0 flex-1 md:grid-cols-[clamp(16rem,32%,24rem)_minmax(0,1fr)]">
      <aside class="min-h-0 overflow-x-hidden overflow-y-auto border-line max-md:order-last max-md:border-t md:border-r">
        <TransitionGroup tag="div" leave-active-class="transition duration-300" leave-to-class="-translate-x-4 opacity-0">
          <OrderRow
            v-for="o in open" :key="o.id" :order="o" :now="now" :active="o.id === current?.id" :name-of="nameOf"
            @click="selected = o.id"
          />
        </TransitionGroup>
        <details v-if="done.length" class="px-5 py-6">
          <summary class="eyebrow">{{ t("bar.done") }}</summary>
          <div v-for="o in done" :key="o.id" class="border-b border-line py-2.5 text-sm text-muted wrap-anywhere">№ {{ o.id }} {{ o.name }} – {{ summary(o) }}</div>
        </details>
      </aside>

      <CurrentOrder v-if="current" :key="current.id" :order="current" :fields="fields ?? []" :drink-of="drinkOf" :name-of="nameOf" />
      <p v-else-if="loaded" class="animate-rise self-center px-8 py-16 text-center font-display text-3xl text-muted">{{ t("bar.empty") }}</p>
    </main>

    <dialog
      ref="notesDialog" aria-labelledby="notes-title"
      class="m-auto w-[min(44rem,calc(100%-2.5rem))] bg-paper text-ink backdrop:bg-ink/50"
      @click.self="notesDialog?.close()"
    >
      <div class="p-7">
        <div class="flex items-center justify-between gap-4">
          <h2 id="notes-title" class="text-[2rem] leading-tight">{{ t("nav.notes") }}</h2>
          <button type="button" class="h-12 border border-line-strong px-6" @click="notesDialog?.close()">{{ t("close") }}</button>
        </div>
        <p v-if="!notes?.length" class="mt-5 text-ink-soft">{{ t("notes.empty") }}</p>
        <details v-for="n in notes" :key="n.id" class="mt-4 border-t border-line pt-4">
          <summary class="font-display text-xl wrap-anywhere">{{ n.title }}</summary>
          <MarkdownText :text="n.text" class="mt-3 text-lg" />
        </details>
      </div>
    </dialog>
  </div>
</template>
