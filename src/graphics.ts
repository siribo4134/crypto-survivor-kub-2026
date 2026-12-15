// Original low-resolution cityscape. A fixed seed makes every skyline reproducible.
export function skyline(canvas: HTMLCanvasElement) {
  const w = 360,
    h = 116;
  canvas.width = w;
  canvas.height = h;
  const c = canvas.getContext("2d")!;
  let seed = 781;
  const rand = () => (seed = (seed * 1664525 + 1013904223) >>> 0) / 4294967296;
  c.fillStyle = "#14291f";
  c.fillRect(0, 0, w, h);
  for (let i = 0; i < 140; i++) {
    c.fillStyle = i % 3 ? "#31513b" : "#72946a";
    c.fillRect(rand() * w, rand() * h, 1, 1);
  }
  c.fillStyle = "#a9dc78";
  c.beginPath();
  c.arc(251, 35, 23, 0, Math.PI * 2);
  c.fill();
  for (let y = 32; y < 60; y += 4) {
    c.fillStyle = "#26432d";
    c.fillRect(222, y, 58, 1 + (y > 45 ? 1 : 0));
  }
  for (let layer = 0; layer < 3; layer++) {
    let x = -7;
    while (x < w) {
      const bw = 6 + Math.floor(rand() * 13),
        bh = 5 + Math.floor(rand() * (25 + layer * 11));
      const top = h - 15 - layer * 2 - bh;
      c.fillStyle = ["#385642", "#233e32", "#11291e"][layer];
      c.fillRect(x, top, bw, bh + 36);
      if (rand() > 0.65) c.fillRect(x + 3, top - 5, 2, 5);
      for (let a = x + 2; a < x + bw - 1; a += 4)
        for (let b = top + 3; b < h; b += 5)
          if (rand() > 0.63) {
            c.fillStyle = layer === 2 ? "#6e9960" : "#507651";
            c.fillRect(a, b, 2, 1);
          }
      x += bw + 2;
    }
  }
  // Pixel billboard, outline and twin supports.
  c.fillStyle = "#0c1b13";
  c.fillRect(130, 34, 88, 40);
  c.fillRect(139, 74, 4, 28);
  c.fillRect(207, 74, 4, 28);
  c.strokeStyle = "#8cc777";
  c.strokeRect(132.5, 36.5, 82, 34);
  c.fillStyle = "#c4f897";
  c.font = "bold 15px monospace";
  c.fillText("HODL", 155, 59);
}
export function plot(
  canvas: HTMLCanvasElement,
  points: number[],
  kind: "candles" | "line",
) {
  const rect = canvas.getBoundingClientRect(),
    w = Math.max(100, rect.width),
    h = rect.height;
  const d = Math.min(devicePixelRatio || 1, 2);
  canvas.width = w * d;
  canvas.height = h * d;
  const c = canvas.getContext("2d")!;
  c.scale(d, d);
  const right = kind === "candles" ? 52 : 3,
    pw = w - right;
  const lo = Math.min(...points) * 0.98,
    hi = Math.max(...points) * 1.02;
  const y = (v: number) => 8 + ((hi - v) / (hi - lo)) * (h - 21);
  c.font = "10px monospace";
  for (let i = 0; i < 4; i++) {
    const yy = 8 + ((h - 21) * i) / 3;
    c.strokeStyle = "#26342e";
    c.setLineDash([3, 4]);
    c.beginPath();
    c.moveTo(0, yy);
    c.lineTo(pw, yy);
    c.stroke();
    if (kind === "candles") {
      c.fillStyle = "#819187";
      c.fillText(((hi - ((hi - lo) * i) / 3) / 100).toFixed(2), pw + 6, yy + 4);
    }
  }
  c.setLineDash([]);
  const dx = pw / Math.max(1, points.length - 1);
  if (kind === "line") {
    c.strokeStyle = "#a6e879";
    c.lineWidth = 2;
    c.beginPath();
    points.forEach((v, i) => (i ? c.lineTo(i * dx, y(v)) : c.moveTo(0, y(v))));
    c.stroke();
    c.fillStyle = "#b9f89b";
    c.fillRect((points.length - 1) * dx - 2, y(points.at(-1)!) - 2, 4, 4);
    return;
  }
  for (let i = 1; i < points.length; i++) {
    const a = y(points[i - 1]),
      b = y(points[i]),
      x = (i - 0.5) * dx;
    c.fillStyle = b <= a ? "#85e4a3" : "#e78777";
    c.fillRect(x, Math.min(a, b) - 3, 1, Math.abs(a - b) + 7);
    c.fillRect(
      x - dx * 0.3,
      Math.min(a, b),
      Math.max(2, dx * 0.6),
      Math.max(2, Math.abs(a - b)),
    );
  }
}
export function candles(prices: number[]) {
  const warm = [
    88, 89, 88, 90, 92, 91, 93, 94, 92, 93, 91, 93, 94, 96, 94, 97, 96, 98, 97,
    99, 98, 100,
  ].map((x) => x * 100);
  const result = [...warm];
  for (let i = 1; i < prices.length; i++) {
    const a = prices[i - 1],
      b = prices[i];
    result.push(a + (b - a) * 0.35, a + (b - a) * 0.21, a + (b - a) * 0.72, b);
  }
  return result.slice(-36);
}
