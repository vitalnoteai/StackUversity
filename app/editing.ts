// DOM selection offsets and String.slice both use UTF-16 indices.
export type Language = "python" | "braces" | "plain";
export function languageFor(file: string): Language {
  if (/\.pyw?$/i.test(file)) return "python";
  if (/\.(?:[cm]?[jt]sx?|json|css|html?|rq)$/i.test(file)) return "braces";
  return "plain";
}
export function padding(left: string, right: string, lang?: Language) {
  if (!lang || /^[ \t]/.test(right)) return "";
  const line = left.slice(left.lastIndexOf("\n") + 1);
  const lead = line.match(/^[ \t]*/)?.[0] ?? "";
  const block =
    lang === "python"
      ? /^\s*(?:async\s+)?(?:if|elif|else|while|for|def|class|try|except|finally|with|match|case)\b.*:\s*(?:#.*)?$/.test(
          line,
        )
      : lang === "braces" && /[{[]\s*$/.test(line);
  return lead + (block ? (lang === "python" ? "    " : "  ") : "");
}

export function replace(from: number, to: number, text: string) {
  const caret = from + text.length;
  return { from, to, text, start: caret, end: caret };
}
export type Edit = ReturnType<typeof replace>;

// Indent whole selected lines. A selection ending at the beginning of the next
// line leaves that line alone. Keep the same characters selected after editing.
export function shiftLines(
  source: string,
  start: number,
  end: number,
  outdent: boolean,
  unit: string,
): Edit {
  const from = source.slice(0, start).lastIndexOf("\n") + 1;
  const boundary = end > start && source[end - 1] === "\n" ? end - 1 : end;
  const next = source.indexOf("\n", boundary);
  const to = next < 0 ? source.length : next;
  let offset = from,
    a = start,
    b = end;
  const text = source
    .slice(from, to)
    .split("\n")
    .map((line) => {
      const cut = outdent
        ? line[0] === "\t"
          ? 1
          : Math.min(unit.length, line.match(/^ */)![0].length)
        : 0;
      const move = (pos: number) =>
        pos < offset ? 0 : outdent ? -Math.min(cut, pos - offset) : unit.length;
      a += move(start);
      b += move(end);
      offset += line.length + 1;
      return outdent ? line.slice(cut) : unit + line;
    })
    .join("\n");
  return { from, to, text, start: a, end: b };
}
