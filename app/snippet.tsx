export function Snippet({ text }: { text: string }) {
  const parts = text.split(
    /(⟦[^⟧]+⟧|".*?"|'.*?'|(?:^|\s)# [^\n]*|\b(?:True|False|None|for|def|while|in|and|or|as|if|assert|else|from|import|return|print|class|except|try|with|let|function|const|await|SELECT|FROM|WHERE|ORDER BY|GROUP BY|JOIN|int|str|not|async|bool|void|____|\d+(?:\.\d+)?)\b)/gm,
  );
  return (
    <pre>
      <code>
        {parts.map((part, i) =>
          i % 2 ? (
            <span
              className={
                part.startsWith("⟦")
                  ? "wrong"
                  : part === "____"
                    ? "gap"
                    : /^\s*#/.test(part)
                      ? "comment"
                      : /^["'0-9]/.test(part)
                        ? "lit"
                        : "kw"
              }
              key={i}
            >
              {part}
            </span>
          ) : (
            part
          ),
        )}
      </code>
    </pre>
  );
}
