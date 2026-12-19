<script setup lang="ts">
// Order at the bar: pick a drink (dialog), type a name (its own screen), done – then it's ready for the next guest
definePageMeta({ layout: "admin" });
const { t, orderLabel } = useI18n();
useHead({ title: t("nav.kiosk") });

const { isOpen, refresh: refreshBar } = useBarStatus();
const [{ data: drinks, refresh: refreshDrinks }, { data: categories, refresh: refreshCategories }] = await Promise.all([
  useFetch<MenuDrink[]>("/api/drinks"),
  useFetch<Category[]>("/api/categories"),
]);

// keep the menu fresh, so changes from /admin/drinks show up by themselves
let menuTimer: ReturnType<typeof setInterval> | undefined;
onMounted(() => (menuTimer = setInterval(() => {
  refreshDrinks();
  refreshCategories();
}, 15_000)));
onUnmounted(() => clearInterval(menuTimer));

const filter = ref<AlcoholFilter>("all");
// the drinks under their category, in the order from /admin/drinks – empty categories are left out
const groups = computed(() => (categories.value ?? [])
  .map((c) => ({ ...c, drinks: (drinks.value ?? []).filter((d) => d.category === c.id && matchesFilter(d, filter.value)) }))
  .filter((c) => c.drinks.length));

const dialog = useTemplateRef<HTMLDialogElement>("dialog");
const drink = ref<MenuDrink | null>(null);
const name = ref("");
const alcohol = ref<Level>("none");
const error = ref("");
const sending = ref(false);
const sent = ref<string | null>(null); // drink name shown in the "Ordered" overlay
const wait = ref<Wait | null>(null);

const naming = ref(false); // the name screen is showing

watch(isOpen, (open) => {
  if (open) return;
  dialog.value?.close();
  naming.value = false;
});

function pick(d: MenuDrink) {
  drink.value = d;
  name.value = "";
  alcohol.value = d.alcoholLevels[0] ?? "none"; // "none", or "single" when alcohol is required
  dialog.value?.showModal();
}
function askName() {
  error.value = "";
  dialog.value?.close();
  naming.value = true;
}
function backToDrink() {
  naming.value = false;
  dialog.value?.showModal();
}

async function placeOrder() {
  const d = drink.value;
  const guest = name.value.trim();
  if (!d || !guest || sending.value) return;
  sending.value = true;
  error.value = "";
  try {
    const order = await $fetch("/api/orders", { method: "POST", body: { name: guest, drink: d.id, alcohol: alcohol.value } });
    dialog.value?.close();
    naming.value = false;
    wait.value ={ minutes: order.minutes, ahead: order.ahead };
    sent.value = orderLabel(d, alcohol.value);
    filter.value = "all"; // fresh start for the next guest
  } catch (e: any) {
    if (e?.statusCode === 401) return location.reload(); // login expired
    if (e?.statusCode === 423) return refreshBar(); // just paused → shows the pause screen
    if (e?.statusCode === 410) refreshDrinks();
    error.value = e?.statusCode === 409
      ? t("menu.nameTaken")
      : e?.statusCode === 410
        ? t("outOfIngredients", { drink: d.name })
        : t("error");
  } finally {
    sending.value = false;
  }
}
</script>

<template>
  <div>
    <main v-if="!isOpen" class="mx-auto max-w-6xl px-5 pb-20"><BarPaused /></main>
    <main v-else class="mx-auto max-w-6xl px-5 pb-20">
      <h1 class="mt-10 text-center text-[clamp(2.4rem,6vw,3.5rem)] leading-[1.05]">{{ t("menu.title") }}</h1>
      <WaitNow class="mt-3 mb-7 text-center text-lg" />

      <SurpriseMe :drinks="drinks ?? []" class="mb-5 text-center" @pick="pick" />
      <AlcoholFilterBar v-model="filter" class="justify-center" />

      <p v-if="!groups.length" class="mt-7 text-center text-ink-soft">{{ t("menu.emptyFilter") }}</p>
      <section v-for="c in groups" :key="c.id" :aria-labelledby="`category-${c.id}`" class="mt-10">
        <!-- the category name with a line on each side -->
        <div class="mb-5 flex items-center gap-5 before:h-px before:flex-1 before:bg-line-strong after:h-px after:flex-1 after:bg-line-strong">
          <h2 :id="`category-${c.id}`" class="text-center text-[1.75rem] leading-tight wrap-anywhere">{{ c.name }}</h2>
        </div>
        <!-- 1, 2 or 3 in a row like a grid, but flex so a row that isn't full is centered -->
        <div class="flex flex-wrap justify-center gap-4">
          <button
            v-for="d in c.drinks" :key="d.id" type="button" :disabled="d.disabled"
            class="flex min-h-40 w-full sm:w-[calc((100%-1rem)/2)] lg:w-[calc((100%-2rem)/3)] flex-col items-center justify-center border border-line-strong p-6 text-center transition enabled:hover:border-ink enabled:active:scale-[0.98] enabled:active:bg-surface disabled:cursor-not-allowed disabled:opacity-50"
            @click="pick(d)"
          >
            <span class="font-display text-[1.75rem] leading-[1.15] text-balance">{{ d.name }}</span>
            <span class="mt-2.5 text-pretty text-ink-soft">{{ d.description }}</span>
            <span v-if="d.disabled" class="mt-4 font-semibold">{{ t("unavailable") }}</span>
            <AlcoholBadge v-else :levels="d.alcoholLevels" class="mt-4" />
          </button>
        </div>
      </section>
    </main>

    <dialog
      ref="dialog" aria-labelledby="kiosk-drink"
      class="mx-auto mt-[8vh] w-[min(32rem,calc(100%-2.5rem))] bg-paper text-ink backdrop:bg-ink/50"
      @click.self="dialog?.close()"
    >
      <form v-if="drink" class="p-7" @submit.prevent="askName">
        <h2 id="kiosk-drink" class="text-[2rem] leading-tight">{{ drink.name }}</h2>
        <p class="mt-1.5 text-ink-soft">{{ drink.description }}</p>
        <AlcoholBadge :levels="drink.alcoholLevels" class="mt-3" />

        <fieldset v-if="drink.alcoholLevels.length" class="mt-6">
          <legend class="mb-2 eyebrow">{{ t(drink.alcoholLevels.includes("none") ? "choice.add" : "choice.amount") }}</legend>
          <div class="flex gap-2">
            <label v-for="level in drink.alcoholLevels" :key="level" class="relative flex-1 cursor-pointer">
              <input v-model="alcohol" type="radio" name="kiosk-alcohol" :value="level" class="peer absolute opacity-0">
              <span class="block border border-line-strong px-4 py-3 text-center transition-colors peer-checked:border-ink peer-checked:bg-ink peer-checked:text-paper peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-accent">
                {{ t(`choice.${level}`) }}
              </span>
            </label>
          </div>
        </fieldset>

        <div class="mt-7 flex gap-2.5">
          <button type="button" class="h-12 border border-line-strong px-6" @click="dialog?.close()">{{ t("cancel") }}</button>
          <button class="btn flex-1" autofocus>{{ t("menu.continue") }}</button>
        </div>
      </form>
    </dialog>

    <NameScreen
      v-if="naming && drink" v-model="name" :order="orderLabel(drink, alcohol)" :sending="sending" :error="error"
      @submit="placeOrder" @back="backToDrink"
    />

    <SentOverlay v-if="sent" :drink="sent" :wait="wait" @done="sent = null" />
  </div>
</template>
