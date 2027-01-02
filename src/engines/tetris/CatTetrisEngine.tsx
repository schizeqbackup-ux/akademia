import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { ArrowDown, ArrowLeft, ArrowRight, Pause, Play, RotateCw, RotateCcw } from 'lucide-react';
import { Locale } from '../../core/types';
import { sfx } from '../../shared/utils/audio';

const WIDTH = 10;
const HEIGHT = 20;
const COLORS: Record<string, string> = {
  I: 'bg-cyan-300 border-cyan-100', O: 'bg-yellow-300 border-yellow-100', T: 'bg-purple-400 border-purple-100',
  S: 'bg-emerald-300 border-emerald-100', Z: 'bg-pink-400 border-pink-100', J: 'bg-blue-400 border-blue-100', L: 'bg-orange-300 border-orange-100',
};
const SHAPES: Record<string, number[][]> = {
  I: [[0, 1], [1, 1], [2, 1], [3, 1]], O: [[1, 0], [2, 0], [1, 1], [2, 1]],
  T: [[1, 0], [0, 1], [1, 1], [2, 1]], S: [[1, 0], [2, 0], [0, 1], [1, 1]],
  Z: [[0, 0], [1, 0], [1, 1], [2, 1]], J: [[0, 0], [0, 1], [1, 1], [2, 1]], L: [[2, 0], [0, 1], [1, 1], [2, 1]],
};
type Cell = string | null;
type Piece = { type: string; cells: number[][]; x: number; y: number };
const emptyBoard = (): Cell[][] => Array.from({ length: HEIGHT }, () => Array<Cell>(WIDTH).fill(null));

interface Props { locale: Locale; onExit: () => void }

