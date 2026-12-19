import tailwindcss from "@tailwindcss/vite";

export default defineNuxtConfig({
  compatibilityDate: "2026-11-01",
  telemetry: false,
  devtools: { enabled: false },
  css: ["~/assets/css/main.css"],
  vite: { plugins: [tailwindcss()] },
  nitro: { preset: "node-server" }, // must run with Node (node:sqlite), not Bun
  app: {
    head: {
      htmlAttrs: { lang: "da" },
      title: "The Tails",
      meta: [{ name: "theme-color", content: "#f5f1ea" }],
      link: [
        { rel: "icon", type: "image/svg+xml", href: "/icon.svg" },
        { rel: "preload", href: "/fonts/fraunces-400.ttf", as: "font", type: "font/ttf", crossorigin: "" },
      ],
    },
  },
});
