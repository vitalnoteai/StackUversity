// Use stable lesson keys for both course search and the printed skill index.
export const mastery: [string, string[]][] = [
  [
    "Install Python and run it independently",
    ["install-python", "file-run", "standalone"],
  ],
  [
    "Interpreter and interactive console",
    ["install-python", "console", "file-run"],
  ],
  ["Virtual environments", ["isolate-project", "get-package", "pin-version"]],
  [
    "Install and manage third-party packages",
    ["get-package", "pin-version", "seat-install"],
  ],
  [
    "Variable scope and namespaces",
    ["local-count", "import-tool", "own-module", "rule-maker"],
  ],
  [
    "Mutable and immutable objects",
    ["values", "share-list", "ticket-pair", "separate-records"],
  ],
  [
    "Object references and memory management",
    ["share-list", "release-name", "copy-list", "fresh-default"],
  ],
  [
    "Advanced string manipulation",
    ["read-docs", "clean-label", "price-tag", "receipt-lines"],
  ],
  ["Regular expressions", ["match-ticket"]],
  [
    "Tuples and specialized collections",
    ["ticket-pair", "count-orders", "table-check"],
  ],
  ["Recursion", ["nested-count"]],
  ["Lambda functions", ["short-rule", "rank-guests"]],
  ["Inheritance", ["inherit-rate", "test-class"]],
  ["Encapsulation", ["guarded-limit", "reservation-desk"]],
  ["Polymorphism", ["common-rule", "abstract-rate"]],
  ["Abstract classes", ["abstract-rate"]],
  ["Special methods", ["special-count", "ticket-iterator"]],
  ["Advanced type annotations", ["typed-choice", "callable-hint"]],
  ["Custom iterators", ["single-pass", "ticket-iterator", "stream-totals"]],
  ["Dates, times and time zones", ["day-span", "local-time", "time-zone"]],
  ["Decimal precision and rounding", ["exact-money", "round-money"]],
  [
    "Operating system settings and files",
    ["file-path", "folder-setting", "scan-folder"],
  ],
  [
    "External processes",
    ["helper-program", "helper-failure", "isolate-project"],
  ],
  ["Command-line arguments", ["arguments", "flags", "standalone"]],
  ["Multithreading", ["thread-pool", "shared-count", "choose-workers"]],
  ["Multiprocessing", ["process-pool", "choose-workers"]],
  ["Logging", ["log-visit"]],
  [
    "Advanced debugging",
    ["trace-bill", "last-frame", "pause-debug", "app-repair"],
  ],
  [
    "Advanced automated testing",
    ["postage-fix", "test-class", "test-double", "app-tests"],
  ],
  ["Read Python documentation", ["read-docs", "clean-label"]],
  [
    "Organize large multi-file programs",
    [
      "own-module",
      "entry-point",
      "seat-folder",
      "seat-public",
      "multi-program",
      "app-submit",
    ],
  ],
  [
    "Python coding conventions and best practices",
    ["clear-code", "small-helpers", "entry-point"],
  ],
  [
    "Refactor and maintain existing code",
    ["postage-fix", "refactor-fees", "app-repair", "app-return"],
  ],
  [
    "Build standalone programs from scratch",
    [
      "van-finder",
      "standalone",
      "window-app",
      "app-heart",
      "personal-window",
      "app-release",
    ],
  ],
  [
    "Tkinter graphical interfaces",
    [
      "window-title",
      "window-field",
      "window-click",
      "window-error",
      "window-app",
      "personal-window",
    ],
  ],
];

export function skillsFor(key: string) {
  return mastery
    .filter(([, keys]) => keys.includes(key))
    .map(([topic]) => topic);
}
