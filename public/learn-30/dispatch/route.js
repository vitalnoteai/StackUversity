// Night Shift. All geometry is in the 512 × 122 logical pixels of the route.
// The caller owns the animation clock. Drawing at the same position is repeatable.
window.paintRoute = function paintRoute(canvas, position, cleared) {
  const ctx = canvas.getContext("2d");
  const xTruck = 28 + Math.round(114 * Math.max(0, Math.min(4, position)));
  const dawn = cleared >= 4;
  const ink = "#0b1027",
    trim = "#637cab",
    blue = "#293764",
    ice = "#8eeff7";
  const gold = "#ffc767",
    cream = "#fff1bf",
    lime = "#c6ff00";
  const rect = (x, y, w, h, color) => {
    ctx.fillStyle = color;
    ctx.fillRect(x, y, w, h);
  };
  function line(x, y, endX, endY, color) {
    const dx = endX - x,
      dy = endY - y,
      n = Math.max(Math.abs(dx), Math.abs(dy), 1);
    ctx.fillStyle = color;
    for (let j = 0; j <= n; j++)
      ctx.fillRect(
        x + Math.round((dx * j) / n),
        y + Math.round((dy * j) / n),
        1,
        1,
      );
  }
  function disc(x, y, r, color) {
    for (let dy = -r; dy <= r; dy++) {
      const w = Math.round(Math.sqrt(r * r - dy * dy));
      rect(x - w, y + dy, 2 * w + 1, 1, color);
    }
  }
  function lamp(x, y, color) {
    rect(x - 6, y - 4, 13, 9, color + "15");
    rect(x - 4, y - 6, 9, 13, color + "10");
    rect(x - 3, y - 2, 7, 5, color + "48");
    rect(x - 1, y - 1, 3, 3, color);
    rect(x, y, 1, 1, cream);
  }
  // Fixed seed keeps silhouettes and windows in place while the truck moves.
  let seed = 123;
  function rand(n) {
    seed = (1664525 * seed + 1013904223) >>> 0;
    return Math.floor((seed / 4294967296) * n);
  }
  const sky = dawn
    ? [
        "#5466bb",
        "#7475c8",
        "#a189cf",
        "#db91bd",
        "#fa9e98",
        "#ffb67e",
        "#ffd28b",
        "#ffe4a0",
      ]
    : [
        "#101337",
        "#171b4c",
        "#20245f",
        "#2a2c76",
        "#3a3584",
        "#554391",
        "#79509c",
        "#a65a99",
      ];
  for (let k = 0; k < 8; k++) rect(0, k * 10, 512, 10, sky[k]);
  for (let i = 0; i < 108; i++) {
    const x = rand(512),
      y = rand(50);
    if (!dawn && i % 19 === 0) {
      rect(x - 2, y, 5, 1, "#a9cefa");
      rect(x, y - 2, 1, 5, "#a9cefa");
    }
    rect(x, y, 1, 1, dawn ? "#ffd8e34d" : i % 3 === 0 ? "#efffff" : "#7b87be");
  }
  const orbY = dawn ? 42 : 24;
  disc(48, orbY, 23, dawn ? "#ffb97640" : "#9bcdff0e");
  disc(48, orbY, 17, dawn ? "#ffdc8840" : "#bafaff15");
  disc(48, orbY, 11, dawn ? "#fff3aa" : "#b4cdf2");
  disc(46, orbY - 1, 10, dawn ? "#fff6c3" : "#e1f7ff");
  if (!dawn) {
    rect(39, 20, 4, 3, "#bad4f3");
    rect(41, 23, 3, 1, "#bad4f3");
    rect(49, 28, 4, 3, "#bedaf5");
    rect(45, 16, 2, 2, "#bedaf5");
  }
  for (const [x, y, w] of [
    [-20, 34, 61],
    [64, 42, 59],
    [166, 28, 84],
    [270, 43, 57],
    [399, 20, 52],
    [421, 24, 65],
    [485, 45, 58],
  ]) {
    const color = dawn ? "#ffe9bc7a" : "#a68de536";
    rect(x, y, w, 2, color);
    rect(x + 8, y - 2, w - 21, 2, color);
    rect(x + 16, y - 4, w - 35, 2, color);
    rect(x + w - 2, y + 4, 14, 1, color);
  }
  // Distant ridges, a skyline and reflections in the river.
  for (let x = 0; x < 512; x += 3) {
    const y = Math.round(
      55 + 5 * Math.sin(x / 21) + 5 * Math.cos(x / 11) + 2 * Math.sin(x / 5),
    );
    rect(x, y, 3, 79 - y, dawn ? "#9a6692" : "#433e80");
    if (rand(4) === 0) rect(x, y, 3, 1, dawn ? "#d991aa" : "#625493");
  }
  for (let x = -5; x < 512; ) {
    const w = 6 + rand(11),
      y = 53 + rand(18),
      wall = dawn ? "#624e80" : "#252d61";
    rect(x, y, w, 78 - y, wall);
    rect(x, y, 2, 78 - y, dawn ? "#b87589" : "#414681");
    if (rand(3) === 0) {
      rect(x + 2, y - 4, w - 4, 4, wall);
      rect(x + 4, y - 9, 1, 6, wall);
      rect(x + 4, y - 9, 1, 1, "#f78b96");
    }
    for (let j = y + 3; j < 76; j += 4)
      for (let i = x + 3; i < x + w - 1; i += 4)
        if (rand(3) === 0)
          rect(i, j, 2, 2, rand(3) === 0 ? "#eab575" : "#73aee0");
    x += w + rand(3);
  }
  rect(0, 76, 512, 14, dawn ? "#536296" : "#203b6a");
  rect(0, 76, 512, 1, dawn ? "#dc94a7" : "#4a6794");
  for (let i = 0; i < 95; i++)
    rect(
      rand(512),
      77 + rand(11),
      2 + rand(11),
      1,
      dawn ? "#f997ae88" : "#5fa7c772",
    );
  for (let j = 0; j < 12; j++)
    rect(
      35 + rand(14),
      77 + j,
      4 + rand(16),
      1,
      dawn ? "#ffdc98" : "#93e6ff87",
    );
  function pine(x, h) {
    rect(x - 1, 89 - h, 3, h, ink);
    for (let j = 0; j < 4; j++) {
      const start = 89 - h + Math.floor((j * h) / 6),
        w = Math.floor((h * (j + 3)) / 24);
      for (let i = 0; i < w; i++) {
        rect(x - i, start + 2 * i, 2 * i + 1, 2, "#0a1b32");
        rect(
          x - i,
          start + 2 * i,
          Math.max(1, i),
          2,
          j % 2 ? "#174258" : "#175066",
        );
        rect(x - i, start + 2 * i, 1, 1, "#337181");
      }
    }
  }
  for (const [x, h] of [
    [0, 47],
    [14, 29],
    [78, 26],
    [92, 37],
    [101, 22],
    [186, 30],
    [198, 42],
    [211, 24],
    [303, 33],
    [314, 46],
    [326, 26],
    [404, 27],
    [419, 40],
    [434, 24],
    [511, 42],
  ])
    pine(x, h);
  rect(0, 88, 512, 6, ink);
  for (let i = 0; i < 115; i++)
    rect(rand(512), 86 + rand(4), 3 + rand(6), 2, "#103043");
  // Station lights move from standby amber to signal green.
  const light = (n) => (cleared >= n ? lime : gold);
  function signal(x, y, n) {
    const color = light(n);
    if (cleared >= n) disc(x, y, 11, lime + "1c");
    rect(x - 2, y - 2, 5, 5, ink);
    lamp(x, y, color);
  }
  function base(x, w, n) {
    rect(x, 87, w, 5, ink);
    rect(x + 2, 88, w - 4, 2, cleared >= n ? lime : "#577497");
  }
  // Radio tower, lattice bracing, aerials and transmitter shed.
  for (let j = 0; j < 5; j++) {
    const y = 25 + j * 12,
      w = 2 + j * 2;
    for (const side of [-1, 1]) {
      const start = 142 + side * w,
        end = 142 + side * (w + 2);
      line(start, y, end, y + 12, ink);
      line(start - 1, y, end - 1, y + 12, j % 2 ? "#ff7772" : "#b5cbee");
      line(start, y, 142 - side * (w + 2), y + 12, "#8196c0");
    }
    rect(142 - w, y, w * 2 + 1, 2, blue);
  }
  rect(141, 13, 2, 13, ice);
  rect(133, 28, 18, 2, trim);
  for (const x of [132, 150]) rect(x, 24, 2, 10, "#becee8");
  for (const side of [-1, 1])
    for (const r of [7, 13]) {
      const x = 142 + side * r,
        col = cleared >= 1 ? lime : "#86d9fa";
      rect(x, 10, 1, 7, col);
      line(x, 10, x - side * 3, 7, col);
      line(x, 16, x - side * 3, 19, col);
    }
  signal(142, 13, 1);
  rect(107, 70, 28, 18, ink);
  rect(109, 72, 24, 14, blue);
  rect(105, 68, 32, 3, trim);
  rect(113, 76, 7, 10, ink);
  rect(123, 76, 7, 5, light(1));
  rect(126, 76, 1, 5, ink);
  rect(112, 60, 2, 8, trim);
  rect(108, 61, 10, 1, ice);
  base(105, 54, 1);
  // Supply depot with sawtooth roof and two recessed loading bays.
  rect(218, 54, 75, 35, ink);
  rect(220, 56, 71, 30, "#3c5082");
  for (let j = 0; j < 3; j++) {
    const x = 218 + 25 * j;
    for (let i = 0; i < 12; i++) rect(x + i * 2, 54 - i, 2, 2 + i, "#263962");
    line(x, 54, x + 23, 42, ice);
    rect(x + 13, 50, 9, 4, light(2));
  }
  rect(216, 56, 79, 4, ink);
  rect(217, 56, 77, 1, trim);
  for (const x of [224, 248]) {
    rect(x, 63, 20, 23, ink);
    rect(x + 2, 66, 16, 17, "#192341");
    for (let y = 67; y < 82; y += 3) rect(x + 2, y, 16, 1, "#485881");
    rect(x + 4, 62, 12, 2, light(2));
    rect(x + 1, 84, 18, 2, gold);
  }
  rect(272, 64, 14, 13, ink);
  rect(274, 66, 10, 7, ice);
  rect(278, 66, 1, 7, blue);
  for (const [x, y] of [
    [272, 78],
    [282, 78],
    [277, 70],
  ]) {
    rect(x, y, 10, 9, ink);
    rect(x + 1, y + 1, 8, 7, "#bf713b");
    rect(x + 2, y + 1, 3, 4, gold);
  }
  rect(255, 34, 2, 15, trim);
  signal(256, 34, 2);
  base(215, 82, 2);
  // Traffic control tower with a glass cabin, balcony and service ladder.
  rect(359, 56, 22, 33, ink);
  rect(361, 57, 17, 31, "#495d89");
  rect(371, 57, 7, 31, blue);
  rect(362, 57, 2, 31, "#93accd");
  for (let y = 61; y <= 85; y += 4) rect(370, y, 7, 1, "#95c0d3");
  for (let i = 0; i < 6; i++) rect(350 + i, 49 + i * 2, 40 - i * 2, 2, ink);
  rect(349, 32, 42, 18, ink);
  rect(351, 33, 38, 3, "#3d6384");
  for (let j = 0; j < 5; j++) {
    const x = 352 + j * 7;
    rect(x, 36, 6, 10, cleared >= 3 ? "#76d5c8" : "#48a7d0");
    rect(x, 36, 6, 2, "#c3fafd");
    line(x, 42, x + 4, 38, "#a3eef9");
    rect(x, 45, 6, 1, light(3));
  }
  rect(344, 49, 52, 3, trim);
  rect(346, 48, 48, 1, ice);
  rect(346, 29, 48, 4, ink);
  rect(346, 29, 48, 1, light(3));
  rect(358, 24, 24, 5, trim);
  rect(369, 13, 2, 11, ice);
  rect(382, 19, 1, 10, trim);
  signal(370, 13, 3);
  base(352, 36, 3);
  // Dispatch base, radio array, garage doors and illuminated bolt emblem.
  rect(445, 53, 61, 36, ink);
  rect(448, 55, 55, 31, blue);
  rect(440, 52, 67, 4, trim);
  rect(442, 52, 65, 1, ice);
  rect(471, 36, 26, 51, ink);
  rect(473, 38, 22, 47, "#394776");
  rect(469, 35, 30, 3, trim);
  rect(483, 23, 2, 12, trim);
  signal(484, 23, 4);
  rect(475, 42, 18, 18, "#17253f");
  for (let j = 0; j < 7; j++) {
    rect(484 - Math.floor(j / 2), 44 + j, 5, 1, light(4));
    rect(
      482 + Math.floor(j / 2) - j,
      51 + j,
      6 - Math.floor(j * 0.7),
      1,
      light(4),
    );
  }
  for (const x of [451, 475]) {
    rect(x, 64, 17, 22, ink);
    rect(x + 2, 67, 13, 17, "#29375d");
    for (let y = 69; y < 83; y += 4) rect(x + 2, y, 13, 1, trim);
    rect(x + 1, 64, 15, 2, light(4));
  }
  rect(453, 41, 2, 11, trim);
  rect(449, 42, 10, 1, ice);
  rect(449, 45, 10, 1, trim);
  base(442, 66, 4);
  // Road and lamps.
  for (const x of [60, 171, 332, 430]) {
    rect(x, 67, 2, 25, ink);
    rect(x - 7, 67, 8, 2, ink);
    for (let j = 0; j < 8; j++)
      rect(x - 10 - j, 70 + 3 * j, 9 + 2 * j, 3, "#ffc76719");
    lamp(x - 6, 69, gold);
  }
  rect(0, 92, 512, 3, "#657791");
  rect(0, 95, 512, 19, "#20253d");
  rect(0, 96, 512, 1, "#adb5ce");
  rect(0, 112, 512, 2, "#edb361");
  for (let x = 0; x < 512; x += 29) rect(x, 103, 14, 2, "#a3a1b3");
  rect(0, 114, 512, 8, ink);
  for (let j = 0; j < 85; j++)
    rect(rand(512), 116 + rand(5), rand(9) + 2, 1, "#1d3948");
  // Dispatch truck. Wheel hubs turn with distance. No timers or background loop.
  const t = xTruck;
  for (let j = 0; j < 7; j++)
    rect(
      t + 18 + j * 4,
      100 - Math.floor(j / 2),
      4,
      5 + j,
      "#ffeb92" + ["60", "50", "40", "32", "24", "16", "0a"][j],
    );
  rect(t - 22, 108, 45, 4, "#070b1b");
  rect(t - 20, 87, 24, 21, ink);
  rect(t - 18, 89, 21, 17, "#ecf4e8");
  rect(t - 18, 89, 20, 2, "#ffffff");
  rect(t - 18, 100, 21, 5, "#ef4d45");
  rect(t - 18, 101, 21, 1, "#ffad4d");
  for (let b = 0; b < 3; b++)
    rect(t - 15 + b * 3, 96 - b * 2, 2, 2 + b * 2, "#145978");
  rect(t - 3, 92, 3, 6, "#395676");
  rect(t + 3, 90, 9, 18, ink);
  rect(t + 12, 94, 3, 13, ink);
  rect(t + 13, 98, 6, 10, ink);
  rect(t + 4, 92, 7, 13, cream);
  rect(t + 5, 93, 6, 6, "#3389a8");
  rect(t + 11, 96, 2, 3, ice);
  line(t + 6, 97, t + 9, 94, ice);
  rect(t + 4, 100, 14, 5, "#ff674a");
  rect(t + 4, 101, 9, 2, cream);
  rect(t + 15, 100, 4, 3, cream);
  rect(t + 15, 105, 6, 2, trim);
  rect(t - 20, 102, 3, 3, "#ff7964");
  rect(t - 19, 106, 37, 2, ink);
  for (const dx of [-11, 11]) {
    rect(t + dx - 4, 105, 9, 5, ink);
    rect(t + dx - 3, 104, 7, 8, ink);
    rect(t + dx - 2, 106, 5, 4, trim);
    rect(t + dx - (t % 2), 107, 2, 2, cream);
  }
  rect(t + 3, 88, 9, 2, ink);
  lamp(t + 5, 87, "#3fbcff");
  lamp(t + 10, 87, "#ff6b63");
};
