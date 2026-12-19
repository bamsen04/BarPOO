// Runs before every request. Everything is locked unless it's listed here.
const PUBLIC = ["/_nuxt/", "/__nuxt", "/fonts/"]; // js, css and fonts hold no secrets
const OPEN = ["/icon.svg", "/banner.svg", "/favicon.ico", "/pin", "/api/pin", "/admin/login", "/api/admin/login"];

export default defineEventHandler((event) => {
  const { pathname: p, searchParams } = getRequestURL(event);

  // scanning the QR code opens /?pin=XXXX → log in and drop the PIN from the URL
  if (p === "/" && searchParams.has("pin")) {
    const ok = isGuest(event) || tryPin(event, searchParams.get("pin") ?? "") === "ok";
    return sendRedirect(event, ok ? "/" : "/pin");
  }

  if (OPEN.includes(p) || PUBLIC.some((x) => p.startsWith(x))) return;

  // /admin/* (bar, stats, QR code) and its API need the admin password – the PIN is not enough
  if (p.startsWith("/api/admin/")) {
    if (!isAdmin(event)) throw createError({ statusCode: 401, statusMessage: "Unauthorized" });
    return;
  }
  if (p === "/admin" || p.startsWith("/admin/")) {
    const home = p === "/admin" || p === "/admin/";
    if (!isAdmin(event)) return sendRedirect(event, home ? "/admin/login" : `/admin/login?to=${encodeURIComponent(p)}`);
    if (home) return sendRedirect(event, "/admin/bar");
    return;
  }

  if (isGuest(event) || isAdmin(event)) return; // admin can also order (the kiosk) without the PIN
  if (p.startsWith("/api/")) throw createError({ statusCode: 401, statusMessage: "Unauthorized" });
  return sendRedirect(event, p === "/" ? "/pin" : `/pin?to=${encodeURIComponent(p)}`);
});
