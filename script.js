// =============================================================
//  CITY GPS AI — script.js
//  Rational Agent Pathfinding Visualizer
//  Algorithms: BFS, DFS, UCS, A*, Greedy, DLS, IDS
// =============================================================

// -------------------------------------------------------------
//  STANDARD PROJECT CONSTANTS & THEME TOKENS
// -------------------------------------------------------------
const ROWS = 30;
const COLS = 30;
const ANIM_DELAY = 20; // ms per cell in animation

const CELL = {
  BUILDING: 0,
  ROAD: 1,
  GOAL: 2,
  START: 3,
  VISITED: 4,
  PATH: 5,
};

const COLOR = {
  BUILDING: "#1a2540",
  ROAD: "#2a3f6f",
  START: "#00e676",
  GOAL: "#e040fb",
  VISITED: "#0097a7",
  PATH: "#ffb300",
};

const ALGO_INFO = {
  bfs: {
    name: "BFS",
    struct: "Queue (FIFO)",
    opt: "Yes (by steps)",
    optClass: "optimal-yes",
    desc: "Explores level by level, expanding all nodes at distance d before d+1. Guarantees the shortest path by number of steps on unweighted graphs.",
  },
  dfs: {
    name: "DFS",
    struct: "Stack (LIFO)",
    opt: "No",
    optClass: "optimal-no",
    desc: "Plunges as deep as possible before backtracking. Very fast and memory-efficient, but does NOT guarantee the shortest path.",
  },
  ucs: {
    name: "UCS",
    struct: "Priority Queue (cost)",
    opt: "Yes",
    optClass: "optimal-yes",
    desc: "Expands the lowest cumulative cost node first. Optimal for weighted graphs. Equivalent to BFS here since all edges cost 1.",
  },
  astar: {
    name: "A*",
    struct: "Priority Queue (f=g+h)",
    opt: "Yes",
    optClass: "optimal-yes",
    desc: "Combines actual cost g(n) and Manhattan heuristic h(n). The fastest optimal search on this grid — guided directly toward the goal.",
  },
  greedy: {
    name: "Greedy",
    struct: "Priority Queue (h only)",
    opt: "No",
    optClass: "optimal-no",
    desc: "Always expands the node that looks closest to the goal. Extremely fast but ignores actual cost — NOT guaranteed to find the shortest path.",
  },
  dls: {
    name: "DLS",
    struct: "Stack (depth-limited)",
    opt: "No",
    optClass: "optimal-no",
    desc: "DFS with a hard depth cutoff. Avoids infinite loops but may miss the goal if the depth limit is too low. Limit = Manhattan × 2.5 + 10.",
  },
  ids: {
    name: "IDS",
    struct: "Iterative DLS",
    opt: "Yes (by steps)",
    optClass: "optimal-part",
    desc: "Repeats DLS with increasing depth limits starting from Manhattan distance. Achieves BFS-level optimality with DFS memory footprint.",
  },
};

