import { Grid } from './src/grid.js';
import { solve, ALGORITHMS } from './src/algorithms.js';
import { maze, scatter } from './src/maze.js';

const COLS = 41, ROWS = 25, CELL = 28;
const cv = document.getElementById('board'), ctx = cv.getContext('2d');
cv.width = COLS * CELL; cv.height = ROWS * CELL;
let grid = new Grid(COLS, ROWS), start = grid.id(4, 12), goal = grid.id(36, 12);
let algo = 'astar', brush = 'wall', visited = [], path = [], shown = 0, anim = null, drag = null, seed = 3;
const $ = (id) => document.getElementById(id);
const css = (v) => getComputedStyle(document.documentElement).getPropertyValue(v).trim();

function draw() {
  ctx.fillStyle = css('--cell'); ctx.fillRect(0, 0, cv.width, cv.height);
  const vis = new Map(); for (let i = 0; i < shown; i++) vis.set(visited[i], i);
  for (let y = 0; y < ROWS; y++) for (let x = 0; x < COLS; x++) {
    const id = grid.id(x, y), px = x * CELL, py = y * CELL;
    if (grid.walls[id]) { ctx.fillStyle = css('--wall'); rr(px + 1, py + 1, CELL - 2, CELL - 2, 6); continue; }
    if (grid.cost[id] > 1) { ctx.fillStyle = css('--mud'); rr(px + 2, py + 2, CELL - 4, CELL - 4, 8); }
    if (vis.has(id)) {
      const t = vis.get(id) / Math.max(1, visited.length);
      ctx.globalAlpha = 0.55 + 0.45 * t; ctx.fillStyle = t > 0.5 ? css('--vis2') : css('--vis'); rr(px + 3, py + 3, CELL - 6, CELL - 6, 9); ctx.globalAlpha = 1;
    }
    ctx.strokeStyle = css('--grid'); ctx.strokeRect(px + .5, py + .5, CELL, CELL);
  }
  if (shown >= visited.length && path.length) {
    ctx.strokeStyle = css('--path'); ctx.lineWidth = 7; ctx.lineCap = ctx.lineJoin = 'round'; ctx.beginPath();
    path.forEach((id, i) => { const [x, y] = grid.xy(id); const f = i ? 'lineTo' : 'moveTo'; ctx[f](x * CELL + CELL / 2, y * CELL + CELL / 2); }); ctx.stroke(); ctx.lineWidth = 1;
  }
  marker(start, css('--s')); marker(goal, css('--g'));
}
function rr(x, y, w, h, r) { ctx.beginPath(); ctx.roundRect(x, y, w, h, r); ctx.fill(); }
function marker(id, color) { const [x, y] = grid.xy(id); ctx.fillStyle = color; ctx.beginPath(); ctx.arc(x * CELL + CELL / 2, y * CELL + CELL / 2, CELL * .36, 0, 7); ctx.fill(); ctx.strokeStyle = '#fff'; ctx.lineWidth = 3; ctx.stroke(); ctx.lineWidth = 1; }

function opts() { return { algorithm: algo, diagonal: $('diag').checked, heuristic: $('heur').value, weighted: $('wt').checked }; }
function run(animate = true) {
  cancelAnimationFrame(anim);
  const r = solve(grid, start, goal, opts()); visited = r.visited; path = r.path; shown = 0;
  $('sV').textContent = visited.length; $('sP').textContent = path.length; $('sC').textContent = isFinite(r.cost) ? +r.cost.toFixed(1) : '–';
  if (!animate) { shown = visited.length; draw(); return; }
  const tick = () => { shown = Math.min(visited.length, shown + Math.ceil(+$('speed').value / 6)); draw(); if (shown < visited.length) anim = requestAnimationFrame(tick); };
  tick();
}
function reset(g) { cancelAnimationFrame(anim); grid = g; grid.walls[start] = grid.walls[goal] = 0; visited = []; path = []; shown = 0; $('sV').textContent = $('sP').textContent = 0; $('sC').textContent = 0; draw(); }

function cellAt(e) { const r = cv.getBoundingClientRect(); return [Math.floor((e.clientX - r.left) / r.width * COLS), Math.floor((e.clientY - r.top) / r.height * ROWS)]; }
function paint(x, y) {
  if (!grid.inside(x, y)) return; const id = grid.id(x, y); if (id === start || id === goal) return;
  if (brush === 'wall') { grid.setWall(x, y); grid.setCost(x, y, 1); } else if (brush === 'mud') { grid.setWall(x, y, false); grid.setCost(x, y, 5); } else { grid.setWall(x, y, false); grid.setCost(x, y, 1); }
}
cv.addEventListener('pointerdown', (e) => { const [x, y] = cellAt(e), id = grid.id(x, y); cv.setPointerCapture(e.pointerId); drag = id === start ? 'start' : id === goal ? 'goal' : 'paint'; if (drag === 'paint') paint(x, y); draw(); });
cv.addEventListener('pointermove', (e) => { if (!drag) return; const [x, y] = cellAt(e); if (!grid.inside(x, y)) return; const id = grid.id(x, y);
  if (drag === 'paint') paint(x, y); else if (!grid.walls[id] && id !== (drag === 'start' ? goal : start)) { if (drag === 'start') start = id; else goal = id; if (path.length || visited.length) { run(false); return; } } draw(); });
cv.addEventListener('pointerup', () => { drag = null; });

$('algos').innerHTML = ALGORITHMS.map(([k, n]) => `<button data-a="${k}" class="${k === algo ? 'on' : ''}">${n}</button>`).join('');
$('algos').onclick = (e) => { const a = e.target.dataset.a; if (!a) return; algo = a; [...$('algos').children].forEach((b) => b.classList.toggle('on', b === e.target)); run(); };
$('brush').onclick = (e) => { const b = e.target.dataset.b; if (!b) return; brush = b; [...$('brush').children].forEach((x) => x.classList.toggle('on', x === e.target)); };
$('run').onclick = () => run(); $('clear').onclick = () => reset(new Grid(COLS, ROWS));
$('maze').onclick = () => { reset(maze(COLS, ROWS, seed++)); start = grid.id(1, 1); goal = grid.id(COLS - 2, ROWS - 2); draw(); };
$('rand').onclick = () => reset(scatter(COLS, ROWS, 0.26, seed++));
$('theme').onclick = () => { const d = document.documentElement; d.dataset.theme = d.dataset.theme === 'dark' ? 'light' : 'dark'; draw(); };
if (matchMedia('(prefers-color-scheme: dark)').matches) document.documentElement.dataset.theme = 'dark';
reset(scatter(COLS, ROWS, 0.24, 9)); run(false);
window.__ready = true;
