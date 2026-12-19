export default defineEventHandler((): BarStatus => ({ open: isBarOpen() }));
