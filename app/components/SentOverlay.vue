<script setup lang="ts">
// Full-screen "Ordered" confirmation: ring draws, fills, check appears, rays burst
// With a wait (the kiosk) it stays up longer, so there's time to read it
const props = defineProps<{ drink: string; wait?: Wait | null }>();
const emit = defineEmits<{ done: [] }>();
const { t, waitLabel } = useI18n();

const rays = Array.from({ length: 14 }, (_, k) => {
  const a = (k / 14) * Math.PI * 2;
  return { x1: Math.cos(a) * 58, y1: Math.sin(a) * 58, x2: Math.cos(a) * 72, y2: Math.sin(a) * 72 };
});

const out = ref(false);
const timers: ReturnType<typeof setTimeout>[] = [];
onMounted(() => {
  const show = props.wait ? 4500 : 2200;
  timers.push(setTimeout(() => (out.value = true), show), setTimeout(() => emit("done"), show + 450));
});
onUnmounted(() => timers.forEach(clearTimeout));
</script>

<template>
  <div
    class="fixed inset-0 z-50 flex flex-col items-center justify-center bg-paper transition-opacity duration-450"
    :class="{ 'opacity-0': out }" aria-live="polite"
  >
    <svg viewBox="0 0 100 100" aria-hidden="true" class="size-40 overflow-visible">
      <g transform="translate(50 50)">
        <line v-for="(r, k) in rays" :key="k" v-bind="r" class="animate-ray stroke-accent stroke-3 opacity-0" stroke-linecap="round" :style="{ animationDelay: `${750 + k * 25}ms` }" />
      </g>
      <circle class="origin-center animate-fill-in fill-ink [animation-delay:500ms]" cx="50" cy="50" r="48" />
      <circle pathLength="1" class="animate-draw fill-none stroke-ink stroke-[2.5] [stroke-dasharray:1]" cx="50" cy="50" r="50" transform="rotate(-90 50 50)" />
      <path pathLength="1" class="animate-draw fill-none stroke-paper stroke-5 [animation-delay:620ms] [stroke-dasharray:1]" d="M30 52l14 14 27-30" stroke-linecap="round" stroke-linejoin="round" />
    </svg>
    <h2 class="mt-7 animate-rise text-[2.4rem] [animation-delay:800ms]">{{ t("sent.title") }}</h2>
    <p class="mt-2 animate-rise text-muted [animation-delay:950ms]">{{ drink }}</p>
    <p v-if="wait" class="mt-5 animate-rise text-2xl font-semibold text-accent [animation-delay:1100ms]">{{ waitLabel(wait) }}</p>
  </div>
</template>
