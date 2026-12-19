<script setup lang="ts">
const { t } = useI18n();
const route = useRoute();
const digits = ref(["", "", "", ""]);
const boxes = useTemplateRef<HTMLInputElement[]>("boxes");
const error = ref("");
const busy = ref(false);

onMounted(() => boxes.value?.[0]?.focus());

function type(i: number, e: Event) {
  const input = e.target as HTMLInputElement;
  digits.value[i] = input.value.replace(/\D/g, "").slice(-1);
  input.value = digits.value[i]!;
  if (digits.value[i] && i < 3) boxes.value?.[i + 1]?.focus();
  if (digits.value.every(Boolean)) submit();
}
function back(i: number) {
  if (!digits.value[i] && i > 0) boxes.value?.[i - 1]?.focus();
}
function paste(e: ClipboardEvent) {
  const pasted = (e.clipboardData?.getData("text").match(/\d/g) ?? []).slice(0, 4);
  if (!pasted.length) return;
  e.preventDefault();
  pasted.forEach((d, i) => (digits.value[i] = d));
  boxes.value?.[Math.min(pasted.length, 3)]?.focus();
  if (pasted.length === 4) submit();
}

async function submit() {
  if (busy.value) return;
  busy.value = true;
  error.value = "";
  try {
    await $fetch("/api/pin", { method: "POST", body: { pin: digits.value.join("") } });
    // back to the page they asked for – only ever a path on this site
    const to = String(route.query.to ?? "/");
    location.replace(/^\/[a-z]/i.test(to) ? to : "/");
  } catch (e: any) {
    error.value = e?.data?.error ?? t("error");
    digits.value = ["", "", "", ""];
    boxes.value?.[0]?.focus();
    busy.value = false;
  }
}
</script>

<template>
  <main class="mx-auto max-w-104 px-5 pt-6 pb-20 text-center">
    <h1 class="mt-10 animate-rise text-[2.2rem] [animation-delay:100ms]">{{ t("pin.title") }}</h1>
    <p class="mt-3 mb-8 animate-rise text-ink-soft [animation-delay:200ms]">{{ t("pin.text") }}</p>
    <div class="animate-rise [animation-delay:300ms]">
      <div class="flex justify-center gap-3" :class="{ 'animate-shake': error }">
        <input
          v-for="(_, i) in digits" :key="i" ref="boxes" :value="digits[i]"
          inputmode="numeric" pattern="[0-9]*" maxlength="1" :autocomplete="i === 0 ? 'one-time-code' : 'off'" :aria-label="t('pin.digit', { n: i + 1 })"
          class="h-19 w-16 border text-center font-display text-[2.2rem] focus:border-ink focus:bg-surface focus:outline-none"
          :class="error ? 'border-accent' : 'border-line-strong'"
          @input="type(i, $event)" @keydown.backspace="back(i)" @paste="paste"
        >
      </div>
    </div>
    <p role="alert" class="mt-5 min-h-6 text-[0.95rem] text-accent">{{ error }}</p>
  </main>
</template>