// -------------------------------------------------------------
//  STANDARD PRE-DEFINED 30×30 CITY MAP
//  1 = Road (walkable), 0 = Building (impassable)
// -------------------------------------------------------------
const MAP_DATA = [
  // Row 0 — top boulevard
  [
    1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1,
    1, 1, 1, 1, 1,
  ],
  // Row 1
  [
    1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1,
    0, 0, 0, 0, 1,
  ],
  // Row 2
  [
    1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1,
    0, 0, 0, 0, 1,
  ],
  // Row 3 — mid connectors
  [
    1, 0, 0, 1, 0, 1, 0, 0, 0, 0, 1, 0, 0, 1, 0, 0, 0, 1, 0, 1, 0, 1, 0, 0, 1,
    0, 0, 0, 0, 1,
  ],
  // Row 4
  [
    1, 0, 0, 1, 0, 1, 0, 0, 0, 0, 1, 0, 0, 1, 0, 0, 0, 1, 0, 1, 0, 1, 0, 0, 1,
    0, 0, 0, 0, 1,
  ],
  // Row 5 — main boulevard
  [
    1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1,
    1, 1, 1, 1, 1,
  ],
  // Row 6
  [
    1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 1,
    0, 0, 0, 0, 1,
  ],
  // Row 7
  [
    1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 1,
    0, 0, 0, 0, 1,
  ],
  // Row 8 — secondary connectors
  [
    1, 0, 1, 0, 0, 1, 0, 0, 0, 0, 0, 0, 1, 0, 0, 1, 0, 0, 1, 0, 0, 0, 1, 0, 1,
    0, 1, 0, 0, 1,
  ],
  // Row 9
  [
    1, 0, 1, 0, 0, 1, 0, 0, 0, 0, 0, 0, 1, 0, 0, 1, 0, 0, 1, 0, 0, 0, 1, 0, 1,
    0, 1, 0, 0, 1,
  ],
  // Row 10 — main boulevard
  [
    1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1,
    1, 1, 1, 1, 1,
  ],
  // Row 11
  [
    1, 0, 0, 0, 0, 1, 0, 0, 1, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 1, 0,
    1, 0, 0, 0, 1,
  ],
  // Row 12
  [
    1, 0, 0, 0, 0, 1, 0, 0, 1, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 1, 0,
    1, 0, 0, 0, 1,
  ],
  // Row 13 — inner alley
  [
    1, 0, 0, 1, 0, 1, 0, 0, 1, 0, 0, 1, 0, 1, 0, 0, 1, 0, 0, 1, 1, 0, 0, 1, 0,
    1, 0, 0, 0, 1,
  ],
  // Row 14
  [
    1, 0, 0, 1, 0, 1, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 1, 0, 0, 0, 1, 0, 0, 0, 0,
    1, 0, 0, 0, 1,
  ],
  // Row 15 — main boulevard
  [
    1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1,
    1, 1, 1, 1, 1,
  ],
  // Row 16
  [
    1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 1,
    0, 0, 0, 0, 1,
  ],
  // Row 17
  [
    1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 1,
    0, 0, 0, 0, 1,
  ],
  // Row 18 — secondary connectors
  [
    1, 0, 0, 1, 0, 1, 0, 1, 0, 0, 1, 0, 0, 1, 0, 0, 1, 0, 0, 0, 1, 0, 0, 0, 1,
    0, 0, 1, 0, 1,
  ],
  // Row 19
  [
    1, 0, 0, 1, 0, 1, 0, 1, 0, 0, 1, 0, 0, 1, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0, 1,
    0, 0, 1, 0, 1,
  ],
  // Row 20 — main boulevard
  [
    1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1,
    1, 1, 1, 1, 1,
  ],
  // Row 21
  [
    1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 1, 0, 0,
    1, 0, 0, 0, 1,
  ],
  // Row 22
  [
    1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 1, 0, 0,
    1, 0, 0, 0, 1,
  ],
  // Row 23 — inner alley
  [
    1, 0, 1, 0, 0, 1, 0, 0, 1, 0, 0, 1, 0, 0, 1, 0, 1, 0, 0, 1, 0, 0, 1, 0, 0,
    1, 0, 1, 0, 1,
  ],
  // Row 24
  [
    1, 0, 1, 0, 0, 1, 0, 0, 1, 0, 0, 0, 0, 0, 1, 0, 1, 0, 0, 1, 0, 0, 0, 0, 0,
    1, 0, 1, 0, 1,
  ],
  // Row 25 — main boulevard
  [
    1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1,
    1, 1, 1, 1, 1,
  ],
  // Row 26
  [
    1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 1,
    0, 0, 0, 0, 1,
  ],
  // Row 27
  [
    1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 1,
    0, 0, 0, 0, 1,
  ],
  // Row 28
  [
    1, 0, 1, 0, 0, 1, 0, 0, 0, 0, 1, 0, 1, 0, 0, 0, 0, 1, 1, 0, 0, 1, 0, 0, 1,
    0, 0, 0, 1, 1,
  ],
  // Row 29 — bottom boulevard
  [
    1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1,
    1, 1, 1, 1, 1,
  ],
];

