import { Grid } from './grid.js';

export function rng(seed) {
  let s = seed >>> 0;
  return () => { s = (s + 0x6d2b79f5) >>> 0; let t = s; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}

// Recursive backtracker on odd cells. cols and rows should be odd.
export function maze(cols, rows, seed = 1) {
  const g = new Grid(cols, rows); g.walls.fill(1);
  const r = rng(seed);
  const carve = (x, y) => g.setWall(x, y, false);
  const stack = [[1, 1]]; carve(1, 1);
  while (stack.length) {
    const [x, y] = stack[stack.length - 1];
    const opts = [[2, 0], [-2, 0], [0, 2], [0, -2]].filter(([dx, dy]) => { const nx = x + dx, ny = y + dy; return nx > 0 && ny > 0 && nx < cols - 1 && ny < rows - 1 && g.isWall(nx, ny); });
    if (!opts.length) { stack.pop(); continue; }
    const [dx, dy] = opts[Math.floor(r() * opts.length)];
    carve(x + dx / 2, y + dy / 2); carve(x + dx, y + dy); stack.push([x + dx, y + dy]);
  }
  return g;
}

export function scatter(cols, rows, density = 0.28, seed = 7) {
  const g = new Grid(cols, rows); const r = rng(seed);
  for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) {
    if (r() < density) g.setWall(x, y);
    else if (r() < 0.08) g.setCost(x, y, 5);
  }
  return g;
}
