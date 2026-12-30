// The graders return only the first failure. Keep case selection and the
// decision to offer a diagnostic separate from the decision to award credit.
export type Failure = {
  index: number;
  message: string;
  kind: "error" | "method" | "raise" | "value" | "text" | "printed" | "extra";
  actual?: string;
};
export function readFailure(raw: string, count: number): Failure | undefined {
  if (!raw.startsWith("PY_CHECK ")) return;
  try {
    const x = JSON.parse(raw.slice(9));
    if (
      Number.isInteger(x.index) &&
      x.index >= 0 &&
      x.index < count &&
      typeof x.message === "string" &&
      (x.actual === undefined || typeof x.actual === "string") &&
      [
        "error",
        "method",
        "raise",
        "value",
        "text",
        "printed",
        "extra",
      ].includes(x.kind)
    )
      return x;
  } catch {
    /* Let the player show an unreadable lab report as an error. */
  }
}
export function firstDifference(expected: string, actual: string) {
  const a = Array.from(expected),
    b = Array.from(actual);
  let index = 0;
  while (index < a.length && a[index] === b[index]) index++;
  if (index === a.length && index === b.length) return;
  const before = a.slice(0, index).join("").split("\n");
  const label = (s?: string) =>
    s === undefined
      ? "end of text"
      : s === " "
        ? "space"
        : s === "\n"
          ? "line break"
          : s === "\t"
            ? "tab"
            : s;
  return {
    index,
    line: before.length,
    column: Array.from(before.at(-1)!).length + 1,
    expected: label(a[index]),
    actual: label(b[index]),
  };
}

// Match the symptom described on each teaching key. In particular, the same
// text in an unrelated traceback, a comment, or a different case is not a
// match. Case numbers below start at one, just like the visible cards.
type Signal = (failure: Failure, code: string) => boolean;
const answer =
  (pattern: RegExp, ...cases: number[]): Signal =>
  (f) =>
    f.actual !== undefined &&
    (f.kind === "text" || f.kind === "value" || f.kind === "raise") &&
    (!cases.length || cases.includes(f.index + 1)) &&
    pattern.test(f.actual);
const error =
  (pattern: RegExp, ...cases: number[]): Signal =>
  (f) =>
    f.kind === "error" &&
    (!cases.length || cases.includes(f.index + 1)) &&
    pattern.test(f.message);
const check =
  (pattern: RegExp, ...cases: number[]): Signal =>
  (f) =>
    /^(?:AssertionError|ValueError)\b/.test(f.message) &&
    error(pattern, ...cases)(f, "");
const source =
  (pattern: RegExp): Signal =>
  (f, s) =>
    (f.kind === "method" || f.kind === "value" || f.kind === "text") &&
    pattern.test(s);
const either =
  (...tests: Signal[]): Signal =>
  (f, code) =>
    tests.some((test) => test(f, code));

