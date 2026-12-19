<script setup lang="ts">
// "Your order is on its way" – shown instead of the order form
defineProps<{ order: { id: number; name: string; drink: string }; ready: boolean; wait: Wait | null; paused: boolean }>();
defineEmits<{ again: [] }>();
</script>

<template>
  <section class="animate-rise pt-8 pb-2" aria-live="polite">
    <!-- a swaying glass while waiting, a drawn check when ready -->
    <svg v-if="ready" viewBox="0 0 72 72" aria-hidden="true" class="mb-2 size-18 animate-pop overflow-visible fill-none stroke-accent">
      <circle cx="36" cy="36" r="33" stroke-width="2" />
      <path pathLength="1" class="animate-draw [animation-delay:300ms] [stroke-dasharray:1]" d="M22 37l10 10 19-22" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" />
    </svg>
    <svg v-else viewBox="0 0 72 72" aria-hidden="true" class="mb-2 size-18 origin-[50%_90%] animate-sway overflow-visible fill-none stroke-accent stroke-3 [stroke-linecap:round] [stroke-linejoin:round]">
      <path d="M14 14h44L36 40z" /><path d="M36 40v18" /><path d="M24 60h24" />
    </svg>

    <p class="eyebrow">
      <span v-if="!ready" class="mr-2 inline-block size-2 animate-blink rounded-full bg-accent" />№ {{ order.id }} · {{ order.drink }}
    </p>
    <h2 class="mt-4 text-[clamp(2rem,8vw,3rem)] leading-[1.05]">{{ ready ? "Din drink er klar." : `Tak, ${order.name}.` }}</h2>
    <p v-if="!ready && paused" class="mt-4 text-xl font-semibold text-accent">Baren holder pause – du beholder din plads i køen.</p>
    <p v-else-if="!ready && wait" class="mt-4 text-xl">
      <b class="font-semibold text-accent">{{ waitLabel(wait) }}</b>
      <span v-if="wait.ahead" class="text-muted"> · {{ wait.ahead }} foran dig</span>
    </p>
    <p class="mt-4 mb-7 max-w-lg text-lg text-ink-soft">
      {{ ready
        ? "God fornøjelse! Vil du have en til, kan du bestille igen."
        : "Din bestilling er modtaget. Du kan bestille igen, når din drink er leveret." }}
    </p>
    <button v-if="ready" class="btn" @click="$emit('again')">Bestil en ny</button>
  </section>
</template>
