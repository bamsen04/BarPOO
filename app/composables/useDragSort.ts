// Drag and drop for a vertical list (pointer events, so it works with both finger and mouse).
//   <ul ref="list"><li v-for="(x, i) in items" v-bind="row(i)"><DragHandle v-on="handle(i)" /></li></ul>
// While dragging, rows are only shifted visually. `move` is called when the row is dropped.
type Row = { top: number; bottom: number };

export function useDragSort(
  list: Readonly<Ref<HTMLElement | null>>,
  move: (from: number, to: number) => void,
  { scrollPage = true } = {}, // false inside a dialog, where the page behind must stay still
) {
  const drag = ref<{ from: number; to: number; dy: number; height: number } | null>(null);
  let rows: Row[] = []; // where the rows were when the drag started
  let startY = 0;
  let pointerY = 0;

  function start(e: PointerEvent, i: number) {
    if (e.button !== 0 || drag.value || !list.value) return;
    (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
    rows = [...list.value.children].map((el) => {
      const r = el.getBoundingClientRect();
      return { top: r.top + scrollY, bottom: r.bottom + scrollY };
    });
    pointerY = e.clientY;
    startY = e.clientY + scrollY;
    drag.value = { from: i, to: i, dy: 0, height: rows[i]!.bottom - rows[i]!.top };
    requestAnimationFrame(follow);
  }

  // runs every frame during a drag, so the page keeps scrolling while the finger rests near an edge
  function follow() {
    const s = drag.value;
    if (!s) return;
    const edge = 80;
    if (scrollPage && pointerY < edge) scrollBy(0, -8);
    else if (scrollPage && pointerY > innerHeight - edge) scrollBy(0, 8);

    const own = rows[s.from]!;
    // stay inside the list
    s.dy = Math.min(Math.max(pointerY + scrollY - startY, rows[0]!.top - own.top), rows.at(-1)!.bottom - own.bottom);
    // a row gives way once the dragged one covers half of it
    const middle = (r: Row) => (r.top + r.bottom) / 2;
    const above = rows.slice(0, s.from).filter((r) => own.top + s.dy < middle(r)).length;
    const below = rows.slice(s.from + 1).filter((r) => own.bottom + s.dy > middle(r)).length;
    s.to = s.from - above + below;
    requestAnimationFrame(follow);
  }

  function drop() {
    const s = drag.value;
    drag.value = null;
    if (s && s.from !== s.to) move(s.from, s.to);
  }

  // the arrow keys work too, when the handle has focus
  async function key(e: KeyboardEvent, i: number) {
    const step = e.key === "ArrowUp" ? -1 : e.key === "ArrowDown" ? 1 : 0;
    if (!step) return;
    e.preventDefault();
    const to = i + step;
    if (drag.value || !list.value || to < 0 || to >= list.value.children.length) return;
    const el = e.currentTarget as HTMLElement;
    move(i, to);
    await nextTick();
    el.focus();
  }

  onUnmounted(() => (drag.value = null));

  const handle = (i: number) => ({
    pointerdown: (e: PointerEvent) => start(e, i),
    pointermove: (e: PointerEvent) => void (pointerY = e.clientY),
    pointerup: drop,
    pointercancel: () => void (drag.value = null),
    keydown: (e: KeyboardEvent) => key(e, i),
  });

  function row(i: number) {
    const s = drag.value;
    if (!s) return {};
    if (i === s.from) return { class: "relative z-10 bg-surface shadow-lg", style: { transform: `translateY(${s.dy}px)` } };
    const shift = i > s.from && i <= s.to ? -s.height : i < s.from && i >= s.to ? s.height : 0;
    return { class: "transition-transform duration-200", style: { transform: `translateY(${shift}px)` } };
  }

  return { handle, row };
}

// the same list with one item moved
export function moveItem<T>(items: readonly T[], from: number, to: number): T[] {
  const copy = [...items];
  copy.splice(to, 0, ...copy.splice(from, 1));
  return copy;
}
