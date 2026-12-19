// "Klar om ca. 6 min"
export const waitLabel = (w: Wait) => (w.minutes < 1 ? "Klar lige om lidt" : `Klar om ca. ${w.minutes} min`);
