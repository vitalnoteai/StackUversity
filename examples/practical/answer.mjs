import { find } from "./lookup.mjs";
export function answer(id) {
  const note = find(id);
  if (!note) return "No evidence";
  return "[" + id + "] " + note.text;
}
