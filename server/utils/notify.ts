// Push notifications to the bartender's phone through ntfy (https://ntfy.sh).
// Off until NTFY_URL is set in .env, e.g. https://ntfy.sh/my-secret-topic
const ALCOHOL: Record<Level, string> = { none: "", single: " · enkelt alkohol", double: " · dobbelt alkohol" };

// Never waits and never throws: a guest's order must go through even if ntfy is down
export function notifyOrder(order: Order, drinkName: string) {
  const address = process.env.NTFY_URL;
  if (!address) return;

  try {
    const url = new URL(address);
    const topic = url.pathname.replace(/^\/|\/$/g, "");
    const token = process.env.NTFY_TOKEN; // only for protected topics
    const site = process.env.SITE_URL || "https://bar.johanfk.dev";

    fetch(url.origin, {
      method: "POST",
      headers: { "Content-Type": "application/json", ...(token && { Authorization: `Bearer ${token}` }) },
      body: JSON.stringify({
        topic,
        title: `${drinkName}${ALCOHOL[order.items[0]?.alcohol ?? "none"]}`,
        message: `Til ${order.name} (№ ${order.id})`,
        tags: ["tropical_drink"],
        priority: 4,
        click: `${site}/admin/bar`, // opens the bar when the notification is pressed
      }),
      signal: AbortSignal.timeout(10_000),
    })
      .then((r) => { if (!r.ok) console.warn(`ntfy answered ${r.status} – no notification for order ${order.id}`); })
      .catch((e) => console.warn(`ntfy failed – no notification for order ${order.id}:`, e.message));
  } catch {
    console.warn("NTFY_URL in .env isn't a valid address");
  }
}
