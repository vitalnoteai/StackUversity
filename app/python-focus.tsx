import { useLayoutEffect, useState, type RefObject } from "react";
import { Expand, Minimize } from "lucide-react";

// Keep the same textarea when expanding. Moving it to another React tree would
// lose native undo history, composition state and the current text selection.
export function useFullEditor(lab: RefObject<HTMLDivElement | null>) {
  const [expanded, expand] = useState(false);
  useLayoutEffect(() => {
    const box = lab.current;
    if (!box || !expanded) return;
    const previous = document.activeElement;
    const outside: HTMLElement[] = [];
    for (
      let child: HTMLElement | null = box;
      child?.parentElement;
      child = child.parentElement
    ) {
      for (const item of child.parentElement.children) {
        if (item !== child && item instanceof HTMLElement && !item.inert) {
          item.inert = true;
          outside.push(item);
        }
      }
      if (child.parentElement === document.body) break;
    }
    const root = document.documentElement;
    const overflow = root.style.overflow;
    root.style.overflow = "hidden";
    const viewport = window.visualViewport;
    let update = 0;
    const fit = () => {
      // A software keyboard can change the visual viewport while innerHeight
      // still reports the entire screen. Let ordinary pinch zoom keep working.
      const visible = viewport?.scale === 1 ? viewport : null;
      box.style.setProperty(
        "--py-height",
        (visible?.height ?? window.innerHeight) + "px",
      );
      box.style.setProperty("--py-top", (visible?.offsetTop ?? 0) + "px");
      cancelAnimationFrame(update);
      update = requestAnimationFrame(() => {
        const field = box.querySelector("textarea");
        if (
          field &&
          (document.activeElement === field ||
            document.activeElement === box.querySelector(".py-expand"))
        )
          reveal(field);
      });
    };
    fit();
    viewport?.addEventListener("resize", fit);
    viewport?.addEventListener("scroll", fit);
    window.addEventListener("resize", fit);
    const escape = (e: KeyboardEvent) => {
      if (e.key === "Escape" && !e.isComposing) {
        e.preventDefault();
        expand(false);
      }
    };
    document.addEventListener("keydown", escape);
    box.scrollTop = 0;
    box
      .querySelector<HTMLButtonElement>(".py-expand")
      ?.focus({ preventScroll: true });
    return () => {
      cancelAnimationFrame(update);
      document.removeEventListener("keydown", escape);
      viewport?.removeEventListener("resize", fit);
      viewport?.removeEventListener("scroll", fit);
      window.removeEventListener("resize", fit);
      outside.forEach((sibling) => {
        sibling.inert = false;
      });
      root.style.overflow = overflow;
      box.style.removeProperty("--py-height");
      box.style.removeProperty("--py-top");
      if (previous instanceof HTMLElement && previous.isConnected)
        previous.focus({ preventScroll: true });
    };
  }, [expanded, lab]);
  return { expanded, expand };
}

export function goToLine(lab: HTMLElement | null, line: number) {
  const box = lab?.querySelector("textarea");
  if (!box || box.disabled) return;
  const lines = box.value.split("\n");
  const at = Math.min(lines.length, Math.max(1, Math.floor(line))) - 1;
  const start = lines.slice(0, at).reduce((n, s) => n + s.length + 1, 0);
  const end = start + lines[at].length;
  box.focus({ preventScroll: true });
  box.setSelectionRange(start, end);
  reveal(box);
  box.scrollIntoView({ block: "center", inline: "nearest" });
}
function reveal(box: HTMLTextAreaElement) {
  const start = box.selectionStart;
  // Measure wrapped text with the same font, padding and available line width.
  const mirror = document.createElement("div");
  const css = window.getComputedStyle(box);
  for (const property of [
    "font",
    "line-height",
    "letter-spacing",
    "word-spacing",
    "padding",
    "tab-size",
    "white-space",
    "word-break",
    "overflow-wrap",
  ])
    mirror.style.setProperty(property, css.getPropertyValue(property));
  Object.assign(mirror.style, {
    position: "fixed",
    left: "-10000px",
    visibility: "hidden",
    boxSizing: "border-box",
    width: box.clientWidth + "px",
  });
  mirror.textContent = box.value.slice(0, start);
  const mark = document.createElement("span");
  mark.textContent = "|";
  mirror.appendChild(mark);
  document.body.appendChild(mirror);
  box.scrollTop = Math.max(0, mark.offsetTop - box.clientHeight / 3);
  box.scrollLeft = Math.max(0, mark.offsetLeft - box.clientWidth / 3);
  mirror.remove();
}

export function EditorTools({
  lab,
  filename,
  program,
  expanded,
  expand,
  busy,
}: {
  lab: RefObject<HTMLDivElement | null>;
  filename: string;
  program: string;
  expanded: boolean;
  expand: (on: boolean) => void;
  busy: boolean;
}) {
  const [line, type] = useState("");
  const count = program.split("\n").length;
  const number = Number(line);
  const valid = Number.isInteger(number) && number > 0 && number <= count;
  return (
    <div className="py-edit-tools">
      {expanded && <strong title={filename}>{filename}</strong>}
      <button
        type="button"
        className="link py-expand"
        aria-expanded={expanded}
        onClick={() => expand(!expanded)}
      >
        {expanded ? (
          <>
            <Minimize size={16} />
            Close editor
          </>
        ) : (
          <>
            <Expand size={16} />
            Expand editor
          </>
        )}
      </button>
      {!expanded && (
        <small>
          {count} {count === 1 ? "line" : "lines"}
        </small>
      )}
      {expanded && (
        <div className="py-jump">
          <label>
            Line{" "}
            <input
              aria-label="Line number"
              inputMode="numeric"
              type="text"
              value={line}
              disabled={busy}
              placeholder="1"
              maxLength={4}
              onChange={(e) => type(e.target.value.replace(/\D/g, ""))}
              onKeyDown={(e) => {
                if (valid && e.key === "Enter") {
                  e.preventDefault();
                  goToLine(lab.current, number);
                }
              }}
            />
          </label>
          <small>of {count}</small>
          <button
            type="button"
            className="link"
            onClick={() => goToLine(lab.current, number)}
            disabled={!valid || busy}
          >
            Go to line
          </button>
        </div>
      )}
    </div>
  );
}