// -------------------------------------------------------------
//  STANDARD OOP CLASSES: Block, Road, Building
// -------------------------------------------------------------
class Block {
  constructor(row, col) {
    this.row = row;
    this.col = col;
    this.value = null; // dynamic state (CELL.*)
    this.color = null; // current display color
    this.type = null; // 'road' | 'building' — permanent
    this.element = null; // DOM <div> reference
  }

  setColor(color) {
    this.color = color;
    if (this.element) this.element.style.backgroundColor = color;
  }
}

class Road extends Block {
  constructor(row, col) {
    super(row, col);
    this.value = CELL.ROAD;
    this.color = COLOR.ROAD;
    this.type = "road";
  }
}

class Building extends Block {
  constructor(row, col) {
    super(row, col);
    this.value = CELL.BUILDING;
    this.color = COLOR.BUILDING;
    this.type = "building";
  }
}

// -------------------------------------------------------------
//  STANDARD GLOBAL STATE & GRID / UI HELPERS
// -------------------------------------------------------------
let grid = []; // 2D array [row][col] of Block objects
let startNode = null; // Block currently set as Start
let goalNode = null; // Block currently set as Goal
let isRunning = false; // locks all interactions during animation
let mode = "single"; // 'single' | 'compare'

function buildGrid() {
  const container = document.getElementById("grid-container");
  if (!container) return;
  container.innerHTML = "";
  grid = [];

  for (let r = 0; r < ROWS; r++) {
    grid[r] = [];
    for (let c = 0; c < COLS; c++) {
      const isRoad = MAP_DATA[r][c] === 1;
      const block = isRoad ? new Road(r, c) : new Building(r, c);

      const el = document.createElement("div");
      el.className = "cell" + (isRoad ? "" : " building-cell");
      el.dataset.row = r;
      el.dataset.col = c;
      el.style.backgroundColor = block.color;

      el.addEventListener("click", () => handleCellClick(block));

      block.element = el;
      grid[r][c] = block;
      container.appendChild(el);
    }
  }
  updateUI();
}

function handleCellClick(block) {
  if (isRunning) return;
  if (block.type === "building") return;

  // Clicking an already-selected node deselects it
  if (block === startNode) {
    block.value = CELL.ROAD;
    block.setColor(COLOR.ROAD);
    startNode = null;
    updateUI();
    return;
  }
  if (block === goalNode) {
    block.value = CELL.ROAD;
    block.setColor(COLOR.ROAD);
    goalNode = null;
    updateUI();
    return;
  }

  // Assign start first, then goal
  if (!startNode) {
    startNode = block;
    block.value = CELL.START;
    block.setColor(COLOR.START);
  } else if (!goalNode) {
    goalNode = block;
    block.value = CELL.GOAL;
    block.setColor(COLOR.GOAL);
  }

  updateUI();
}

function updateUI() {
  const startBtn = document.getElementById("btn-start");
  if (startBtn) {
    startBtn.disabled = !(startNode && goalNode);
  }
}

function resetGrid() {
  if (isRunning) return;
  startNode = null;
  goalNode = null;
  buildGrid();
  const panel = document.getElementById("output-panel");
  if (panel) {
    panel.innerHTML =
      '<p class="placeholder-text">▸ Select start & goal nodes, then run an algorithm</p>';
  }
  updateUI();
  setStatus("READY", "");
}

// Clears only visited/path colors without rebuilding (used before re-run)
function clearVisualization() {
  for (let r = 0; r < ROWS; r++) {
    for (let c = 0; c < COLS; c++) {
      const b = grid[r][c];
      if (b.type === "road" && b !== startNode && b !== goalNode) {
        b.value = CELL.ROAD;
        b.setColor(COLOR.ROAD);
      }
    }
  }
}

