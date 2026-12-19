<script setup lang="ts">
// "Surprise me": choose a category and get a random drink from it. Nothing is ordered yet – the page opens the drink
const props = defineProps<{ drinks: MenuDrink[] }>();
const emit = defineEmits<{ pick: [drink: MenuDrink] }>();
const { t } = useI18n();
const { data: categories } = useFetch<Category[]>("/api/categories"); // shared with the page, which keeps it fresh

// only drinks that can be made right now
const groups = computed(() => (categories.value ?? [])
  .map((c) => ({ ...c, drinks: props.drinks.filter((d) => d.category === c.id && !d.disabled) }))
  .filter((c) => c.drinks.length));

const dialog = useTemplateRef<HTMLDialogElement>("dialog");
let last: string | undefined; // not the same drink twice in a row, when there are others

function surprise(drinks: MenuDrink[]) {
  const others = drinks.filter((d) => d.id !== last);
  const pool = others.length ? others : drinks;
  const drink = pool[Math.floor(Math.random() * pool.length)];
  if (!drink) return;
  last = drink.id;
  dialog.value?.close();
  emit("pick", drink);
}
</script>

<template>
  <div>
    <button v-if="groups.length" type="button" class="h-13 border border-accent px-6 font-display text-xl text-accent transition active:scale-[0.98]" @click="dialog?.showModal()">
      {{ t("surprise.title") }}
    </button>

    <dialog
      ref="dialog" aria-labelledby="surprise-title"
      class="m-auto w-[min(28rem,calc(100%-2.5rem))] bg-paper text-ink backdrop:bg-ink/50"
      @click.self="dialog?.close()"
    >
      <div class="p-7">
        <h2 id="surprise-title" class="text-[2rem] leading-tight">{{ t("surprise.title") }}</h2>
        <p class="mt-1.5 text-ink-soft">{{ t("surprise.intro") }}</p>
        <div class="mt-6 grid gap-2.5">
          <button
            v-for="c in groups" :key="c.id" type="button"
            class="min-h-14 border border-line-strong px-4 py-2 font-display text-xl wrap-anywhere transition hover:border-ink active:scale-[0.98] active:bg-surface"
            @click="surprise(c.drinks)"
          >
            {{ c.name }}
          </button>
        </div>
        <button type="button" class="mt-5 h-12 w-full text-ink-soft" @click="dialog?.close()">{{ t("cancel") }}</button>
      </div>
    </dialog>
  </div>
</template>
