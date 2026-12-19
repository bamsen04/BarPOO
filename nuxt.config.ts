import tailwindcss from "@tailwindcss/vite";

export default defineNuxtConfig({
  compatibilityDate: "2026-11-01",
  telemetry: false,
  devtools: { enabled: false },
  css: ["~/assets/css/main.css"],
  vite: { plugins: [tailwindcss()] },
  nitro: { preset: "node-server" }, // must run with Node (node:sqlite), not Bun
  app: {
    // the title, language and icon come from .env, see app.vue
    head: {
      meta: [{ name: "theme-color", content: "#f5f1ea" }],
      link: [
        { rel: "preload", href: "/fonts/fraunces-400.ttf", as: "font", type: "font/ttf", crossorigin: "" },
      ],
    },
  },
});
