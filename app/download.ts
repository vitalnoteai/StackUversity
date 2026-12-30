export function download(filename: string, content: string) {
  const a = document.createElement("a");
  a.href = URL.createObjectURL(
    new Blob([content], {
      type: filename.endsWith(".html")
        ? "text/html"
        : filename.endsWith(".json")
          ? "application/json"
          : "text/plain",
    }),
  );
  a.download = filename;
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 2000);
}
