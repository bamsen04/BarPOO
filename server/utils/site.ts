import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import type { MessageKey } from "#shared/utils/i18n";

// The bar's own name, language and logos, read from .env when the server starts (no new build needed)
const { APP_LANGUAGE, APP_TITLE, APP_ICON_SVG, APP_BANNER_SVG } = process.env;

const wanted = (APP_LANGUAGE ?? "").trim().toLowerCase();
if (wanted && wanted !== "en" && wanted !== "da") console.warn(`APP_LANGUAGE in .env must be en or da, not "${wanted}" – using en`);

// a full path, or one from the folder the server is started in
function readSvg(setting: string, path: string | undefined) {
  if (!path?.trim()) return null;
  try {
    const svg = readFileSync(resolve(process.cwd(), path.trim()), "utf8");
    if (/<svg[\s>]/i.test(svg)) return svg; // the logos are public, so never send any other kind of file
    console.warn(`${setting} in .env isn't an SVG file – using the default`);
  } catch {
    console.warn(`${setting} in .env can't be read – using the default`);
  }
  return null;
}

const DEFAULT_ICON = `<svg viewBox="0 0 32 32" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M8 5h16l-2 22H10z" stroke="#1f1c17" stroke-width="2.2" stroke-linejoin="round"/><path d="M9 14h14" stroke="#c4552d" stroke-width="2.2"/></svg>`;

export const iconSvg = readSvg("APP_ICON_SVG", APP_ICON_SVG) ?? DEFAULT_ICON;
export const bannerSvg = readSvg("APP_BANNER_SVG", APP_BANNER_SVG); // null = the title is shown as text

export const site: Site = {
  lang: wanted === "da" ? "da" : "en",
  title: APP_TITLE?.trim() || "BarPOO",
  banner: bannerSvg !== null,
};

export const t = (key: MessageKey, params?: Record<string, string | number>) => translate(site.lang, key, params);
