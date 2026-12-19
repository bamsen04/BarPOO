<script setup lang="ts">
definePageMeta({ layout: "admin" });
const { t } = useI18n();
useHead({ title: t("nav.stats") });

const { data: stats, refresh } = await useFetch("/api/admin/stats");

// deletes every order, so the statistics and logs are empty and the next order is № 1
const clearing = ref(false);
async function startNewEvent() {
  clearing.value = true;
  try {
    await refresh(); // ask with the newest numbers
    const s = stats.value;
    if (!s) return alert(t("error")); // never delete without saying how much
    if (!confirm(t("event.confirm", { n: s.total, open: s.open }))) return;
    await $fetch("/api/admin/orders", { method: "DELETE" });
    await refresh();
    scrollTo({ top: 0 });
  } catch (e: any) {
    if (e?.statusCode === 401) return location.reload(); // login expired
    alert(t("error"));
  } finally {
    clearing.value = false;
  }
}

const tiles = computed(() => {
  const s = stats.value;
  if (!s) return [];
  const b = s.busiest;
  return [
    { label: t("stats.orders"), value: s.total, note: t("stats.open", { n: s.open }) },
    { label: t("stats.guests"), value: s.guests, note: t("stats.guestsNote") },
    { label: t("stats.withAlcohol"), value: `${s.alcoholPct} %`, note: t("stats.of", { n: s.withAlcohol, total: s.total }) },
    { label: t("stats.busiest"), value: b?.label ?? "–", note: b ? t("stats.count", { n: b.count }) : t("stats.noneYet") },
  ];
});
const split = (d: { none: number; single: number; double: number }) =>
  (["none", "single", "double"] as const).filter((l) => d[l]).map((l) => t(`stats.${l}`, { n: d[l] })).join(" · ");
</script>

<template>
  <main class="mx-auto max-w-240 px-5 pb-20">
    <h1 class="mt-10 mb-7 text-[clamp(2.4rem,8vw,3.5rem)] leading-[1.05]">{{ t("nav.stats") }}</h1>
    <template v-if="stats">
      <dl class="grid grid-cols-2 gap-x-6 gap-y-7 sm:grid-cols-4">
        <div v-for="tile in tiles" :key="tile.label">
          <dt class="eyebrow">{{ tile.label }}</dt>
          <dd class="mt-1 font-display text-[2rem] leading-tight whitespace-nowrap sm:text-[2.4rem]">{{ tile.value }}</dd>
          <dd class="text-sm text-muted">{{ tile.note }}</dd>
        </div>
      </dl>

      <section class="mt-14">
        <h2 class="border-b border-line pb-3 text-[1.75rem]">{{ t("stats.most") }}</h2>
        <p v-if="!stats.ordered.length" class="mt-4 text-muted">{{ t("stats.empty") }}</p>
        <ol>
          <li v-for="d in stats.ordered" :key="d.name" class="grid grid-cols-[1fr_2.5rem] items-center gap-x-4 gap-y-0.5 border-b border-line py-3 sm:grid-cols-[15rem_1fr_2.5rem]">
            <span class="col-span-full font-display text-lg sm:col-span-1">{{ d.name }}</span>
            <span class="block h-3.5 bg-accent" :style="{ width: `${(d.total / stats.max) * 100}%` }" />
            <b class="text-right font-semibold tabular-nums">{{ d.total }}</b>
            <small v-if="d.hasAlcohol" class="col-span-full text-sm text-muted sm:col-span-2 sm:col-start-2">{{ split(d) }}</small>
          </li>
        </ol>
      </section>

      <section class="mt-14">
        <h2 class="border-b border-line pb-3 text-[1.75rem]">{{ t("stats.never") }}</h2>
        <p v-if="!stats.notOrdered.length" class="mt-4 text-muted">{{ t("stats.allOrdered") }}</p>
        <ul>
          <li v-for="d in stats.notOrdered" :key="d.name" class="grid gap-x-4 gap-y-0.5 border-b border-line py-3 sm:grid-cols-[15rem_1fr]">
            <span class="font-display text-lg">{{ d.name }}</span>
            <span class="text-muted">{{ d.description }}</span>
          </li>
        </ul>
      </section>
    </template>

    <section class="mt-14">
      <h2 class="border-b border-line pb-3 text-[1.75rem]">{{ t("event.title") }}</h2>
      <p class="mt-4 text-ink-soft">{{ t("event.text") }}</p>
      <button type="button" class="mt-5 h-12 border border-accent px-6 text-accent disabled:opacity-40" :disabled="clearing" @click="startNewEvent">
        {{ t("event.start") }}
      </button>
    </section>
  </main>
</template>