export const CatTetrisEngine: React.FC<Props> = ({ locale, onExit }) => {
  const words = useMemo(() => locale === 'pl'
    ? { title: 'Koci Tetris', lines: 'Linie', score: 'Wynik', record: 'Rekord', recordLines: 'Rekord linii', next: 'Następny', pause: 'Pauza', resume: 'Wznów', restart: 'Nowa gra', back: 'Wróć', paused: 'Gra wstrzymana', autoPaused: 'Gra wstrzymana, bo ekran był nieaktywny', over: 'Koniec rundy', instructions: '← → ruch · ↓ szybciej · ↑ obrót · spacja zrzut', left: 'W lewo', right: 'W prawo', down: 'W dół', rotateLeft: 'Obróć w lewo', rotateRight: 'Obróć w prawo', drop: 'Zrzuć klocek' }
    : locale === 'nl'
    ? { title: 'Katten Tetris', lines: 'Rijen', score: 'Score', record: 'Record', recordLines: 'Rijenrecord', next: 'Volgende', pause: 'Pauze', resume: 'Verder', restart: 'Nieuw spel', back: 'Terug', paused: 'Spel gepauzeerd', autoPaused: 'Gepauzeerd omdat het scherm inactief was', over: 'Ronde voorbij', instructions: '← → bewegen · ↓ sneller · ↑ draaien · spatie laten vallen', left: 'Naar links', right: 'Naar rechts', down: 'Omlaag', rotateLeft: 'Draai linksom', rotateRight: 'Draai rechtsom', drop: 'Laat blok vallen' }
    : { title: 'Cat Tetris', lines: 'Lines', score: 'Score', record: 'Best', recordLines: 'Line record', next: 'Next', pause: 'Pause', resume: 'Resume', restart: 'New game', back: 'Back', paused: 'Game paused', autoPaused: 'Paused because the screen became inactive', over: 'Round over', instructions: '← → move · ↓ faster · ↑ rotate · space drop', left: 'Move left', right: 'Move right', down: 'Move down', rotateLeft: 'Rotate left', rotateRight: 'Rotate right', drop: 'Drop block' }, [locale]);

  const bagRef = useRef<string[]>([]);
  const drawType = useCallback(() => {
    if (bagRef.current.length === 0) {
      bagRef.current = Object.keys(SHAPES);
      for (let i = bagRef.current.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [bagRef.current[i], bagRef.current[j]] = [bagRef.current[j], bagRef.current[i]];
      }
    }
    return bagRef.current.pop()!;
  }, []);
  const makePiece = useCallback((type: string): Piece => ({ type, cells: SHAPES[type].map(([x, y]) => [x, y]), x: 3, y: 0 }), []);

  const [board, setBoard] = useState<Cell[][]>(emptyBoard);
  const [active, setActive] = useState<Piece>(() => makePiece(drawType()));
  const [nextType, setNextType] = useState(() => drawType());
  const [score, setScore] = useState(0);
  const [lines, setLines] = useState(0);
  const [record, setRecord] = useState(() => {
    try { return Number(window.localStorage.getItem('kocia_tetris_record') ?? 0) || 0; } catch { return 0; }
  });
  const [recordLines, setRecordLines] = useState(() => {
    try { return Number(window.localStorage.getItem('kocia_tetris_record_lines') ?? 0) || 0; } catch { return 0; }
  });
  const [paused, setPaused] = useState(false);
  const [autoPaused, setAutoPaused] = useState(false);
  const [gameOver, setGameOver] = useState(false);

  const fits = useCallback((piece: Piece, target: Cell[][]) => piece.cells.every(([dx, dy]) => {
    const x = piece.x + dx; const y = piece.y + dy;
    return x >= 0 && x < WIDTH && y < HEIGHT && (y < 0 || target[y][x] === null);
  }), []);

  const newGame = useCallback(() => {
    bagRef.current = [];
    const first = makePiece(drawType());
    setBoard(emptyBoard()); setActive(first); setNextType(drawType()); setScore(0); setLines(0);
    setPaused(false); setAutoPaused(false); setGameOver(false);
  }, [drawType, makePiece]);

  const move = useCallback((dx: number, dy: number) => {
    if (paused || gameOver) return;
    setActive((piece) => {
      const moved = { ...piece, x: piece.x + dx, y: piece.y + dy };
      return fits(moved, board) ? moved : piece;
    });
  }, [board, fits, gameOver, paused]);

  const rotate = useCallback((reverse = false) => {
    if (paused || gameOver) return;
    setActive((piece) => {
      if (piece.type === 'O') return piece;
      let cells = piece.cells.map(([x, y]) => reverse ? [y, 3 - x] : [3 - y, x]);
      const rotated = { ...piece, cells };
      for (const kick of [0, -1, 1, -2, 2]) {
        const candidate = { ...rotated, x: piece.x + kick };
        if (fits(candidate, board)) return candidate;
      }
      return piece;
    });
  }, [board, fits, gameOver, paused]);

  const lockPiece = useCallback((piece: Piece) => {
    const merged = board.map((row) => [...row]);
    for (const [dx, dy] of piece.cells) {
      const x = piece.x + dx; const y = piece.y + dy;
      if (y >= 0 && y < HEIGHT && x >= 0 && x < WIDTH) merged[y][x] = piece.type;
    }
    const remaining = merged.filter((row) => row.some((cell) => cell === null));
    const cleared = HEIGHT - remaining.length;
    const nextBoard = [...Array.from({ length: cleared }, () => Array<Cell>(WIDTH).fill(null)), ...remaining];
    setBoard(nextBoard);
    if (cleared > 0) {
      setLines((value) => value + cleared);
      setScore((value) => value + [0, 100, 300, 500, 800][cleared]);
      sfx.success();
    }
    const upcoming = makePiece(nextType);
    if (!fits(upcoming, nextBoard)) { setGameOver(true); sfx.error(); return; }
    setActive(upcoming);
    setNextType(drawType());
  }, [board, drawType, fits, makePiece, nextType]);

  const stepDown = useCallback(() => {
    if (paused || gameOver) return;
    const moved = { ...active, y: active.y + 1 };
    if (fits(moved, board)) setActive(moved);
    else lockPiece(active);
  }, [active, board, fits, gameOver, lockPiece, paused]);

  const hardDrop = useCallback(() => {
    if (paused || gameOver) return;
    let landing = active;
    while (fits({ ...landing, y: landing.y + 1 }, board)) landing = { ...landing, y: landing.y + 1 };
    lockPiece(landing);
  }, [active, board, fits, gameOver, lockPiece, paused]);

  useEffect(() => {
    if (paused || gameOver) return;
    const timer = window.setInterval(stepDown, Math.max(130, 760 - Math.floor(lines / 4) * 55));
    return () => window.clearInterval(timer);
  }, [gameOver, lines, paused, stepDown]);

  useEffect(() => {
    const onVisibility = () => {
      if (document.hidden && !gameOver) { setPaused(true); setAutoPaused(true); }
    };
    document.addEventListener('visibilitychange', onVisibility);
    return () => document.removeEventListener('visibilitychange', onVisibility);
  }, [gameOver]);

  useEffect(() => {
    if (score <= record) return;
    setRecord(score);
    try { window.localStorage.setItem('kocia_tetris_record', String(score)); } catch { /* game continues if storage is unavailable */ }
  }, [record, score]);

  useEffect(() => {
    if (lines <= recordLines) return;
    setRecordLines(lines);
    try { window.localStorage.setItem('kocia_tetris_record_lines', String(lines)); } catch { /* game continues if storage is unavailable */ }
  }, [lines, recordLines]);

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape' || event.key.toLowerCase() === 'p') { event.preventDefault(); setPaused((value) => !value); return; }
      if (event.key === 'ArrowLeft') { event.preventDefault(); move(-1, 0); }
      else if (event.key === 'ArrowRight') { event.preventDefault(); move(1, 0); }
      else if (event.key === 'ArrowDown') { event.preventDefault(); move(0, 1); }
      else if (event.key === 'ArrowUp') { event.preventDefault(); rotate(); }
      else if (event.code === 'Space') { event.preventDefault(); hardDrop(); }
      else if (event.key.toLowerCase() === 'z') rotate(true);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [hardDrop, move, rotate]);

  const ghostY = useMemo(() => {
    let y = active.y;
    while (fits({ ...active, y: y + 1 }, board)) y++;
    return y;
  }, [active, board, fits]);
  const display = board.map((row) => [...row]);
  if (!gameOver) for (const [dx, dy] of active.cells) {
    const y = ghostY + dy; const x = active.x + dx;
    if (y >= 0 && y < HEIGHT && x >= 0 && x < WIDTH && display[y][x] === null) display[y][x] = `ghost-${active.type}`;
  }
  if (!gameOver) for (const [dx, dy] of active.cells) {
    const y = active.y + dy; const x = active.x + dx;
    if (y >= 0 && y < HEIGHT && x >= 0 && x < WIDTH) display[y][x] = active.type;
  }

  return (
    <main className="h-full w-full max-w-5xl mx-auto px-3 sm:px-5 pb-4 pt-1 flex flex-col overflow-y-auto">
      <header className="flex items-center justify-between bg-plum-900/90 border border-white/15 rounded-2xl p-3 mb-3 shrink-0">
        <button type="button" onClick={onExit} aria-label={words.back} className="min-w-12 min-h-12 flex items-center justify-center rounded-xl bg-plum-800 text-white"><ArrowLeft /></button>
        <div className="text-center"><h1 className="text-xl sm:text-2xl font-extrabold text-white">🌈 {words.title}</h1><p className="text-xs text-purple-200 hidden sm:block">{words.instructions}</p></div>
        <button type="button" onClick={() => { setPaused((value) => !value); setAutoPaused(false); }} aria-label={paused ? words.resume : words.pause} className="min-w-12 min-h-12 flex items-center justify-center rounded-xl bg-plum-800 text-white">{paused ? <Play /> : <Pause />}</button>
      </header>
      <p className="sm:hidden text-[11px] text-purple-200 text-center mb-2">{words.instructions}</p>
      <div className="flex-1 flex flex-col md:flex-row justify-center items-center md:items-start gap-3 md:gap-6 min-h-0">
        <div className="relative w-[min(74vw,27vh,300px)] md:w-[min(42vh,340px)] shrink-0 rounded-xl border-4 border-candy-purple/70 bg-plum-950 p-1 shadow-2xl">
          <div className="grid grid-cols-10 gap-px">
            {display.flatMap((row, y) => row.map((cell, x) => <div key={`${y}-${x}`} className={`aspect-square rounded-[2px] border ${cell ? cell.startsWith('ghost-') ? `bg-white/10 border-dashed ${COLORS[cell.slice(6)]?.split(' ')[1]}` : `${COLORS[cell]?.split(' ')[0]} ${COLORS[cell]?.split(' ')[1]}` : 'bg-plum-900/80 border-white/5'}`} />))}
          </div>
          {(paused || gameOver) && <div className="absolute inset-1 rounded-lg bg-plum-950/85 flex flex-col items-center justify-center gap-3 text-center p-4"><div className="text-xl font-extrabold text-white">{gameOver ? words.over : autoPaused ? words.autoPaused : words.paused}</div>{gameOver && <button type="button" onClick={newGame} className="min-h-12 px-5 rounded-xl bg-candy-mint text-plum-950 font-extrabold">{words.restart}</button>}</div>}
        </div>

        <aside className="w-full max-w-[340px] md:w-52 grid grid-cols-3 md:grid-cols-1 gap-2">
          <div className="rounded-2xl p-2.5 bg-plum-900 border border-white/10 text-center"><div className="text-[10px] uppercase text-purple-200">{words.score}</div><div className="text-xl font-extrabold text-white">{score}</div></div>
          <div className="rounded-2xl p-2.5 bg-plum-900 border border-white/10 text-center"><div className="text-[10px] uppercase text-purple-200">{words.lines}</div><div className="text-xl font-extrabold text-candy-mint">{lines}</div></div>
          <div className="rounded-2xl p-2.5 bg-plum-900 border border-white/10 text-center"><div className="text-[10px] uppercase text-purple-200">{words.record}</div><div className="text-xl font-extrabold text-candy-gold">{record}</div></div>
          <div className="rounded-2xl p-2.5 bg-plum-900 border border-white/10 text-center"><div className="text-[10px] uppercase text-purple-200">{words.recordLines}</div><div className="text-xl font-extrabold text-candy-gold">{recordLines}</div></div>
          <div className="col-span-3 md:col-span-1 rounded-2xl p-2 md:p-3 bg-plum-900 border border-white/10 flex items-center justify-center gap-3 md:block md:text-center"><div className="text-xs font-bold text-purple-200 md:mb-2">{words.next}</div><div className="grid grid-cols-4 gap-1 w-16 md:w-20">{Array.from({ length: 16 }, (_, index) => { const x = index % 4; const y = Math.floor(index / 4); const filled = SHAPES[nextType].some(([sx, sy]) => sx === x && sy === y); return <span key={index} className={`aspect-square rounded-sm ${filled ? COLORS[nextType].split(' ')[0] : 'bg-white/5'}`} />; })}</div></div>
          <button type="button" onClick={newGame} className="min-h-12 rounded-xl bg-candy-purple text-white font-extrabold md:mt-1">{words.restart}</button>
        </aside>
      </div>
      <div className="grid grid-cols-5 gap-2 max-w-md w-full mx-auto mt-3 md:hidden">
        <button type="button" onClick={() => move(-1, 0)} aria-label={words.left} className="min-h-12 rounded-xl bg-plum-800 text-white flex items-center justify-center"><ArrowLeft /></button>
        <button type="button" onClick={() => rotate(true)} aria-label={words.rotateLeft} className="min-h-12 rounded-xl bg-plum-800 text-white flex items-center justify-center"><RotateCcw /></button>
        <button type="button" onClick={stepDown} aria-label={words.down} className="min-h-12 rounded-xl bg-plum-800 text-white flex items-center justify-center"><ArrowDown /></button>
        <button type="button" onClick={() => rotate()} aria-label={words.rotateRight} className="min-h-12 rounded-xl bg-plum-800 text-white flex items-center justify-center"><RotateCw /></button>
        <button type="button" onClick={() => move(1, 0)} aria-label={words.right} className="min-h-12 rounded-xl bg-plum-800 text-white flex items-center justify-center"><ArrowRight /></button>
        <button type="button" onClick={hardDrop} className="col-span-5 min-h-12 rounded-xl bg-candy-pink text-white font-extrabold">⬇️ {words.drop}</button>
      </div>
    </main>
  );
};
