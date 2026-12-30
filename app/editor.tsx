import {
  useId,
  useLayoutEffect,
  useRef,
  useState,
  type ComponentPropsWithoutRef,
  type KeyboardEvent,
} from "react";
import { CornerDownLeft } from "lucide-react";
import {
  padding,
  replace,
  shiftLines,
  type Edit,
  type Language,
} from "./editing";

type Props = Omit<
  ComponentPropsWithoutRef<"textarea">,
  "onChange" | "value"
> & {
  value: string;
  write: (value: string) => void;
  label?: string;
  language?: Language;
  symbols?: "compact" | "full";
  lineTools?: boolean;
};
const compact = ['"', "'", "(", ")", ",", ":", "="];
const extra = [
  "[",
  "]",
  "{",
  "}",
  ".",
  "_",
  "+",
  "-",
  "*",
  "/",
  "<",
  ">",
  "!",
  "#",
  ";",
  "@",
  "?",
  "&",
  "|",
  "%",
  "\\",
  "`",
];

export function Editor({
  value,
  write,
  label,
  language,
  symbols,
  lineTools,
  id: given,
  ...props
}: Props) {
  const generated = useId(),
    id = given ?? generated;
  const field = useRef<HTMLTextAreaElement>(null);
  const nextSelection = useRef<{
    source: string;
    start: number;
    end: number;
  } | null>(null);
  const escape = useRef(false),
    inserting = useRef(false);
  const [spaces, see] = useState(false),
    [more, expand] = useState(symbols === "full");
  const [blocked, warn] = useState(false);
  const [wrapLines, wrap] = useState(true);
  const disabled = !!props.disabled;
  const limit = props.maxLength ?? Infinity;
  const unit = language === "braces" ? "  " : "    ";

  // Restore a custom edit before paint, never on a later animation frame.
  // Native typing, paste, undo and IME composition keep the browser's caret.
  useLayoutEffect(() => {
    const sel = nextSelection.current;
    nextSelection.current = null;
    if (sel && field.current?.value === sel.source)
      field.current.setSelectionRange(sel.start, sel.end);
  });
  function apply(box: HTMLTextAreaElement, change: Edit) {
    if (box.readOnly || box.disabled) return;
    const { from, to, text, start, end } = change;
    const source = box.value.slice(0, from) + text + box.value.slice(to);
    if (source.length > limit) {
      warn(true);
      box.focus();
      return;
    }
    warn(false);
    box.focus();
    if (source === box.value) {
      box.setSelectionRange(start, end);
      return;
    }
    // Keep toolbar edits in native Undo history where the browser supports it.
    // Ignore the generated input when computing automatic indentation.
    box.setSelectionRange(from, to);
    inserting.current = true;
    try {
      if (text) document.execCommand?.("insertText", false, text);
      else document.execCommand?.("delete");
    } catch {
      // Some embedded browsers support only the controlled fallback below.
    } finally {
      inserting.current = false;
    }
    if (box.value === source) {
      box.setSelectionRange(start, end);
    } else {
      nextSelection.current = { source, start, end };
      write(source);
    }
  }
  function insert(text: string) {
    const box = field.current;
    if (!box) return;
    const { selectionStart: a, selectionEnd: b, value: raw } = box;
    if (text === "\n") {
      const pad = padding(raw.slice(0, a), raw.slice(b), language);
      if (raw.length - (b - a) + pad.length < limit) text += pad;
    }
    apply(box, replace(a, b, text));
  }
  function shift(remove: boolean) {
    const box = field.current;
    if (box)
      apply(
        box,
        shiftLines(
          box.value,
          box.selectionStart,
          box.selectionEnd,
          remove,
          unit,
        ),
      );
  }
  function shortcut(e: KeyboardEvent<HTMLTextAreaElement>) {
    if (
      !language ||
      props.readOnly ||
      e.nativeEvent.isComposing ||
      e.keyCode === 229 ||
      e.altKey ||
      e.metaKey ||
      e.ctrlKey
    )
      return;
    const leave = escape.current;
    escape.current = e.key === "Escape";
    if (e.key !== "Tab" || leave) return;
    const { value, selectionStart: a, selectionEnd: b } = e.currentTarget;
    if (
      e.shiftKey &&
      a === b &&
      !/^[ \t]/.test(value.slice(0, a).split("\n").at(-1)!)
    )
      return;
    e.preventDefault();
    if (a !== b || e.shiftKey) shift(e.shiftKey);
    else insert(unit);
  }
  function key(text: string, action: () => void, active?: boolean) {
    return (
      <button
        key={text}
        type="button"
        disabled={disabled}
        aria-pressed={active}
        aria-controls={id}
        onMouseDown={(e) => e.preventDefault()}
        onClick={action}
      >
        {text === "New line" && <CornerDownLeft size={15} aria-hidden="true" />}
        {text}
      </button>
    );
  }
  return (
    <div className={"su-editor" + (language ? " su-source" : " su-answer")}>
      {label && <label htmlFor={id}>{label}</label>}
      <textarea
        {...props}
        wrap={lineTools && !wrapLines ? "off" : undefined}
        id={id}
        ref={field}
        value={value}
        enterKeyHint="enter"
        autoCorrect="off"
        autoComplete="off"
        autoCapitalize="off"
        spellCheck={false}
        aria-describedby={props.readOnly ? undefined : id + "-help"}
        onKeyDown={shortcut}
        onChange={(e) => {
          const event = e.nativeEvent as InputEvent;
          const box = e.currentTarget,
            pos = box.selectionStart,
            raw = box.value;
          warn(false);
          // Never cancel Return. Mobile keyboards can send an input event
          // without a keydown. Indent only a genuine new line, never a paste.
          if (
            language &&
            !event.isComposing &&
            !inserting.current &&
            (event.inputType === "insertLineBreak" ||
              event.inputType === "insertParagraph") &&
            raw[pos - 1] === "\n"
          ) {
            const pad = padding(
              raw.slice(0, pos - 1),
              raw.slice(pos),
              language,
            );
            if (pad && raw.length + pad.length <= limit) {
              const source = raw.slice(0, pos) + pad + raw.slice(pos);
              nextSelection.current = {
                source,
                start: pos + pad.length,
                end: pos + pad.length,
              };
              write(source);
              return;
            }
          }
          write(raw);
        }}
      />
      {!props.readOnly && (
        <>
          <div
            className="su-controls"
            role="group"
            aria-label={language ? "Code editing" : "Text editing"}
          >
            {key("New line", () => insert("\n"))}
            {language && (
              <>
                {key("Indent", () => shift(false))}
                {key("Outdent", () => shift(true))}
                {key(
                  spaces ? "Hide spaces" : "Show spaces",
                  () => see(!spaces),
                  spaces,
                )}
              </>
            )}
            {lineTools &&
              key(
                wrapLines ? "Keep lines whole" : "Wrap long lines",
                () => wrap(!wrapLines),
                !wrapLines,
              )}
            <span className="su-editor-help" id={id + "-help"}>
              {lineTools && !wrapLines
                ? "Swipe sideways in the editor to read a long line. Indents stay aligned."
                : language
                  ? "Enter adds a line. Esc then Tab leaves the editor."
                  : "Enter adds a line."}
            </span>
          </div>
          {(blocked || value.length >= limit) && (
            <span className="su-limit" role="status">
              {value.length} of {limit} characters used. Shorten the text to
              make room for this edit.
            </span>
          )}
          {spaces && (
            <div className="py-inspect">
              <small>· = one space · → = tab · ↵ = new line</small>
              <pre>
                {value
                  .replaceAll(" ", "·")
                  .replaceAll("\t", "→")
                  .replaceAll("\n", "↵\n")}
              </pre>
            </div>
          )}
          {symbols && (
            <div className="keys" role="group" aria-label="Code symbols">
              {(more ? [...compact, ...extra] : compact).map((k) =>
                key(k, () => insert(k)),
              )}
              {key(more ? "Less" : "More", () => expand(!more), more)}
            </div>
          )}
        </>
      )}
    </div>
  );
}
