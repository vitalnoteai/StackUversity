import { validFolder, validName, rootFile } from "./folder.ts";
import type { Files } from "./model.ts";

export const importLimit = 256 * 1024;
export type Transfer = { files: Files; main?: string; names: string[] };
export async function importPractice(
  name: string,
  bytes: Uint8Array,
  current: Files,
): Promise<Transfer> {
  if (bytes.length > importLimit)
    throw Error("Choose a small text file or a ZIP under 256 KB.");
  const seen = new Set<string>();
  function check(f: string, length: number) {
    const key = f.toLowerCase();
    if (!validName(f) || length > 17600 || seen.has(key) || seen.size >= 11)
      throw Error(
        "Use small Python or text files with simple, distinct names.",
      );
    if (key === rootFile && f !== rootFile)
      throw Error("Use the exact name practice.py for the main file.");
    seen.add(key);
  }
  let payload: Record<string, Uint8Array>;
  if (/\.zip$/i.test(name)) {
    const { unzipSync } = await import("fflate");
    payload = unzipSync(bytes, {
      filter: (entry) => {
        if (entry.name.endsWith("/") && entry.originalSize === 0) return false;
        check(entry.name, entry.originalSize);
        return true;
      },
    });
  } else {
    check(name, bytes.length);
    payload = { [name]: bytes };
  }
  const names = Object.keys(payload);
  if (!names.length || names.length !== seen.size)
    throw Error("Choose a ZIP containing Python or text files.");
  const files = { ...current };
  let main: string | undefined;
  const decoder = new TextDecoder("utf-8", { fatal: true });
  for (const [file, data] of Object.entries(payload)) {
    const text = decoder.decode(data).replace(/\r\n?/g, "\n");
    if (
      !validName(file) ||
      text.length > 4400 ||
      /[\u0000-\u0008\u000b\u000c\u000e-\u001f]/.test(text)
    )
      throw Error(
        "Choose UTF-8 text files no longer than 4,400 characters each.",
      );
    if (file === rootFile) main = text;
    else files[file] = text;
  }
  if (!validFolder(files))
    throw Error(
      "Keep up to ten extra text files and use different names even when capitalization changes.",
    );
  return { files, main, names };
}
