import type { MessageKey } from "#shared/utils/i18n";

// the bar's name and language from .env – read on the server and sent along with the page
export const useSite = () =>
  useState<Site>("site", () => useRequestEvent()?.context.site ?? { lang: "en", title: "BarPOO", banner: false });

// t("key") gives the text in the chosen language, see shared/utils/i18n.ts
export function useI18n() {
  const { lang } = useSite().value;
  const t = (key: MessageKey, params?: Record<string, string | number>) => translate(lang, key, params);

  return {
    t,
    locale: lang === "da" ? "da-DK" : "en-GB",
    alcoholLabel: (level: Level) => t(`alcohol.${level}` as const),
    // "Cosmopolitan with double alcohol" – drinks that are always alcohol-free are just "Mojito"
    orderLabel: (d: MenuDrink, level: Level) => (d.alcoholLevels.length ? t(`order.${level}` as const, { drink: d.name }) : d.name),
    waitLabel: (w: Wait) => (w.minutes < 1 ? t("wait.soon") : t("wait.ready", { n: w.minutes })),
  };
}
