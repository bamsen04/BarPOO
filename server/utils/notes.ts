import type { H3Event } from "h3";
import { db } from "./db";

// How-tos for the bartender, in markdown: "How to twist a lemon". Edited in /admin/notes
export const allNotes = () =>
  db.prepare("SELECT id, title, text FROM notes ORDER BY title COLLATE NOCASE, id").all() as unknown as Note[];

export const addNote = (n: NoteInput) =>
  void db.prepare("INSERT INTO notes (title, text) VALUES (?, ?)").run(n.title, n.text);

export const updateNote = (id: number, n: NoteInput) =>
  Number(db.prepare("UPDATE notes SET title = ?, text = ? WHERE id = ?").run(n.title, n.text, id).changes) > 0;

export const deleteNote = (id: number) => void db.prepare("DELETE FROM notes WHERE id = ?").run(id);

// reads and checks the form
export async function readNote(event: H3Event): Promise<NoteInput> {
  const body = await readBody<any>(event).catch(() => null);
  const title = String(body?.title ?? "").trim().slice(0, 80);
  if (!title) throw createError({ statusCode: 400, statusMessage: "Invalid note", data: { error: t("invalid.noteTitle") } });
  return { title, text: String(body?.text ?? "").trim().slice(0, 10_000) };
}
