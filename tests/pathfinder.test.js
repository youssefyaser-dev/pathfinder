import test from 'node:test';
import assert from 'node:assert/strict';
import { Grid } from '../src/grid.js';
import { MinHeap } from '../src/heap.js';
import { solve } from '../src/algorithms.js';
import { maze, scatter, rng } from '../src/maze.js';

const open = (c = 10, r = 10) => new Grid(c, r);

test('heap pops in key order', () => {
  const h = new MinHeap();
  [5, 1, 9, 3, 7, 2].forEach((k) => h.push(k, k));
  const out = []; while (h.size) out.push(h.pop());
  assert.deepEqual(out, [1, 2, 3, 5, 7, 9]);
  assert.equal(h.pop(), undefined);
});

test('open grid shortest path length', () => {
  const g = open();
  for (const a of ['astar', 'dijkstra', 'bfs']) {
    const r = solve(g, g.id(0, 0), g.id(9, 9), { algorithm: a });
    assert.equal(r.path.length, 19, a);
    assert.equal(r.cost, 18, a);
  }
});

test('diagonal moves shorten the route', () => {
  const g = open();
  const r = solve(g, g.id(0, 0), g.id(9, 9), { algorithm: 'astar', diagonal: true, heuristic: 'octile' });
  assert.equal(r.path.length, 10);
  assert.ok(Math.abs(r.cost - 9 * Math.SQRT2) < 1e-9);
});

test('no corner cutting between two walls', () => {
  const g = open(3, 3); g.setWall(1, 0); g.setWall(0, 1);
  assert.equal(solve(g, g.id(0, 0), g.id(1, 1), { algorithm: 'bfs', diagonal: true }).path.length, 0);
});

test('unreachable goal returns empty path', () => {
  const g = open(5, 5); for (let y = 0; y < 5; y++) g.setWall(2, y);
  const r = solve(g, g.id(0, 0), g.id(4, 4), { algorithm: 'dijkstra' });
  assert.deepEqual(r.path, []); assert.equal(r.cost, Infinity);
});

test('walls on start or goal are rejected', () => {
  const g = open(4, 4); g.setWall(3, 3);
  assert.equal(solve(g, 0, g.id(3, 3)).path.length, 0);
});

test('dijkstra avoids rough terrain, bfs does not care', () => {
  const g = open(5, 3);
  for (let x = 1; x < 4; x++) g.setCost(x, 1, 9);
  const d = solve(g, g.id(0, 1), g.id(4, 1), { algorithm: 'dijkstra' });
  assert.ok(d.cost < 9 * 3);
  assert.ok(d.path.some((id) => g.xy(id)[1] !== 1));
});

test('a* visits no more cells than dijkstra and finds the same cost', () => {
  const g = scatter(40, 30, 0.22, 3); g.walls[0] = 0; g.walls[g.id(39, 29)] = 0;
  const a = solve(g, 0, g.id(39, 29), { algorithm: 'astar' });
  const d = solve(g, 0, g.id(39, 29), { algorithm: 'dijkstra' });
  assert.equal(a.path.length > 0, d.path.length > 0);
  if (d.path.length) { assert.ok(Math.abs(a.cost - d.cost) < 1e-9); assert.ok(a.visited.length <= d.visited.length); }
});

test('greedy and dfs return a valid walkable path', () => {
  const g = maze(21, 21, 4);
  for (const a of ['greedy', 'dfs']) {
    const r = solve(g, g.id(1, 1), g.id(19, 19), { algorithm: a });
    assert.ok(r.path.length > 0, a);
    for (let i = 1; i < r.path.length; i++) {
      const [ax, ay] = g.xy(r.path[i - 1]); const [bx, by] = g.xy(r.path[i]);
      assert.equal(Math.abs(ax - bx) + Math.abs(ay - by), 1);
      assert.equal(g.walls[r.path[i]], 0);
    }
  }
});

test('maze is a perfect maze: one route between any two cells', () => {
  const g = maze(21, 21, 11);
  const a = solve(g, g.id(1, 1), g.id(19, 19), { algorithm: 'bfs' });
  const b = solve(g, g.id(1, 1), g.id(19, 19), { algorithm: 'dfs' });
  assert.equal(a.path.length, b.path.length);
});

test('seeded generators are deterministic', () => {
  assert.equal(rng(5)(), rng(5)());
  assert.deepEqual([...maze(15, 15, 2).walls], [...maze(15, 15, 2).walls]);
});
