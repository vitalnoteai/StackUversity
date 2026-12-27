import type { Log } from "../course/engine";
export function merge(a: Log, b: Log) {
  const merged = { ...a };
  for (const [k, v] of Object.entries(b)) {
    if (!a[k] || a[k].at < v.at) merged[k] = v;
  }
  return merged;
}
