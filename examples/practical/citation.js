export function citation(source) {
  const title = document.createElement("strong");
  title.textContent = source.title;
  return title;
}
