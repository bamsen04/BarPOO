<script setup lang="ts">
// One selectable drink on the guest page
defineProps<{ drink: MenuDrink }>();
const { t } = useI18n();
const selected = defineModel<string | null>("selected", { required: true });
const alcohol = defineModel<Level>("alcohol", { required: true });
</script>

<template>
  <div class="group relative animate-rise border-b border-line py-7 pl-10 transition-colors duration-250 hover:bg-surface/55">
    <!-- accent bar that slides in when selected -->
    <span
      class="absolute inset-y-0 -left-5 w-[3px] origin-top bg-accent transition-transform duration-350 ease-soft"
      :class="selected === drink.id ? 'scale-y-100' : 'scale-y-0'"
    />
    <input :id="`d-${drink.id}`" v-model="selected" type="radio" name="drink" :value="drink.id" :disabled="drink.disabled" class="absolute top-8.5 left-0 size-5 accent-ink">

    <label :for="`d-${drink.id}`" class="block" :class="drink.disabled ? 'cursor-not-allowed opacity-50' : 'cursor-pointer'">
      <h2 class="text-[1.75rem] leading-[1.15] transition duration-300" :class="{ 'text-accent': selected === drink.id, 'group-hover:translate-x-1': !drink.disabled }">
        {{ drink.name }}
      </h2>
      <p class="mt-2.5 max-w-136 text-pretty text-ink-soft">{{ drink.description }}</p>
      <p v-if="drink.disabled" class="mt-3 font-semibold">{{ t("unavailable") }}</p>
      <AlcoholBadge v-else :levels="drink.alcoholLevels" class="mt-3" />
    </label>

    <fieldset v-if="selected === drink.id && drink.alcoholLevels.length" class="mt-4 animate-rise [animation-duration:350ms]">
      <legend class="mb-2 eyebrow">{{ t(drink.alcoholLevels.includes("none") ? "choice.add" : "choice.amount") }}</legend>
      <div class="flex flex-wrap gap-2">
        <label v-for="level in drink.alcoholLevels" :key="level" class="relative cursor-pointer">
          <input v-model="alcohol" type="radio" name="alcohol" :value="level" class="peer absolute opacity-0">
          <span class="inline-block min-w-23 border border-line-strong px-4 py-3 text-center transition-colors peer-checked:border-ink peer-checked:bg-ink peer-checked:text-paper peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-accent">
            {{ t(`choice.${level}`) }}
          </span>
        </label>
      </div>
    </fieldset>
  </div>
</template>
