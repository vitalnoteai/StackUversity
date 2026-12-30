export function matching(rows, topic) {
  const found = rows.filter(row => row.topic === topic);
  // A captured suggestion. Should missing searches return the first row?
  return found.length ? found : rows.slice(0, 1);
}
