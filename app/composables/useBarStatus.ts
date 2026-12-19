// Is the bar taking orders? Checked every 5 seconds, so pages open and close by themselves
export function useBarStatus() {
  const { data, refresh } = useFetch<BarStatus>("/api/bar");
  const isOpen = computed(() => data.value?.open ?? true);

  let timer: ReturnType<typeof setInterval> | undefined;
  onMounted(() => {
    refresh();
    timer = setInterval(() => refresh(), 5000);
  });
  onUnmounted(() => clearInterval(timer));

  return { isOpen, refresh };
}
