// Card art: a herring drawn as a cross-stitch pattern.
// Every cell of the grid is one "X" stitch; the faint grid and the
// stronger line every 10 cells make it read like a printed chart.
window.CrossStitch = (() => {
  const THREAD = {
    K: "#2a2926", // ink: the back
    G: "#55636f", // slate: the side
    S: "#9ba2a7", // silver: the belly, bubbles
    R: "#7a1620", // oxblood: gill, border (matches the wax)
    W: "#fbf7ec", // paper-coloured stitch (eye shine)
  };

  // facing left; spaces are empty canvas
  const HERRING = [
    "           KKKK              ",
    "        KKKKKKKKKKK       KKK",
    "     KKKKKKKKKKKKKKKKK   KKKK",
    "   KKGGGGGGGGGGGGGGGGKK KKK  ",
    "  KSSSGGGGGGGGGGGGGGGGGKKKK  ",
    " KSSKSRGGGGGGGGGGGGGGGGGKK   ",
    "KSSSSSRGGGGGGGGGGGGGGGGGGK   ",
    " SSSSSRSSSSSSSSSSSSSSSSSSS   ",
    "  SSSSSSSSSSSSSSSSSSSSSSSSSS ",
    "    SSSSSSSSSSSSSSSSSSS SSSS ",
    "       SSSSSSSSSSSSSS    SSSS",
    "          SS     SS          ",
  ];
  const BUBBLE_S = [" S ", "S S", " S "];
  const BUBBLE_L = [" SS ", "S  S", "S  S", " SS "];

  function draw(canvas, { cols = 33, paper = "#fbf7ec" } = {}) {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const W = canvas.clientWidth, H = canvas.clientHeight;
    if (!W || !H) return;
    canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr);
    const g = canvas.getContext("2d");
    g.setTransform(dpr, 0, 0, dpr, 0, 0);
    const c = W / cols, rows = Math.floor(H / c), oy = (H - rows * c) / 2;
    g.fillStyle = paper; g.fillRect(0, 0, W, H);

    // the chart grid
    for (let i = 0; i <= cols; i++) line(g, i * c, 0, i * c, H, i % 10 === 1 ? .3 : .09);
    for (let j = 0; j <= rows; j++) line(g, 0, oy + j * c, W, oy + j * c, j % 10 === 1 ? .3 : .09);

    let seed = 11; const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
    const stitch = (x, y, col) => {
      if (x < 0 || y < 0 || x >= cols || y >= rows) return;
      const px = x * c, py = oy + y * c, m = c * .2, j = () => (rnd() - .5) * c * .06;
      g.lineCap = "round"; g.lineWidth = c * .3;
      g.strokeStyle = shade(col, -.18);   // under stitch
      g.beginPath(); g.moveTo(px + m + j(), py + c - m + j()); g.lineTo(px + c - m + j(), py + m + j()); g.stroke();
      g.strokeStyle = col;                // top stitch
      g.beginPath(); g.moveTo(px + m + j(), py + m + j()); g.lineTo(px + c - m + j(), py + c - m + j()); g.stroke();
    };
    const place = (art, x0, y0) => art.forEach((row, y) => [...row].forEach((ch, x) => THREAD[ch] && stitch(x0 + x, y0 + y, THREAD[ch])));

    // fish in the middle, a little below centre so the bubbles have room
    const fw = HERRING[0].length, fh = HERRING.length;
    const fx = Math.floor((cols - fw) / 2), fy = Math.floor(rows * .6 - fh / 2);
    place(HERRING, fx, fy);
    // bubbles rising from the mouth
    place(BUBBLE_S, fx - 1, fy - 4);
    place(BUBBLE_L, fx + 2, fy - 10);
    place(BUBBLE_S, fx, fy - 15);

    // sampler borders: a little wave, top and bottom
    const wave = (y) => { for (let x = 1; x < cols - 1; x++) stitch(x, y + (x % 2), THREAD.R); };
    wave(1); wave(rows - 3);
  }

  function line(g, x1, y1, x2, y2, a) {
    g.strokeStyle = `rgba(42,41,38,${a})`; g.lineWidth = .6;
    g.beginPath(); g.moveTo(x1, y1); g.lineTo(x2, y2); g.stroke();
  }
  function shade(hex, k) {
    const n = parseInt(hex.slice(1), 16), f = (v) => Math.round(Math.max(0, Math.min(255, v + v * k)));
    return `rgb(${f(n >> 16)},${f((n >> 8) & 255)},${f(n & 255)})`;
  }
  return { draw };
})();