function setStatus(text, cls) {
  const dot = document.getElementById("status-dot");
  const span = document.getElementById("status-text");
  if (dot) dot.className = "status-dot " + cls;
  if (span) {
    span.className = "status-text " + cls;
    span.textContent = text;
  }
}

// -------------------------------------------------------------
//  STANDARD ALGORITHM HELPERS
// -------------------------------------------------------------

/**
 * Returns valid neighbors (Up/Down/Left/Right) for a block.
 * Checks value !== CELL.BUILDING so Start (3) and Goal (2) are traversable.
 */
function getNeighbors(block) {
  const dirs = [
    [-1, 0],
    [1, 0],
    [0, -1],
    [0, 1],
  ];
  const result = [];
  for (const [dr, dc] of dirs) {
    const r = block.row + dr;
    const c = block.col + dc;
    if (r >= 0 && r < ROWS && c >= 0 && c < COLS) {
      if (grid[r][c].value !== CELL.BUILDING) {
        result.push(grid[r][c]);
      }
    }
  }
  return result;
}

/**
 * Traces back through parent map to reconstruct path start→goal.
 * Returns [] if goal was never reached.
 */
function reconstructPath(parent, start, goal) {
  const path = [];
  let current = goal;
  while (current && current !== start) {
    path.unshift(current);
    current = parent.get(current);
  }
  if (!current) return []; // no path
  path.unshift(start);
  return path;
}

/** Manhattan distance heuristic (admissible for 4-directional grid) */
function heuristic(a, b) {
  return Math.abs(a.row - b.row) + Math.abs(a.col - b.col);
}

// =============================================================
//  ALGORITHM 1: BFS — Breadth-First Search
//  Structure: Queue (FIFO)
//  Optimal: YES (shortest path by steps)
// =============================================================
function bfs(start, goal) {
  const queue = [start];
  const visited = new Set([start]);
  const parent = new Map();
  const order = [];

  while (queue.length > 0) {
    const current = queue.shift(); // FIFO
    order.push(current);
    if (current === goal) break;

    for (const nb of getNeighbors(current)) {
      if (!visited.has(nb)) {
        visited.add(nb);
        parent.set(nb, current);
        queue.push(nb);
      }
    }
  }
  return { visited: order, path: reconstructPath(parent, start, goal) };
}

// =============================================================
//  ALGORITHM 2: DFS — Depth-First Search
//  Structure: Stack (LIFO)
//  Optimal: NO
// =============================================================
function dfs(start, goal) {
  const stack = [start];
  const visited = new Set();
  const parent = new Map();
  const order = [];

  while (stack.length > 0) {
    const current = stack.pop(); // LIFO
    if (visited.has(current)) continue;
    visited.add(current);
    order.push(current);
    if (current === goal) break;

    for (const nb of getNeighbors(current)) {
      if (!visited.has(nb)) {
        parent.set(nb, current);
        stack.push(nb);
      }
    }
  }
  return { visited: order, path: reconstructPath(parent, start, goal) };
}

// =============================================================
//  ALGORITHM 3: UCS — Uniform Cost Search
//  Structure: Priority Queue ordered by cumulative cost
//  Optimal: YES (equivalent to BFS here since all costs = 1)
// =============================================================
function ucs(start, goal) {
  const pq = [{ cost: 0, block: start }];
  const costMap = new Map([[start, 0]]);
  const parent = new Map();
  const order = [];

  while (pq.length > 0) {
    pq.sort((a, b) => a.cost - b.cost);
    const { cost, block: current } = pq.shift();
    order.push(current);
    if (current === goal) break;

    for (const nb of getNeighbors(current)) {
      const newCost = cost + 1; // uniform cost = 1 per step
      if (!costMap.has(nb) || newCost < costMap.get(nb)) {
        costMap.set(nb, newCost);
        parent.set(nb, current);
        pq.push({ cost: newCost, block: nb });
      }
    }
  }
  return { visited: order, path: reconstructPath(parent, start, goal) };
}

