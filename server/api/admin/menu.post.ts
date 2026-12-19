// import a file from menu.get.ts → { added, updated }
export default defineEventHandler(async (event) => importMenu(await readBody<any>(event).catch(() => null)));
