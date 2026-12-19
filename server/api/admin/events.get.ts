// Server-Sent Events: the bar gets all open orders at once, and again on every change
export default defineEventHandler((event) => {
  const stream = createEventStream(event);
  const send = (data: ReturnType<typeof overview>) => void stream.push(JSON.stringify(data));

  const stop = onOrders(send);
  // heartbeat so proxies, browsers and Bun don't drop a quiet connection
  const beat = setInterval(() => void stream.push({ event: "ping", data: "" }), 5000);
  stream.onClosed(() => {
    clearInterval(beat);
    stop();
  });

  send(overview());
  return stream.send();
});
