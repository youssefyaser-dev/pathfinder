// Grid model: 0 = open, 1 = wall, weights stored separately (1 = normal, 5 = rough terrain).
export class Grid {
  constructor(cols, rows) {
    this.cols = cols; this.rows = rows;
    this.walls = new Uint8Array(cols * rows);
    this.cost = new Uint8Array(cols * rows).fill(1);
  }
  id(x, y) { return y * this.cols + x; }
  xy(id) { return [id % this.cols, Math.floor(id / this.cols)]; }
  inside(x, y) { return x >= 0 && y >= 0 && x < this.cols && y < this.rows; }
  setWall(x, y, v = true) { if (this.inside(x, y)) this.walls[this.id(x, y)] = v ? 1 : 0; }
  setCost(x, y, c) { if (this.inside(x, y)) this.cost[this.id(x, y)] = c; }
  isWall(x, y) { return !this.inside(x, y) || this.walls[this.id(x, y)] === 1; }
  neighbors(id, diagonal = false) {
    const [x, y] = this.xy(id);
    const out = [];
    const dirs = [[1, 0], [0, 1], [-1, 0], [0, -1]];
    if (diagonal) dirs.push([1, 1], [-1, 1], [-1, -1], [1, -1]);
    for (const [dx, dy] of dirs) {
      const nx = x + dx, ny = y + dy;
      if (this.isWall(nx, ny)) continue;
      // no corner cutting through walls
      if (dx !== 0 && dy !== 0 && (this.isWall(x + dx, y) || this.isWall(x, y + dy))) continue;
      out.push([this.id(nx, ny), dx !== 0 && dy !== 0 ? Math.SQRT2 : 1]);
    }
    return out;
  }
}
