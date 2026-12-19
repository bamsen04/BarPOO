<script setup lang="ts">
definePageMeta({ layout: "admin" });
useHead({ title: "The Tails – Statistik" });

const { data: stats, refresh } = await useFetch("/api/admin/stats");

// deletes every order, so the statistics and logs are empty and the next order is № 1
const clearing = ref(false);
async function startNewEvent() {
  clearing.value = true;
  try {
    await refresh(); // ask with the newest numbers
    const s = stats.value;
    const count = s ? `${s.total} ${s.total === 1 ? "bestilling" : "bestillinger"} (${s.open} i gang)` : "Alle bestillinger";
    if (!confirm(`Start nyt event?\n\n${count} bliver slettet sammen med statistik og Drink Logs. Det kan ikke fortrydes.\n\nMenuen bliver ikke ændret.`)) return;
    await $fetch("/api/admin/orders", { method: "DELETE" });
    await refresh();
    scrollTo({ top: 0 });
  } catch (e: any) {
    if (e?.statusCode === 401) return location.reload(); // login expired
    alert("Noget gik galt – prøv igen.");
  } finally {
    clearing.value = false;
  }
}

const tiles = computed(() => {
  const s = stats.value;
  if (!s) return [];
  const b = s.busiest;
  return [
    { label: "Bestillinger", value: s.total, note: `${s.open} ${s.open === 1 ? "åben" : "åbne"} nu` },
    { label: "Gæster", value: s.guests, note: "forskellige navne" },
    { label: "Med alkohol", value: `${s.alcoholPct} %`, note: `${s.withAlcohol} af ${s.total}` },
    { label: "Travleste time", value: b?.label ?? "–", note: b ? `${b.count} ${b.count === 1 ? "bestilling" : "bestillinger"}` : "ingen endnu" },
  ];
});
const split = (d: { none: number; single: number; double: number }) =>
  [d.none && `${d.none} uden alkohol`, d.single && `${d.single} enkelt`, d.double && `${d.double} dobbelt`].filter(Boolean).join(" · ");
</script>

<template>
  <main class="mx-auto max-w-240 px-5 pb-20">
    <h1 class="mt-10 mb-7 text-[clamp(2.4rem,8vw,3.5rem)] leading-[1.05]">Statistik</h1>
    <template v-if="stats">
      <dl class="grid grid-cols-2 gap-x-6 gap-y-7 sm:grid-cols-4">
        <div v-for="t in tiles" :key="t.label">
          <dt class="eyebrow">{{ t.label }}</dt>
          <dd class="mt-1 font-display text-[2rem] leading-tight whitespace-nowrap sm:text-[2.4rem]">{{ t.value }}</dd>
          <dd class="text-sm text-muted">{{ t.note }}</dd>
        </div>
      </dl>

      <section class="mt-14">
        <h2 class="border-b border-line pb-3 text-[1.75rem]">Mest bestilte</h2>
        <p v-if="!stats.ordered.length" class="mt-4 text-muted">Ingen bestillinger endnu</p>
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
        <h2 class="border-b border-line pb-3 text-[1.75rem]">Ikke bestilt endnu</h2>
        <p v-if="!stats.notOrdered.length" class="mt-4 text-muted">Alle drinks er blevet bestilt</p>
        <ul>
          <li v-for="d in stats.notOrdered" :key="d.name" class="grid gap-x-4 gap-y-0.5 border-b border-line py-3 sm:grid-cols-[15rem_1fr]">
            <span class="font-display text-lg">{{ d.name }}</span>
            <span class="text-muted">{{ d.description }}</span>
          </li>
        </ul>
      </section>
    </template>

    <section class="mt-14">
      <h2 class="border-b border-line pb-3 text-[1.75rem]">Nyt event</h2>
      <p class="mt-4 text-ink-soft">Sletter alle bestillinger, statistik og Drink Logs, og starter forfra fra № 1. Menuen bliver ikke ændret.</p>
      <button type="button" class="mt-5 h-12 border border-accent px-6 text-accent disabled:opacity-40" :disabled="clearing" @click="startNewEvent">
        Start nyt event
      </button>
    </section>
  </main>
</template>
