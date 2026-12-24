// Bitmask for tile openings: N=1, E=2, S=4, W=8
export const DIR_N = 1;
export const DIR_E = 2;
export const DIR_S = 4;
export const DIR_W = 8;

export type PipeKind = 'straight' | 'corner' | 'tee' | 'cross';

export interface CircuitTile {
  row: number;
  col: number;
  kind: PipeKind;
  rotation: number; // 0, 1, 2, 3 (90 deg clockwise steps)
  powered: boolean;
}

export interface CircuitPuzzleState {
  size: number;
  entryRow: number;
  exitRow: number;
  tiles: CircuitTile[][];
  solved: boolean;
}

const BASE_MASKS: Record<PipeKind, number> = {
  straight: DIR_W | DIR_E,
  corner: DIR_N | DIR_E,
  tee: DIR_N | DIR_E | DIR_W,
  cross: DIR_N | DIR_E | DIR_S | DIR_W,
};

export function rotateMask(mask: number, steps: number): number {
  let m = mask;
  const s = ((steps % 4) + 4) % 4;
  for (let i = 0; i < s; i++) {
    let next = 0;
    if (m & DIR_N) next |= DIR_E;
    if (m & DIR_E) next |= DIR_S;
    if (m & DIR_S) next |= DIR_W;
    if (m & DIR_W) next |= DIR_N;
    m = next;
  }
  return m;
}

export function getTileMask(tile: CircuitTile): number {
  return rotateMask(BASE_MASKS[tile.kind], tile.rotation);
}

function classifyMask(mask: number): { kind: PipeKind; rotation: number } {
  const kinds: PipeKind[] = ['straight', 'corner', 'tee', 'cross'];
  for (const kind of kinds) {
    for (let r = 0; r < 4; r++) {
      if (rotateMask(BASE_MASKS[kind], r) === mask) {
        return { kind, rotation: r };
      }
    }
  }
  return { kind: 'cross', rotation: 0 };
}

/**
 * Generates a guaranteed-solvable NxN circuit puzzle from (entryRow, 0) [West edge]
 * to (exitRow, size-1) [East edge], then scrambles rotations so the player must reroute power.
 */
