<script setup lang="ts">
definePageMeta({ layout: "admin" });
useHead({ title: "The Tails – Drink Logs" });

const { data: guests } = await useFetch<GuestLog[]>("/api/admin/logs");
</script>

<template>
  <main class="mx-auto max-w-240 px-5 pb-20">
    <h1 class="mt-10 mb-7 text-[clamp(2.4rem,8vw,3.5rem)] leading-[1.05]">Drink Logs</h1>
    <p v-if="!guests?.length" class="text-muted">Ingen bestillinger endnu</p>

    <section v-for="g in guests" :key="g.name" class="grid gap-x-4 gap-y-3 border-t border-line py-5 sm:grid-cols-[15rem_1fr]">
      <div>
        <h2 class="text-2xl leading-tight wrap-anywhere">{{ g.name }}</h2>
        <p class="mt-1 text-sm text-muted">
          <b class="font-semibold text-ink">{{ g.total }} {{ g.total === 1 ? "drink" : "drinks" }}</b>
          <template v-if="g.withAlcohol"> · {{ g.withAlcohol }} med alkohol</template>
        </p>
      </div>

      <ol class="space-y-2">
        <li v-for="(d, i) in g.drinks" :key="i" class="flex flex-wrap items-baseline gap-x-3">
          <span class="w-28 shrink-0 text-sm text-muted tabular-nums">{{ d.time }}</span>
          <span>{{ d.drink }}</span>
          <span v-if="d.alcohol !== 'none'" class="text-sm text-accent">{{ ALCOHOL_LABEL[d.alcohol] }}</span>
          <span v-if="d.open" class="text-sm text-muted">i gang</span>
        </li>
      </ol>
    </section>
  </main>
</template>
