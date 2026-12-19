<script setup lang="ts">
useHead({ title: "The Tails – Admin" });

const route = useRoute();
const { data } = await useFetch("/api/admin/login");
const password = ref("");
const error = ref("");
const busy = ref(false);

async function submit() {
  busy.value = true;
  error.value = "";
  try {
    await $fetch("/api/admin/login", { method: "POST", body: { password: password.value } });
    // back to the admin page they asked for
    const to = String(route.query.to ?? "");
    location.replace(to.startsWith("/admin/") ? to : "/admin/bar");
  } catch (e: any) {
    error.value = e?.data?.error ?? "Noget gik galt";
    password.value = "";
    busy.value = false;
  }
}
</script>

<template>
  <main class="mx-auto max-w-104 px-5 pt-6 pb-20">
    <h1 class="mt-10 mb-7 text-center text-[2.2rem]">Admin</h1>
    <!-- method="post" keeps the password out of the URL if it's sent before the page's script has loaded -->
    <form v-if="data?.enabled" method="post" @submit.prevent="submit">
      <label class="mb-2 block eyebrow" for="password">Adgangskode</label>
      <input id="password" v-model="password" class="field" type="password" name="password" autocomplete="current-password" required autofocus>
      <button class="btn mt-4 w-full" :disabled="busy">Log ind</button>
      <p role="alert" class="mt-4 min-h-6 text-center text-accent">{{ error }}</p>
    </form>
    <p v-else class="text-center text-ink-soft">Admin er slået fra. Sæt ADMIN_PASSWORD (mindst 8 tegn) i .env, og genstart serveren.</p>
  </main>
</template>
