# Pathfinder

An interactive pathfinding explorer. Draw walls and mud on a grid, move the start and goal, and watch five algorithms search it.

![A*](docs/screenshots/astar.png)

## What it does
- A*, Dijkstra, greedy best-first, breadth-first and depth-first search
- Binary-heap priority queue, no dependencies
- Optional diagonal moves (no corner cutting through walls) and three heuristics: Manhattan, Euclidean, octile
- Terrain cost: mud costs 5 to cross, and Dijkstra and A* route around it
- Seeded maze generator (recursive backtracker) and random scatter boards
- Live stats: cells visited, path length and path cost
- Light and dark themes, touch support

## Run
Open it through any static server, for example:
```
npm start        # http://localhost:8500
```

## Tests
```
npm test
```
Covers the heap, shortest-path lengths on open grids, diagonal cost, corner cutting, unreachable goals, terrain weighting, A* versus Dijkstra (same cost, fewer visits), path validity and generator determinism.

## Layout
```
src/grid.js         grid model and neighbours
src/heap.js         binary min-heap
src/algorithms.js   the solvers
src/maze.js         seeded maze and scatter generators
app.js              canvas UI
```

![Maze](docs/screenshots/maze.png)
![Dark](docs/screenshots/dark.png)
