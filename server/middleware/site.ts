// hands the name and language to the pages, see useSite
export default defineEventHandler((event) => {
  event.context.site = site;
});
