import type { Files } from "../course/python/model";

export async function saveFolder(
  files: Files,
  name: string,
  extra: Record<string, Uint8Array> = {},
) {
  const { zipSync, strToU8 } = await import("fflate");
  const payload = zipSync({
    ...Object.fromEntries(
      Object.entries(files).map(([f, text]) => [f, strToU8(text)]),
    ),
    ...extra,
  });
  const a = document.createElement("a");
  a.href = URL.createObjectURL(
    new Blob([new Uint8Array(payload)], { type: "application/zip" }),
  );
  a.download = name + ".zip";
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 2000);
}

export function saveWheel(bytes: string, name: string) {
  const data = Uint8Array.from(atob(bytes), (c) => c.charCodeAt(0));
  const a = document.createElement("a");
  a.href = URL.createObjectURL(
    new Blob([data], { type: "application/octet-stream" }),
  );
  a.download = name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 2000);
}