const symptom: Record<number, Signal> = {
  1: answer(/^Closed$/),
  2: error(/^NameError.*\bPRINT\b/),
  3: error(/^SyntaxError.*(?:never closed|unclosed|unexpected EOF)/i),
  4: error(/^SyntaxError.*unterminated string/i),
  5: answer(/^Were open$/),
  6: either(answer(/^Room7$/), source(/print\(\s*["']Room7["']/)),
  7: either(answer(/^TeamWest$/), source(/Team["']\s*["']West/)),
  8: answer(/^Departed(?:\n|$)/),
  9: either(answer(/local note/), source(/#2\s*#\s*local note["']/)),
  10: answer(/^62$/),
  11: either(answer(/^8$/), source(/3\s*\+\s*4\s*\+\s*1/)),
  12: either(answer(/^7$/), source(/3\s*\*\s*2\s*\+\s*1/)),
  13: either(answer(/^room_count$/), source(/print\(\s*["']room_count/)),
  14: (f, s) =>
    error(/^SyntaxError on line 2/)(f, s) && /\bprint\(\s*class\b/.test(s),
  15: either(error(/^NameError.*noton_call/), source(/\bnoton_call\b/)),
  16: either(
    error(/^TypeError.*(?:bays.*keyword|keyword.*bays)/),
    source(/print\(\s*bays\s*=[^=]/),
  ),
  17: error(/expected ':'/),
  18: either(answer(/^$/), source(/^ +print\(["']Saved/m)),
  19: (f, s) =>
    error(/^(?:Indentation|Syntax)Error on line 3/)(f, s) &&
    /^\s+else:/m.test(s),
  20: either(error(/^TypeError.*list.*not callable/), source(/bays\(0\)/)),
  21: source(/board\[\s*["']held["']\s*\]/),
  22: either(answer(/built-in method upper/), source(/\.upper\s*\)/)),
  23: either(answer(/\nNone$/), source(/^\s+print\(n\s*-/m)),
  24: error(/^NameError.*Free/),
  25: answer(/^11$/, 1),
  26: answer(/^17$/, 1),
  27: (f, s) =>
    (answer(/^5\n5$/, 1)(f, s) && /sales\[\s*0\s*\]/.test(s)) ||
    (answer(/^6\n6\n6$/, 3)(f, s) && /sales\[\s*0\s*\]/.test(s)),
  28: answer(/Loft 6\b/, 1),
  29: answer(/\bOak\b/, 1),
  30: answer(/(\w+) Full\n\1 /),
  31: answer(/^\d+\n\d+/),
  32: answer(/^\['[^']+'\]$/, 1),
  33: answer(/^JO$/, 1),
  34: check(/first shift|earlier list|shared list/i),
  35: error(/^KeyError/),
  36: answer(/^\[\]$/, 1),
  37: answer(/^\['Elm'\]$/, 1),
  38: answer(/Oak.*Pine.*Elm/, 1),
  39: answer(/^None$/, 1),
  40: error(/^KeyError.*used/),
  41: answer(/^2\.5$/, 1),
  42: either(answer(/^\[3, 11\]$/), source(/return \[3, 11\]/)),
  43: answer(/^-?\d+$/),
  44: answer(/^Open 17$/),
  45: answer(/^\s+/),
  46: answer(/^Green Tea Box 4$/),
  47: answer(/^milk$/, 3),
  48: answer(/^True$/, 1),
  49: answer(/^\['a', 'b:c'\]/, 3),
  50: answer(/'item':\s*'\s*02/),
  51: check(/pair the dictionary|key.*ticket|tuple/i),
  52: error(/^ValueError.*invalid literal for int/, 2),
  53: answer(/^True$/, 10),
  54: answer(/^9$/, 1),
  55: answer(/'pie': 3\b/, 1),
  56: either(answer(/^\[\(/), error(/^KeyError/)),
  57: answer(/'cake'/, 1),
  58: answer(/^\[\d+\.\d+,\s/),
  59: answer(/^False$/, 1, 3),
  60: answer(/^0\.03$/, 1),
  61: answer(/^\$\d+\.\d(?:0)?$/, 1, 3),
  62: answer(/\n$/),
  63: answer(/\nTotal \$/, 1),
  64: answer(/[/\\]|^orders$/),
  65: answer(/^receipts\//, 1),
  66: either(check(/save|contents|written/i), source(/return text\s*$/m)),
  67: answer(/(?:\[|, )'\s*'(?:,|\])/),
  68: answer(/^1$/, 1, 3),
  69: (f, s) =>
    check(/AssertionError/)(f, s) && /\.write\(\s*item\s*\)/.test(s),
  70: answer(/^No file$/, 3),
  71: answer(/(?:folder|sub|old).*\.csv/i),
  72: either(error(/string indices/), answer(/^\s*\{"/)),
  73: answer(/^\{\}$/, 1, 4),
  74: answer(/^2$/, 1),
  75: either(answer(/^3$/, 1), answer(/^1$/, 2), answer(/^2$/, 3)),
  76: check(/original|overwrite|changed|old report|blank/i, 1),
  77: check(/double|twice|bad row/i),
  78: answer(/^(?:750|300)$/),
  79: answer(/^\[499, 500, 501\]$/, 2, 3),
  80: answer(/launcher|wrapper|module/),
  81: check(/pause|breakpoint|before the fee/i),
  82: answer(/^None$/, 2, 3),
  83: either(
    answer(/^None$/, 2, 3, 4),
    check(/missed.*(?:row|pair)|bad pair/i),
  ),
  84: answer(/^(?:0|50)$/, 4),
  85: check(/log|event|warning/i),
  86: error(/^ValueError.*Amount must/),
  87: check(/space|style|indent|uppercase/i),
  88: source(/\+\s*50\b|<\s*500\b/),
  89: error(/^(?:ImportError|ModuleNotFoundError).*rates|^NameError.*shipping/),
  90: either(
    check(/print.*import|import.*(?:print|quiet|display)/i),
    answer(/^Total 150/),
  ),
  91: error(/^Run stopped after \d+ seconds/),
  92: answer(/^\[\d+/, 1),
  93: check(/faulty|broken|incorrect.*pass|missed/i, 5, 6, 7),
  94: error(/^(?:ImportError|ModuleNotFoundError).*fees/),
  95: answer(/\.py$/),
  96: either(error(/^TypeError.*(?:str|int)/), answer(/['"]\d+['"]\]$/)),
  97: check(/argument|entire name|one piece/i),
  98: (f, s) => f.index === 2 && source(/returncode\s*==\s*1/)(f, s),
  99: check(/guard|print.*import|import.*(?:print|display|quiet)/i),
  100: check(/first hall|other hall|shared/i),
  101: either(
    answer(/^8$/, 1),
    answer(/^5$/, 2),
    source(/return self\.capacity\s*$/m),
  ),
  102: either(answer(/^True$/, 3), check(/negative|extra seat/i, 3)),
  103: error(/^AttributeError.*(?:set|setter|property)/i),
  104: either(answer(/^2$/), check(/both sessions|separate|shared/i)),
  105: answer(/^True$/, 3),
  106: answer(/^None$/, 3),
  107: check(/field order|guest.*room|room.*guest/i),
  108: answer(/Room\(free=/),
  109: check(/snapshot|copy|later booking/i),
  110: answer(/^\['A'\]$/, 4),
  111: answer(/datetime\.date/),
  112: answer(/\dT\d|:\d\d:\d\d/),
  113: answer(/\+05:30$/),
  114: answer(/^True$/, 1),
  115: check(/old|previous|replace/i),
  116: check(/first guest|lost|overwrit|conflict/i),
  117: answer(/^1$/, 1),
  118: error(/^TypeError.*Premium.*argument/),
  119: source(/\+=\s*10\b/),
  120: either(answer(/Rate|^None$/, 2), check(/abstract|construct.*Rate/i, 2)),
  121: check(/500|cutoff|boundary/i),
  122: check(/duplicate|twice|two|more than once|missed/i, 2),
  123: answer(/Hi Ben/, 3),
  124: check(/empty list|same list|supplied list|original list/i),
  125: answer(/, /),
  126: either(answer(/^\['Jo', 'Anne'\]/), source(/\.append\(name\)/)),
  127: answer(/BOLI/, 3),
  128: answer(/'A'.*'Z'/, 2),
  129: either(answer(/^Jo$/, 1), source(/return name\s*$/m)),
  130: error(/^TypeError.*bool.*not callable/),
  131: error(/^TypeError.*(?:str|int)/, 1),
  132: error(/^ValueError/, 4),
  133: check(/closing|closed|cleanup/i),
  134: answer(/^\['.', '.'/),
  135: check(/clos|cleanup/i, 2),
  136: check(/declined|permission|allowed|eligible/i),
  137: check(/pack|visible|place.*label/i),
  138: check(/entry|current text|read again/i),
  139: either(answer(/^Ready$/), check(/command|connect.*button/i)),
  140: answer(/^Saved\b/, 2, 3),
  141: answer(/\b44\b/, 1),
  142: either(answer(/^\[\]$/, 3), answer(/^\['T1', 'T2'\]$/, 1)),
  143: answer(/^\[2, 4\]$/, 1),
  144: either(answer(/^2$/, 1), source(/return len\(group\)/)),
  145: answer(/^6$/, 1),
  146: answer(/^\['A'/, 1),
  147: error(/^TypeError.*list.*not an iterator/),
  148: answer(/^\[2\b|^2$/),
  149: either(answer(/^6$/, 2), source(/sum\(count for/)),
  150: check(/time the job|clock|readings|perf_counter/i),
  151: check(/batch|four calls|three times|repeat/i),
  152: check(/no helper|record|profile|calls/i),
  153: either(check(/hit|reuse|cache/i), error(/^AttributeError.*cache_info/)),
  154: answer(/^None$/, 1),
  155: answer(/^\[8, 5, None\]$/, 1),
  156: either(source(/\bset\(\s*names\s*\)/), check(/repeat|duplicate/i)),
  157: check(/overlap|submit|together/i),
  158: either(
    check(/module level|worker function|pickl/i),
    error(/pickl|local object/i),
  ),
  159: check(/unknown|fake|unrecognized/i, 3),
  160: either(answer(/coroutine object/), error(/coroutine.*await/i)),
  161: answer(/^Lee ready$/),
  162: check(/job.*desk|order|first wait/i),
  163: check(/peak|overlap|sequential|together/i),
  164: answer(/Unavailable/, 3),
  165: answer(/^Finished$/, 1),
  166: answer(/^Offline$/, 1),
  167: check(/cleanup|wait.*cancel|still running/i, 1),
  168: check(/peak|simultaneous|more than two|at most two/i, 1),
  169: either(answer(/^\[(?:1)?\]$/, 3), check(/zero|0.*marker/i, 3)),
  170: check(/start.*(?:both|second)|together|overlap|first.*resume/i),
  171: check(/timeout|timed out|deadline|too late/i),
  172: error(/^ValueError/, 2),
  173: either(
    check(/wrong file|import.*counts|original.*function/i),
    error(/^ImportError.*seatkit/),
  ),
  174: error(/^AttributeError.*seatkit.*openings/),
  175: answer(/^5$/),
  176: check(/no examples|docstring|doctest|two examples/i),
  177: check(/different file|same label|given path/i),
  178: source(/return 0\s*$/m),
  179: either(answer(/\bkey\s*=/), source(/["']key["']\s*:/)),
  180: check(/missing.*(?:file|package)|before.*version/i),
  181: answer(/^True$/, 1),
  182: either(
    check(/installed.*import|package|missing.*module/i),
    error(/^ModuleNotFoundError.*seatkit/),
  ),
  183: answer(/^True$/, 2),
  184: check(/without raising|broken.*pass|incorrect.*pass|failed to catch/i),
  185: error(/^PackageNotFoundError|metadata was found/i),
  186: error(/^(?:AttributeError|ImportError).*fits/),
  187: answer(/^\[\]$/, 4, 6),
  188: check(/prompt|units/i),
  189: check(/second.*(?:visit|state|step)/i),
  190: check(/second|previous.*state|state.*visit/i),
  191: check(/state.*chang|mutat|unchanged|changed.*state/i, 1),
  192: check(/dictionary|list.*record|JSON object/i, 1),
  193: check(/reopen|save.*file|saved.*state/i),
  194: check(/mutat|state after|state.*change|change.*state/i),
  195: check(/twice|once|duplicate|repeated/i, 2),
  196: check(/third|step 3|additional.*example/i),
  197: check(/before.*press|early.*save|startup|on opening|already.*file/i),
  198: check(/wrong reply|reply.*match|starting record|missing.*reply/i),
  199: either(
    check(/missing.*(?:import|file)|installed.*fail/i),
    error(/^(?:ImportError|ModuleNotFoundError)/),
  ),
  200: check(/preview|saved.*bytes|written|changed.*record|twice/i, 1),
};

export function matchesDiagnostic(n: number, issue: Failure, code: string) {
  return symptom[n]?.(issue, code) ?? false;
}
