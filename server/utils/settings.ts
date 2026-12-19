import { db } from "./db";

// Is the bar taking orders? Turned on and off in /admin/bar, and remembered after a restart
export const isBarOpen = () => db.prepare("SELECT 1 FROM settings WHERE key = 'bar_closed'").get() === undefined;

export function setBarOpen(open: boolean) {
  db.prepare(open
    ? "DELETE FROM settings WHERE key = 'bar_closed'"
    : "INSERT OR REPLACE INTO settings (key, value) VALUES ('bar_closed', '1')").run();
}
