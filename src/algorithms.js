import { MinHeap } from './heap.js';

const heuristics = {
  manhattan: (ax, ay, bx, by) => Math.abs(ax - bx) + Math.abs(ay - by),
  euclid: (ax, ay, bx, by) => Math.hypot(ax - bx, ay - by),
  octile: (ax, ay, bx, by) => { const dx = Math.abs(ax - bx), dy = Math.abs(ay - by); return dx + dy + (Math.SQRT2 - 2) * Math.min(dx, dy); },
};

function rebuild(prev, goal) {
  const path = [];
  for (let n = goal; n !== -1; n = prev[n]) path.push(n);
  return path.reverse();
}

// Every solver returns { path, visited (in order), cost }. path is [] when unreachable.
export function solve(grid, start, goal, { algorithm = 'astar', diagonal = false, heuristic = 'manhattan', weighted = true } = {}) {
  if (grid.walls[start] || grid.walls[goal]) return { path: [], visited: [], cost: Infinity };
  const n = grid.cols * grid.rows;
  const prev = new Int32Array(n).fill(-1);
  const dist = new Float64Array(n).fill(Infinity);
  const visited = [];
  const seen = new Uint8Array(n);
  const [gx, gy] = grid.xy(goal);
  const h = (id) => { const [x, y] = grid.xy(id); return heuristics[heuristic](x, y, gx, gy); };
  const step = (to, base) => (weighted ? base * grid.cost[to] : base);
  dist[start] = 0;

  if (algorithm === 'bfs' || algorithm === 'dfs') {
    const bag = [start]; seen[start] = 1;
    while (bag.length) {
      const cur = algorithm === 'bfs' ? bag.shift() : bag.pop();
      visited.push(cur);
      if (cur === goal) break;
      for (const [nb] of grid.neighbors(cur, diagonal)) {
        if (seen[nb]) continue;
        seen[nb] = 1; prev[nb] = cur; dist[nb] = dist[cur] + 1; bag.push(nb);
      }
    }
  } else {
    const heap = new MinHeap();
    heap.push(start, 0);
    const useH = algorithm === 'astar' || algorithm === 'greedy';
    while (heap.size) {
      const cur = heap.pop();
      if (seen[cur]) continue;
      seen[cur] = 1; visited.push(cur);
      if (cur === goal) break;
      for (const [nb, base] of grid.neighbors(cur, diagonal)) {
        if (seen[nb]) continue;
        const nd = algorithm === 'greedy' ? dist[cur] + step(nb, base) : dist[cur] + step(nb, base);
        if (algorithm === 'greedy') {
          if (prev[nb] === -1 && nb !== start) { prev[nb] = cur; dist[nb] = nd; heap.push(nb, h(nb)); }
        } else if (nd < dist[nb]) {
          dist[nb] = nd; prev[nb] = cur;
          heap.push(nb, nd + (useH ? h(nb) : 0));
        }
      }
    }
  }
  if (!seen[goal]) return { path: [], visited, cost: Infinity };
  const path = rebuild(prev, goal);
  let cost = 0;
  for (let i = 1; i < path.length; i++) {
    const [ax, ay] = grid.xy(path[i - 1]); const [bx, by] = grid.xy(path[i]);
    const base = ax !== bx && ay !== by ? Math.SQRT2 : 1;
    cost += algorithm === 'bfs' || algorithm === 'dfs' ? base : step(path[i], base);
  }
  return { path, visited, cost };
}

export const ALGORITHMS = [
  ['astar', 'A*'], ['dijkstra', 'Dijkstra'], ['greedy', 'Greedy best-first'], ['bfs', 'Breadth-first'], ['dfs', 'Depth-first'],
];