export function generateCircuitPuzzle(size: number): CircuitPuzzleState {
  const entryRow = Math.floor(size / 2);
  const exitRow = Math.floor(Math.random() * size);

  // Build a simple non-overlapping path from (entryRow, 0) to (exitRow, size - 1)
  const path: Array<{ r: number; c: number }> = [];
  let r = entryRow;
  let c = 0;
  path.push({ r, c });

  const visited = new Set<string>([`${r},${c}`]);
  while (c < size - 1) {
    // Decide whether to move right or step vertically
    const canUp = r > 0 && !visited.has(`${r - 1},${c}`);
    const canDown = r < size - 1 && !visited.has(`${r + 1},${c}`);
    const roll = Math.random();
    if (roll < 0.45) {
      c += 1;
    } else if (roll < 0.72 && canUp) {
      r -= 1;
    } else if (canDown) {
      r += 1;
    } else if (canUp) {
      r -= 1;
    } else {
      c += 1;
    }
    visited.add(`${r},${c}`);
    path.push({ r, c });
  }
  // Finish vertical alignment to exitRow on the last column
  while (r !== exitRow) {
    r += exitRow > r ? 1 : -1;
    if (!visited.has(`${r},${c}`)) {
      visited.add(`${r},${c}`);
      path.push({ r, c });
    }
  }

  // Compute required masks along the path
  const masks: number[][] = Array.from({ length: size }, () => Array(size).fill(0));
  masks[entryRow][0] |= DIR_W;
  masks[exitRow][size - 1] |= DIR_E;

  for (let i = 0; i < path.length - 1; i++) {
    const a = path[i];
    const b = path[i + 1];
    if (b.r === a.r - 1) {
      masks[a.r][a.c] |= DIR_N;
      masks[b.r][b.c] |= DIR_S;
    } else if (b.r === a.r + 1) {
      masks[a.r][a.c] |= DIR_S;
      masks[b.r][b.c] |= DIR_N;
    } else if (b.c === a.c + 1) {
      masks[a.r][a.c] |= DIR_E;
      masks[b.r][b.c] |= DIR_W;
    } else if (b.c === a.c - 1) {
      masks[a.r][a.c] |= DIR_W;
      masks[b.r][b.c] |= DIR_E;
    }
  }

  const tiles: CircuitTile[][] = [];
  const decoyKinds: PipeKind[] = ['straight', 'corner', 'tee'];

  for (let row = 0; row < size; row++) {
    const rowArr: CircuitTile[] = [];
    for (let col = 0; col < size; col++) {
      if (masks[row][col] !== 0) {
        // Occasionally upgrade a 2-way tile on the path to a tee for visual variety
        const classified = classifyMask(masks[row][col]);
        // Scramble rotation by 1..3 so the puzzle isn't already solved
        const offset = 1 + Math.floor(Math.random() * 3);
        rowArr.push({
          row,
          col,
          kind: classified.kind,
          rotation: (classified.rotation + offset) % 4,
          powered: false,
        });
      } else {
        const kind = decoyKinds[Math.floor(Math.random() * decoyKinds.length)];
        rowArr.push({
          row,
          col,
          kind,
          rotation: Math.floor(Math.random() * 4),
          powered: false,
        });
      }
    }
    tiles.push(rowArr);
  }

  const state: CircuitPuzzleState = {
    size,
    entryRow,
    exitRow,
    tiles,
    solved: false,
  };

  evaluateCircuit(state);
  // Guarantee not trivially solved on spawn
  if (state.solved) {
    state.tiles[entryRow][0].rotation = (state.tiles[entryRow][0].rotation + 1) % 4;
    evaluateCircuit(state);
  }
  return state;
}

export function rotateCircuitTile(state: CircuitPuzzleState, row: number, col: number): boolean {
  const tile = state.tiles[row]?.[col];
  if (!tile || state.solved) return false;
  tile.rotation = (tile.rotation + 1) % 4;
  return evaluateCircuit(state);
}

export function evaluateCircuit(state: CircuitPuzzleState): boolean {
  const { size, entryRow, exitRow, tiles } = state;
  for (let r = 0; r < size; r++) {
    for (let c = 0; c < size; c++) {
      tiles[r][c].powered = false;
    }
  }

  const queue: Array<{ r: number; c: number }> = [];
  const startTile = tiles[entryRow][0];
  if (getTileMask(startTile) & DIR_W) {
    startTile.powered = true;
    queue.push({ r: entryRow, c: 0 });
  }

  const dirs = [
    { dr: -1, dc: 0, outBit: DIR_N, inBit: DIR_S },
    { dr: 0, dc: 1, outBit: DIR_E, inBit: DIR_W },
    { dr: 1, dc: 0, outBit: DIR_S, inBit: DIR_N },
    { dr: 0, dc: -1, outBit: DIR_W, inBit: DIR_E },
  ];

  while (queue.length > 0) {
    const cur = queue.shift()!;
    const curMask = getTileMask(tiles[cur.r][cur.c]);
    for (const d of dirs) {
      if (!(curMask & d.outBit)) continue;
      const nr = cur.r + d.dr;
      const nc = cur.c + d.dc;
      if (nr < 0 || nr >= size || nc < 0 || nc >= size) continue;
      const neighbor = tiles[nr][nc];
      if (neighbor.powered) continue;
      if (getTileMask(neighbor) & d.inBit) {
        neighbor.powered = true;
        queue.push({ r: nr, c: nc });
      }
    }
  }

  const exitTile = tiles[exitRow][size - 1];
  state.solved = exitTile.powered && Boolean(getTileMask(exitTile) & DIR_E);
  return state.solved;
}
