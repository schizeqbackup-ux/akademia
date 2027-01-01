import { DictionaryWord, Locale } from '../../core/types';
import { normalizeForGame } from '../../shared/utils/text';

export type Direction = 'across' | 'down';

export interface PlacedWord {
  id: string;
  number: number;
  direction: Direction;
  row: number;
  col: number;
  answer: string; // Normalized A-Z (or with diacritics if enabled)
  rawWord: string; // Original localized word for speech synthesis
  wordEntry: DictionaryWord;
}

export interface CrosswordCell {
  row: number;
  col: number;
  char: string;
  clueNumber?: number;
  wordIds: string[];
}

export interface GeneratedCrossword {
  rows: number;
  cols: number;
  grid: (CrosswordCell | null)[][];
  words: PlacedWord[];
}

interface InternalPlacement {
  wordEntry: DictionaryWord;
  rawWord: string;
  answer: string;
  row: number;
  col: number;
  direction: Direction;
}

function keyOf(r: number, c: number): string {
  return `${r},${c}`;
}

function shuffle<T>(arr: T[]): T[] {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function canPlace(
  answer: string,
  row: number,
  col: number,
  direction: Direction,
  board: Map<string, string>,
  cellDirs: Map<string, Set<Direction>>
): { ok: boolean; intersections: number } {
  const dr = direction === 'down' ? 1 : 0;
  const dc = direction === 'across' ? 1 : 0;

  // Cell immediately before start and after end must be empty
  if (board.has(keyOf(row - dr, col - dc))) return { ok: false, intersections: 0 };
  if (board.has(keyOf(row + dr * answer.length, col + dc * answer.length))) {
    return { ok: false, intersections: 0 };
  }

  let intersections = 0;

  for (let i = 0; i < answer.length; i++) {
    const r = row + dr * i;
    const c = col + dc * i;
    const ch = answer[i];
    const k = keyOf(r, c);
    const existing = board.get(k);

    if (existing !== undefined) {
      if (existing !== ch) return { ok: false, intersections: 0 };
      const dirs = cellDirs.get(k);
      if (dirs && dirs.has(direction)) return { ok: false, intersections: 0 };
      intersections += 1;
    } else {
      // Non-intersection cell must not touch parallel letters on either perpendicular side
      if (direction === 'across') {
        if (board.has(keyOf(r - 1, c)) || board.has(keyOf(r + 1, c))) {
          return { ok: false, intersections: 0 };
        }
      } else {
        if (board.has(keyOf(r, c - 1)) || board.has(keyOf(r, c + 1))) {
          return { ok: false, intersections: 0 };
        }
      }
    }
  }

  return { ok: intersections > 0, intersections };
}

function markCellDir(cellDirs: Map<string, Set<Direction>>, key: string, dir: Direction) {
  let set = cellDirs.get(key);
  if (!set) {
    set = new Set();
    cellDirs.set(key, set);
  }
  set.add(dir);
}

function runSingleAttempt(
  candidates: { wordEntry: DictionaryWord; rawWord: string; answer: string }[],
  targetCount: number,
  maxDimension: number
): { placements: InternalPlacement[]; score: number } | null {
  if (candidates.length === 0) return null;

  const board = new Map<string, string>();
  const cellDirs = new Map<string, Set<Direction>>();
  const placements: InternalPlacement[] = [];

  // Place the first word horizontally at (0, 0)
  const first = candidates[0];
  for (let i = 0; i < first.answer.length; i++) {
    const fk = keyOf(0, i);
    board.set(fk, first.answer[i]);
    markCellDir(cellDirs, fk, 'across');
  }
  placements.push({
    ...first,
    row: 0,
    col: 0,
    direction: 'across',
  });

  const usedIds = new Set<string>([first.wordEntry.id]);
  let totalIntersections = 0;

  // Greedily try to intersect remaining candidates
  for (let pass = 0; pass < 2 && placements.length < targetCount; pass++) {
    for (const cand of candidates) {
      if (placements.length >= targetCount) break;
      if (usedIds.has(cand.wordEntry.id)) continue;

      let bestMove: {
        row: number;
        col: number;
        direction: Direction;
        intersections: number;
        area: number;
      } | null = null;

      // Compute current bounding box
      let minR = 0;
      let maxR = 0;
      let minC = 0;
      let maxC = 0;
      for (const k of board.keys()) {
        const [rStr, cStr] = k.split(',');
        const r = Number(rStr);
        const c = Number(cStr);
        if (r < minR) minR = r;
        if (r > maxR) maxR = r;
        if (c < minC) minC = c;
        if (c > maxC) maxC = c;
      }

      // Try every shared letter with existing board cells
      for (const [cellKey, boardChar] of board.entries()) {
        const [rStr, cStr] = cellKey.split(',');
        const br = Number(rStr);
        const bc = Number(cStr);

        for (let i = 0; i < cand.answer.length; i++) {
          if (cand.answer[i] !== boardChar) continue;

          for (const dir of ['across', 'down'] as Direction[]) {
            const startR = dir === 'down' ? br - i : br;
            const startC = dir === 'across' ? bc - i : bc;

            const check = canPlace(cand.answer, startR, startC, dir, board, cellDirs);
            if (!check.ok) continue;

            const endR = dir === 'down' ? startR + cand.answer.length - 1 : startR;
            const endC = dir === 'across' ? startC + cand.answer.length - 1 : startC;

            const nextHeight = Math.max(maxR, endR) - Math.min(minR, startR) + 1;
            const nextWidth = Math.max(maxC, endC) - Math.min(minC, startC) + 1;

            if (nextHeight > maxDimension || nextWidth > maxDimension) continue;

            const area = nextHeight * nextWidth;
            if (
              !bestMove ||
              check.intersections > bestMove.intersections ||
              (check.intersections === bestMove.intersections && area < bestMove.area)
            ) {
              bestMove = {
                row: startR,
                col: startC,
                direction: dir,
                intersections: check.intersections,
                area,
              };
            }
          }
        }
      }

      if (bestMove) {
        const dr = bestMove.direction === 'down' ? 1 : 0;
        const dc = bestMove.direction === 'across' ? 1 : 0;
        for (let i = 0; i < cand.answer.length; i++) {
          const mk = keyOf(bestMove.row + dr * i, bestMove.col + dc * i);
          board.set(mk, cand.answer[i]);
          markCellDir(cellDirs, mk, bestMove.direction);
        }
        placements.push({
          ...cand,
          row: bestMove.row,
          col: bestMove.col,
          direction: bestMove.direction,
        });
        usedIds.add(cand.wordEntry.id);
        totalIntersections += bestMove.intersections;
      }
    }
  }

  // Compute final bounding box for scoring
  let minR = Infinity;
  let maxR = -Infinity;
  let minC = Infinity;
  let maxC = -Infinity;
  for (const k of board.keys()) {
    const [rStr, cStr] = k.split(',');
    const r = Number(rStr);
    const c = Number(cStr);
    if (r < minR) minR = r;
    if (r > maxR) maxR = r;
    if (c < minC) minC = c;
    if (c > maxC) maxC = c;
  }

  const height = maxR - minR + 1;
  const width = maxC - minC + 1;
  const area = height * width;
  const aspectPenalty = Math.abs(height - width) * 6;

  // Higher score = more words, more crossings, tighter square-ish bounding box
  const score =
    placements.length * 100 +
    totalIntersections * 25 -
    area * 1.5 -
    aspectPenalty;

  return { placements, score };
}

export function generateCrossword(
  pool: DictionaryWord[],
  locale: Locale,
  ignoreDiacritics: boolean,
  options?: {
    targetCount?: number;
    maxDimension?: number;
    priorityWordIds?: string[];
  }
): GeneratedCrossword | null {
  const targetCount = options?.targetCount ?? 5;
  const maxDimension = options?.maxDimension ?? 9;
  const prioritySet = new Set(options?.priorityWordIds ?? []);

  // Filter usable words (length 2..maxDimension, unique normalized answer)
  const seenAnswers = new Set<string>();
  const prepared: { wordEntry: DictionaryWord; rawWord: string; answer: string }[] = [];

  for (const w of pool) {
    const rawWord = w.words[locale];
    const answer = normalizeForGame(rawWord, ignoreDiacritics);
    if (answer.length < 2 || answer.length > maxDimension) continue;
    if (seenAnswers.has(answer)) continue;
    seenAnswers.add(answer);
    prepared.push({ wordEntry: w, rawWord, answer });
  }

  if (prepared.length < 2) return null;

  let best: { placements: InternalPlacement[]; score: number } | null = null;

  // Multi-start: 35 fast randomized trials (< 5ms total) to pick the cleanest compact grid
  for (let attempt = 0; attempt < 35; attempt++) {
    const priorityItems = shuffle(prepared.filter((p) => prioritySet.has(p.wordEntry.id)));
    const normalItems = shuffle(prepared.filter((p) => !prioritySet.has(p.wordEntry.id)));
    // Gently put 1-2 tricky words near the front if available
    const ordered = [...priorityItems.slice(0, 2), ...normalItems, ...priorityItems.slice(2)];

    const result = runSingleAttempt(ordered, targetCount, maxDimension);
    if (result && (!best || result.score > best.score)) {
      best = result;
    }
  }

  if (!best || best.placements.length < 2) return null;

  // Normalize coordinates so top-left is (0, 0)
  let minR = Infinity;
  let maxR = -Infinity;
  let minC = Infinity;
  let maxC = -Infinity;

  for (const p of best.placements) {
    const endR = p.direction === 'down' ? p.row + p.answer.length - 1 : p.row;
    const endC = p.direction === 'across' ? p.col + p.answer.length - 1 : p.col;
    if (p.row < minR) minR = p.row;
    if (endR > maxR) maxR = endR;
    if (p.col < minC) minC = p.col;
    if (endC > maxC) maxC = endC;
  }

  const rows = maxR - minR + 1;
  const cols = maxC - minC + 1;

  // Sort placements by top-to-bottom, left-to-right for classic numbering
  const normalizedPlacements = best.placements
    .map((p) => ({
      ...p,
      row: p.row - minR,
      col: p.col - minC,
    }))
    .sort((a, b) => a.row - b.row || a.col - b.col || (a.direction === 'across' ? -1 : 1));

  // Assign sequential clue numbers (words starting on the same cell share a number)
  const startCellNumbers = new Map<string, number>();
  let nextNum = 1;
  const words: PlacedWord[] = normalizedPlacements.map((p) => {
    const startKey = keyOf(p.row, p.col);
    let num = startCellNumbers.get(startKey);
    if (num === undefined) {
      num = nextNum++;
      startCellNumbers.set(startKey, num);
    }
    return {
      id: `${p.direction}-${num}-${p.wordEntry.id}`,
      number: num,
      direction: p.direction,
      row: p.row,
      col: p.col,
      answer: p.answer,
      rawWord: p.rawWord,
      wordEntry: p.wordEntry,
    };
  });

  // Build 2D cell grid
  const grid: (CrosswordCell | null)[][] = Array.from({ length: rows }, () =>
    Array.from({ length: cols }, () => null)
  );

  for (const w of words) {
    const dr = w.direction === 'down' ? 1 : 0;
    const dc = w.direction === 'across' ? 1 : 0;
    for (let i = 0; i < w.answer.length; i++) {
      const r = w.row + dr * i;
      const c = w.col + dc * i;
      const existing = grid[r][c];
      if (!existing) {
        grid[r][c] = {
          row: r,
          col: c,
          char: w.answer[i],
          clueNumber: i === 0 ? w.number : undefined,
          wordIds: [w.id],
        };
      } else {
        existing.wordIds.push(w.id);
        if (i === 0 && existing.clueNumber === undefined) {
          existing.clueNumber = w.number;
        }
      }
    }
  }

  return { rows, cols, grid, words };
}
