import {
  lab,
  must,
  num,
  one,
  series,
  round,
  sum,
  order,
  same,
  type Subject,
  type Model,
  type State,
  type Action,
} from "./machine.ts";

export function image(o: Subject, i: number) {
  return lab(
    i,
    "Non-destructive crop and mask",
    "frame.edit",
    {
      bitmap: ["001100", "011110", "011010", "001100"],
      original: "6 × 4",
      tone: "mint",
    },
    "Pixels are encoded as 1 for foreground and 0 for background. Coordinates start at zero. crop takes left, top and a square side. Reorder steps to preserve the mask.",
    {
      "crop 1 0 4": (s, x, y, w) => {
        const a = num(x, 0, 5),
          b = num(y, 0, 3),
          n = num(w, 1, 4);
        must(
          [a, b, n].every(Number.isInteger) &&
            a + n <= s.bitmap[0].length &&
            b + n <= s.bitmap.length,
          "Keep all four edges within the current frame.",
        );
        s.bitmap = s.bitmap
          .slice(b, b + n)
          .map((r: string) => r.slice(a, a + n));
      },
      mirror: (s) => {
        s.bitmap = s.bitmap.map((r: string) => [...r].reverse().join(""));
      },
      invert: (s) => {
        s.bitmap = s.bitmap.map((r: string) =>
          r.replace(/[01]/g, (v) => (v === "0" ? "1" : "0")),
        );
      },
      "fill gold": (s, a) => {
        s.tone = one(a, "mint gold blue");
      },
      "pixel 2 2 1": (s, a, b, c) => {
        const y = num(b, 0, s.bitmap.length - 1),
          x = num(a, 0, s.bitmap[0].length - 1);
        must(
          Number.isInteger(x) && Number.isInteger(y),
          "Use whole pixel coordinates.",
        );
        s.bitmap = s.bitmap.with(
          y,
          [...s.bitmap[y]].with(x, one(c, "0 1")).join(""),
        );
      },
    },
    [
      [
        "Remove one column from each side and keep the full height.",
        "crop 1 0 4",
        (s) => same(s.bitmap, ["0110", "1111", "1101", "0110"]),
      ],
      [
        "Correct the one missing interior pixel after the centered crop. Use a gold foreground.",
        "crop 1 0 4|pixel 2 2 1|fill gold",
        (s) =>
          same(s.bitmap, ["0110", "1111", "1111", "0110"]) && s.tone === "gold",
        "crop 1 0 4|pixel 1 2 1|fill gold",
      ],
      [
        "Start from the original. Isolate a centered four-pixel square, mirror and invert it, then turn the foreground blue. Target rows 1001, 0000, 0100, 1001.",
        "crop 1 0 4|mirror|invert|fill blue",
        (s) =>
          same(s.bitmap, ["1001", "0000", "0100", "1001"]) && s.tone === "blue",
      ],
    ],
  );
}
export function timecode(o: Subject, i: number) {
  return lab(
    i,
    "Align captions to the active clip",
    "captions.edit",
    {
      duration: 12,
      spoken: [3, 7],
      cue: [2, 6],
      transcript: "the gate",
      frames: 0,
    },
    "Cue times are seconds relative to clip start. Trimming shifts both tracks. Use words for the corrected transcript. render calculates the total frames.",
    {
      "shift 1": (s, a) => {
        s.cue = s.cue.map((v: number) => v + num(a, -10, 10));
        s.frames = 0;
      },
      "trim 1 9": (s, a, b) => {
        const start = num(a, 0, s.duration),
          end = num(b, start, s.duration);
        must(
          start <= s.spoken[0] && end >= s.spoken[1],
          "Do not cut the spoken phrase.",
        );
        s.duration = end - start;
        s.cue = s.cue.map((v: number) => v - start);
        s.spoken = s.spoken.map((v: number) => v - start);
        s.frames = 0;
      },
      "words gate open…": (s, a, b, c, x) => {
        s.transcript = x;
        s.frames = 0;
      },
      "render 24": (s, a) => {
        s.frames = s.duration * num(a, 1, 60);
        s.rate = +a;
      },
    },
    [
      [
        "Align the subtitle to the phrase.",
        "shift 1",
        (s) => same(s.cue, [3, 7]),
      ],
      [
        "Keep the entire phrase. Change the transcript to gate open, align and render at 24 fps.",
        "shift 1|words gate open|render 24",
        (s) =>
          s.frames === 288 &&
          s.transcript === "gate open" &&
          same(s.cue, s.spoken),
        "shift -1|words gate open|render 24",
      ],
      [
        "Trim to seconds 2–10. Align the subtitle, transcribe gate open and export 30 fps.",
        "trim 2 10|shift 1|words gate open|render 30",
        (s) =>
          s.frames === 240 &&
          s.rate === 30 &&
          same(s.spoken, [1, 5]) &&
          same(s.cue, s.spoken) &&
          s.transcript === "gate open",
      ],
    ],
  );
}
export function spatial(o: Subject, i: number) {
  return lab(
    i,
    "Transform a triangle",
    "mesh.scene",
    {
      vertices: [
        [0, 0],
        [2, 0],
        [0, 1],
      ],
      area: 1,
    },
    "scale changes both coordinates around the origin. move translates each point. rotate turns a quarter turn counterclockwise. bake computes signed area from the final coordinates.",
    {
      "scale 2": (s, a) => {
        s.vertices = s.vertices.map(([x, y]: number[]) => [
          x * num(a, -3, 3),
          y * num(a, -3, 3),
        ]);
        s.baked = false;
      },
      "move 2 1": (s, a, b) => {
        s.vertices = s.vertices.map(([x, y]: number[]) => [
          x + num(a, -10, 10),
          y + num(b, -10, 10),
        ]);
        s.baked = false;
      },
      rotate: (s) => {
        s.vertices = s.vertices.map(([x, y]: number[]) => [-y, x]);
        s.baked = false;
      },
      bake: (s) => {
        const [[x, y], [u, v], [w, t]] = s.vertices;
        s.area = ((u - x) * (t - y) - (w - x) * (v - y)) / 2;
        s.baked = true;
      },
    },
    [
      [
        "Double the scale and bake a mesh of area 4.",
        "scale 2|bake",
        (s) => s.baked && s.area === 4,
      ],
      [
        "Correct the order. Double size but leave the first vertex at (2,1). Bake the result.",
        "scale 2|move 2 1|bake",
        (s) => s.baked && s.area === 4 && same(s.vertices[0], [2, 1]),
        "move 2 1|scale 2|bake",
      ],
      [
        "Bake a triangle with vertices (3,1), (3,5), (1,1) in that order.",
        "rotate|scale 2|move 3 1|bake",
        (s) =>
          s.baked &&
          same(s.vertices, [
            [3, 1],
            [3, 5],
            [1, 1],
          ]),
      ],
    ],
  );
}
export function dynamics(o: Subject, i: number) {
  return lab(
    i,
    "Simulate a discrete controller",
    "controller.plan",
    { target: 10, x: 0, gain: 0.5, chart: [0] },
    "Each tick adds gain × (target − current) to the state. Use a disturbance to perturb it. Avoid overshooting the target during recovery.",
    {
      "gain 0.5": (s, a) => {
        s.gain = num(a, 0, 2);
      },
      "shock -4": (s, a) => {
        s.before = s.x;
        s.shock = num(a);
        s.x += s.shock;
        s.chart = [...s.chart, s.x];
      },
      "tick 3": (s, a) => {
        const n = num(a, 1, 12);
        must(
          Number.isInteger(n) && n + s.chart.length <= 42,
          "Use a short integer simulation.",
        );
        for (let k = 0; k < n; k++) {
          s.x = round(s.x + s.gain * (s.target - s.x));
          s.chart = [...s.chart, s.x];
        }
      },
    },
    [
      ["Use the default gain to reach 8.75.", "tick 3", (s) => s.x === 8.75],
      [
        "Settle within 0.1 in five ticks with no overshoot.",
        "gain 0.7|tick 5",
        (s) => s.chart.length === 6 && s.x >= 9.9 && Math.max(...s.chart) <= 10,
        "gain 1.5|tick 5",
      ],
      [
        "Reach the target, apply a shock of −4 and recover within 0.05 in a total of ten ticks or fewer without overshooting.",
        "gain 1|tick 1|shock -4|gain 0.8|tick 3",
        (s) =>
          s.before === 10 &&
          s.shock === -4 &&
          s.x >= 9.95 &&
          s.chart.length <= 12 &&
          Math.max(...s.chart) <= 10,
      ],
    ],
  );
}
export function tokens(o: Subject, i: number) {
  return lab(
    i,
    "Plan a padded token batch",
    "batch.plan",
    { sequences: [[7, 2], [4, 8, 3, 1], [5]], width: 0, limit: 15 },
    "Pad each sequence to a common width using zero. The mask marks real tokens with 1. The limit counts every slot, including padding. Avoid truncation.",
    {
      "append 2,3": (s, a) => {
        s.sequences = [...s.sequences, series(a)];
        s.padded = null;
        s.mask = null;
      },
      "pad 4": (s, a) => {
        s.width = num(a, 1, 12);
        must(
          Number.isInteger(s.width) &&
            s.sequences.every((v: number[]) => v.length <= s.width),
          "Increase width to fit the longest sequence.",
        );
        s.padded = s.sequences.map((v: number[]) =>
          v.concat(Array(s.width - v.length).fill(0)),
        );
        s.slots = s.width * s.padded.length;
        s.mask = null;
      },
      mask: (s) => {
        must(s.padded, "Pad before masking.");
        s.mask = s.sequences.map((v: number[]) =>
          Array.from({ length: s.width }, (_, k) => Number(k < v.length)),
        );
      },
      "drop 3": (s, a) => {
        must(s.sequences.length > 1, "Keep at least one row.");
        s.sequences = s.sequences.filter(
          (_: any, k: number) => k !== num(a, 1, s.sequences.length) - 1,
        );
        s.padded = null;
        s.mask = null;
      },
    },
    [
      [
        "Pad all three sequences to the shortest legal width.",
        "pad 4",
        (s) => s.padded && s.slots === 12 && s.width === 4,
      ],
      [
        "Fix truncation and produce a mask for all original rows.",
        "pad 4|mask",
        (s) =>
          s.mask &&
          same(s.mask, [
            [1, 1, 0, 0],
            [1, 1, 1, 1],
            [1, 0, 0, 0],
          ]),
        "pad 3|mask",
      ],
      [
        "Replace the one-token row with [9,8,7,6,5]. Use exactly 15 slots and supply the mask.",
        "drop 3|append 9,8,7,6,5|pad 5|mask",
        (s) =>
          s.mask &&
          s.slots === 15 &&
          same(s.sequences, [
            [7, 2],
            [4, 8, 3, 1],
            [9, 8, 7, 6, 5],
          ]),
      ],
    ],
  );
}