// =============================================================
//  ALGORITHM 4: A* — A-Star
//  Structure: Priority Queue by f(n) = g(n) + h(n)
//  g(n) = cost from start, h(n) = Manhattan distance to goal
//  Optimal: YES (admissible heuristic guarantees optimality)
// =============================================================
function aStar(start, goal) {
  const open = [{ f: 0, block: start }];
  const gScore = new Map([[start, 0]]);
  const parent = new Map();
  const closed = new Set();
  const order = [];

  while (open.length > 0) {
    open.sort((a, b) => a.f - b.f);
    const { block: current } = open.shift();

    if (closed.has(current)) continue;
    closed.add(current);
    order.push(current);
    if (current === goal) break;

    for (const nb of getNeighbors(current)) {
      if (closed.has(nb)) continue;
      const tentG = gScore.get(current) + 1;
      if (!gScore.has(nb) || tentG < gScore.get(nb)) {
        gScore.set(nb, tentG);
        parent.set(nb, current);
        open.push({ f: tentG + heuristic(nb, goal), block: nb });
      }
    }
  }
  return { visited: order, path: reconstructPath(parent, start, goal) };
}

// =============================================================
//  ALGORITHM 5: GREEDY Best-First Search
//  Structure: Priority Queue by h(n) only (ignores g)
//  Optimal: NO — chases the goal greedily, ignores actual cost
// =============================================================
function greedy(start, goal) {
  const open = [{ h: heuristic(start, goal), block: start }];
  const visited = new Set([start]);
  const parent = new Map();
  const order = [];

  while (open.length > 0) {
    open.sort((a, b) => a.h - b.h);
    const { block: current } = open.shift();
    order.push(current);
    if (current === goal) break;

    for (const nb of getNeighbors(current)) {
      if (!visited.has(nb)) {
        visited.add(nb);
        parent.set(nb, current);
        open.push({ h: heuristic(nb, goal), block: nb });
      }
    }
  }
  return { visited: order, path: reconstructPath(parent, start, goal) };
}

// =============================================================
//  ALGORITHM 6: DLS — Depth-Limited Search
//  Structure: Recursive DFS with hard depth cutoff
//  Optimal: NO — may miss goal if limit too low
//  Limit = Manhattan × 2.5 + 10 (generous but not trivial)
// =============================================================
function dls(start, goal) {
  const limit = Math.floor(heuristic(start, goal) * 2.5 + 10);
  const order = [];
  const parent = new Map();

  function dlsRecursive(node, depth, visited) {
    if (depth > limit) return false;
    visited.add(node);
    order.push(node);
    if (node === goal) return true;

    for (const nb of getNeighbors(node)) {
      if (!visited.has(nb)) {
        parent.set(nb, node);
        if (dlsRecursive(nb, depth + 1, visited)) return true;
      }
    }
    return false;
  }

  dlsRecursive(start, 0, new Set());
  return { visited: order, path: reconstructPath(parent, start, goal) };
}

// =============================================================
//  ALGORITHM 7: IDS — Iterative Deepening Search
//  Structure: Iterative DLS with increasing depth limit
//  Optimal: YES (by steps, like BFS)
//  Starts from Manhattan distance as lower bound for efficiency
// =============================================================
function ids(start, goal) {
  let allOrder = [];
  const parent = new Map();

  function idsRecursive(node, depth, limit, visited) {
    visited.add(node);
    allOrder.push(node);
    if (node === goal) return true;
    if (depth === limit) return false;

    for (const nb of getNeighbors(node)) {
      if (!visited.has(nb)) {
        parent.set(nb, node);
        if (idsRecursive(nb, depth + 1, limit, visited)) return true;
      }
    }
    return false;
  }

  // Start from Manhattan distance — skips trivially-small depths
  const startLimit = heuristic(start, goal);
  const maxDepth = ROWS * COLS; // absolute safety cap

  for (let limit = startLimit; limit <= maxDepth; limit++) {
    allOrder = [];
    parent.clear();
    if (idsRecursive(start, 0, limit, new Set())) {
      return { visited: allOrder, path: reconstructPath(parent, start, goal) };
    }
  }
  return { visited: allOrder, path: [] };
}

