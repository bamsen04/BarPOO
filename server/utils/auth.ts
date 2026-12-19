import { createHash, createHmac, timingSafeEqual } from "node:crypto";
import type { H3Event } from "h3";

// Read straight from process.env (not runtimeConfig): Nuxt would turn a PIN like "0042" into the number 42.
export const PIN = process.env.PIN ?? "";
const SECRET = process.env.COOKIE_SECRET ?? "";
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD ?? "";

export const configOk = /^\d{4}$/.test(PIN) && SECRET.length >= 16;
export const adminEnabled = ADMIN_PASSWORD.length >= 8; // missing or too short → admin is turned off

const sign = (s: string) => createHmac("sha256", SECRET).update(s).digest("hex");
const hash = (s: string) => createHash("sha256").update(s).digest();
const safeEq = (a: string, b: string) => timingSafeEqual(hash(a), hash(b));

// tokens change whenever the PIN/password or the secret changes
const guest = { cookie: "tails_auth", token: sign("pin:" + PIN), path: "/" };
const admin = { cookie: "tails_admin", token: sign("admin:" + ADMIN_PASSWORD), path: "/" };

const has = (event: H3Event, who: typeof guest) => safeEq(getCookie(event, who.cookie) ?? "", who.token);
const login = (event: H3Event, who: typeof guest) =>
  setCookie(event, who.cookie, who.token, { path: who.path, httpOnly: true, sameSite: "lax", maxAge: 60 * 60 * 12 });

export const isGuest = (event: H3Event) => configOk && has(event, guest);
export const isAdmin = (event: H3Event) => configOk && adminEnabled && has(event, admin);

// brute-force protection: 5 wrong tries per IP → 60 s lockout (PIN and admin are counted separately)
function limiter() {
  const fails = new Map<string, { n: number; until: number }>();
  return (event: H3Event, correct: () => boolean): "ok" | "bad" | "locked" => {
    const ip = getRequestIP(event) ?? "?";
    const f = fails.get(ip) ?? { n: 0, until: 0 };
    if (f.until > Date.now()) return "locked";
    if (correct()) {
      fails.delete(ip);
      return "ok";
    }
    if (++f.n >= 5) {
      f.n = 0;
      f.until = Date.now() + 60_000;
    }
    fails.set(ip, f);
    return "bad";
  };
}
const pinLimiter = limiter();
const adminLimiter = limiter();

export function tryPin(event: H3Event, pin: string) {
  const r = pinLimiter(event, () => configOk && safeEq(pin, PIN));
  if (r === "ok") login(event, guest);
  return r;
}

export function tryAdmin(event: H3Event, password: string) {
  const r = adminLimiter(event, () => configOk && adminEnabled && safeEq(password, ADMIN_PASSWORD));
  if (r === "ok") login(event, admin);
  return r;
}