// -------------------------------------------------------------
//  STANDARD RUNNER, COMPARE ALL, ANIMATION & UI OUTPUT
// -------------------------------------------------------------
function runAlgorithm(name, start, goal) {
  const t0 = performance.now(); // time ONLY the algorithm
  let result;
  switch (name) {
    case "bfs":
      result = bfs(start, goal);
      break;
    case "dfs":
      result = dfs(start, goal);
      break;
    case "ucs":
      result = ucs(start, goal);
      break;
    case "astar":
      result = aStar(start, goal);
      break;
    case "greedy":
      result = greedy(start, goal);
      break;
    case "dls":
      result = dls(start, goal);
      break;
    case "ids":
      result = ids(start, goal);
      break;
    default:
      result = { visited: [], path: [] };
      break;
  }
  const timeTaken = (performance.now() - t0).toFixed(2);
  return { ...result, timeTaken, algorithm: name };
}

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function animateSingleRun(visitedOrder, path) {
  isRunning = true;
  setStatus("RUNNING", "running");

  // Phase 1: exploration wave (teal)
  for (const block of visitedOrder) {
    if (block !== startNode && block !== goalNode) {
      block.setColor(COLOR.VISITED);
    }
    await sleep(ANIM_DELAY);
  }

  // Phase 2: final path (amber/gold)
  for (const block of path) {
    if (block !== startNode && block !== goalNode) {
      block.setColor(COLOR.PATH);
    }
    await sleep(ANIM_DELAY * 2);
  }

  isRunning = false;
  setStatus("DONE", "done");
}

function runCompareAll() {
  if (!startNode || !goalNode) return;
  isRunning = true;
  setStatus("RUNNING", "running");

  const algos = ["bfs", "dfs", "ucs", "astar", "greedy", "dls", "ids"];
  const results = algos.map((name) => runAlgorithm(name, startNode, goalNode));
  displayComparisonTable(results);

  isRunning = false;
  setStatus("DONE", "done");
}

function displaySingleResult(result) {
  const panel = document.getElementById("output-panel");
  const info = ALGO_INFO[result.algorithm];
  if (!panel || !info) return;

  if (result.path.length === 0) {
    panel.innerHTML = `
      <div class="single-result">
        <div class="result-block">
          <div class="result-label">ALGORITHM</div>
          <div class="result-value">${info.name}</div>
        </div>
        <div class="result-block">
          <div class="result-label">STATUS</div>
          <div class="result-value no-path">NO PATH FOUND</div>
        </div>
        <div class="result-block">
          <div class="result-label">EXPLORED</div>
          <div class="result-value">${result.visited.length}</div>
        </div>
        <div class="result-block">
          <div class="result-label">TIME</div>
          <div class="result-value">${result.timeTaken}<span style="font-size:11px;color:var(--text-muted)">ms</span></div>
        </div>
      </div>`;
    return;
  }

  panel.innerHTML = `
    <div class="single-result">
      <div class="result-block">
        <div class="result-label">ALGORITHM</div>
        <div class="result-value">${info.name}</div>
      </div>
      <div class="result-block">
        <div class="result-label">TIME</div>
        <div class="result-value">${result.timeTaken}<span style="font-size:11px;color:var(--text-muted)">ms</span></div>
      </div>
      <div class="result-block">
        <div class="result-label">PATH LENGTH</div>
        <div class="result-value">${result.path.length}<span style="font-size:11px;color:var(--text-muted)"> steps</span></div>
      </div>
      <div class="result-block">
        <div class="result-label">NODES EXPLORED</div>
        <div class="result-value">${result.visited.length}</div>
      </div>
    </div>`;
}

function displayComparisonTable(results) {
  const panel = document.getElementById("output-panel");
  if (!panel || !results.length) return;

  const validLengths = results.map((r) => r.path.length).filter((l) => l > 0);
  const optimalLen = validLengths.length ? Math.min(...validLengths) : -1;
  const fewestNodes = Math.min(...results.map((r) => r.visited.length));

  const rows = results
    .map((r) => {
      const info = ALGO_INFO[r.algorithm];
      const isOptimal = r.path.length === optimalLen && r.path.length > 0;
      const isEffic = r.visited.length === fewestNodes;
      const pathTxt = r.path.length > 0 ? `${r.path.length} steps` : "—";
      const isOptAlgo = info.opt === "Yes" || info.opt === "Yes (by steps)";
      const optIcon = isOptAlgo ? "✅" : "❌";

      return `<tr class="${isOptimal ? "row-optimal" : ""}">
      <td>${info.name}</td>
      <td>${r.timeTaken}ms</td>
      <td class="${r.path.length === 0 ? "cell-nopath" : ""}">${pathTxt}</td>
      <td class="${isEffic ? "cell-efficient" : ""}">${r.visited.length}</td>
      <td>${optIcon}</td>
    </tr>`;
    })
    .join("");

  panel.innerHTML = `
    <div class="compare-wrapper">
      <table id="compare-table">
        <thead>
          <tr>
            <th>ALGORITHM</th>
            <th>TIME</th>
            <th>PATH LENGTH</th>
            <th>NODES EXPLORED</th>
            <th>OPTIMAL?</th>
          </tr>
        </thead>
        <tbody>${rows}</tbody>
      </table>
    </div>`;
}

function updateInfoCard() {
  const selectEl = document.getElementById("algo-select");
  if (!selectEl) return;
  const info = ALGO_INFO[selectEl.value];
  if (!info) return;

  const nameEl = document.querySelector(".info-card-name");
  const structEl = document.getElementById("ic-struct");
  const optEl = document.getElementById("ic-opt");
  const descEl = document.getElementById("ic-desc");

  if (nameEl) nameEl.textContent = info.name;
  if (structEl) structEl.textContent = info.struct;
  if (optEl) {
    optEl.textContent = info.opt;
    optEl.className = "info-value " + info.optClass;
  }
  if (descEl) descEl.textContent = info.desc;
}

// -------------------------------------------------------------
//  STANDARD EVENT LISTENERS & INITIALIZATION
// -------------------------------------------------------------
const btnReset = document.getElementById("btn-reset");
if (btnReset) btnReset.addEventListener("click", resetGrid);

const btnStart = document.getElementById("btn-start");
if (btnStart) {
  btnStart.addEventListener("click", async () => {
    if (isRunning || !startNode || !goalNode) return;

    clearVisualization();

    if (mode === "compare") {
      runCompareAll();
    } else {
      const algoSelect = document.getElementById("algo-select");
      const algo = algoSelect ? algoSelect.value : "bfs";
      const result = runAlgorithm(algo, startNode, goalNode);
      displaySingleResult(result);
      await animateSingleRun(result.visited, result.path);
    }
  });
}

const algoSelectEl = document.getElementById("algo-select");
if (algoSelectEl) algoSelectEl.addEventListener("change", updateInfoCard);

const btnSingleMode = document.getElementById("btn-single-mode");
const btnCompareMode = document.getElementById("btn-compare-mode");
const singleRunControls = document.getElementById("single-run-controls");

if (btnSingleMode) {
  btnSingleMode.addEventListener("click", () => {
    if (isRunning) return;
    mode = "single";
    btnSingleMode.classList.add("active");
    if (btnCompareMode) btnCompareMode.classList.remove("active");
    if (singleRunControls) singleRunControls.style.display = "block";
  });
}

if (btnCompareMode) {
  btnCompareMode.addEventListener("click", () => {
    if (isRunning) return;
    mode = "compare";
    btnCompareMode.classList.add("active");
    if (btnSingleMode) btnSingleMode.classList.remove("active");
    if (singleRunControls) singleRunControls.style.display = "none";
  });
}

buildGrid();
updateInfoCard();
