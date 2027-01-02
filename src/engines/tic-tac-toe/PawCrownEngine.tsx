import React, { useEffect, useMemo, useState } from 'react';
import { ArrowLeft, RotateCcw } from 'lucide-react';
import { Locale } from '../../core/types';
import { sfx } from '../../shared/utils/audio';

type Mark = 'paw' | 'crown' | null;

function getWinner(board: Mark[], size: number): Mark {
  for (let row = 0; row < size; row++) {
    for (let col = 0; col < size; col++) {
      const mark = board[row * size + col];
      if (!mark) continue;
      for (const [dr, dc] of [[0, 1], [1, 0], [1, 1], [1, -1]]) {
        const endRow = row + dr * 2;
        const endCol = col + dc * 2;
        if (endRow < 0 || endRow >= size || endCol < 0 || endCol >= size) continue;
        if (board[(row + dr) * size + col + dc] === mark && board[endRow * size + endCol] === mark) return mark;
      }
    }
  }
  return null;
}

function chooseComputerMove(board: Mark[], size: number): number {
  const open = board.flatMap((mark, index) => mark === null ? [index] : []);
  const findWinningMove = (mark: Exclude<Mark, null>) => open.find((index) => {
    const next = [...board];
    next[index] = mark;
    return getWinner(next, size) === mark;
  });
  const move = findWinningMove('crown') ?? findWinningMove('paw');
  if (move !== undefined) return move;
  const center = Math.floor(size / 2) * size + Math.floor(size / 2);
  if (open.includes(center) && Math.random() < 0.65) return center;
  return open[Math.floor(Math.random() * open.length)];
}

interface Props {
  locale: Locale;
  onExit: () => void;
}

export const PawCrownEngine: React.FC<Props> = ({ locale, onExit }) => {
  const text = useMemo(() => locale === 'pl'
    ? { title: 'Łapka kontra Korona', subtitle: 'Ułóż trzy znaki w rzędzie!', paw: 'Twoja łapka', crown: 'Ruch korony', won: 'Wygrywa łapka! Brawo!', lost: 'Korona wygrała!', draw: 'Remis! Zagraj jeszcze raz.', yourTurn: 'Twoja kolej', sizes: 'Wybierz planszę', restart: 'Nowa gra', back: 'Wróć do menu', size: 'Plansza' }
    : locale === 'nl'
    ? { title: 'Pootje tegen Kroon', subtitle: 'Zet drie tekens op een rij!', paw: 'Jouw pootje', crown: 'Kroon is aan zet', won: 'Je pootje wint! Goed gedaan!', lost: 'De kroon wint!', draw: 'Gelijkspel! Speel nog eens.', yourTurn: 'Jij bent aan de beurt', sizes: 'Kies een bord', restart: 'Nieuw spel', back: 'Terug naar menu', size: 'Bord' }
    : { title: 'Paw vs Crown', subtitle: 'Get three in a row!', paw: 'Your paw', crown: 'Crown is thinking', won: 'Your paw wins! Great job!', lost: 'The crown wins!', draw: 'It is a tie! Play again.', yourTurn: 'Your turn', sizes: 'Choose a board', restart: 'New game', back: 'Back to menu', size: 'Board' }, [locale]);

  const [size, setSize] = useState(3);
  const [board, setBoard] = useState<Mark[]>(() => Array(9).fill(null));
  const [playerTurn, setPlayerTurn] = useState(true);
  const [thinking, setThinking] = useState(false);
  const winner = getWinner(board, size);
  const isDraw = !winner && board.every(Boolean);
  const gameOver = Boolean(winner || isDraw);

  useEffect(() => {
    if (playerTurn || gameOver) return;
    setThinking(true);
    const timer = window.setTimeout(() => {
      setBoard((current) => {
        const move = chooseComputerMove(current, size);
        if (move === undefined) return current;
        const next = [...current];
        next[move] = 'crown';
        return next;
      });
      setPlayerTurn(true);
      setThinking(false);
      sfx.pop();
    }, 420);
    return () => window.clearTimeout(timer);
  }, [gameOver, playerTurn, size]);

  const startNewGame = (nextSize = size) => {
    setSize(nextSize);
    setBoard(Array(nextSize * nextSize).fill(null));
    setPlayerTurn(true);
    setThinking(false);
    sfx.pop();
  };

  const play = (index: number) => {
    if (!playerTurn || gameOver || board[index]) return;
    const next = [...board];
    next[index] = 'paw';
    setBoard(next);
    setPlayerTurn(false);
    sfx.pop();
    if (getWinner(next, size) === 'paw') sfx.success();
  };

  const status = winner === 'paw' ? text.won : winner === 'crown' ? text.lost : isDraw ? text.draw : thinking ? text.crown : text.yourTurn;

  return (
    <main className="h-full w-full max-w-3xl mx-auto px-4 sm:px-6 pb-5 pt-1 flex flex-col overflow-y-auto">
      <header className="flex items-center justify-between gap-3 bg-plum-900/90 border border-white/15 rounded-2xl p-3 mb-4 shrink-0">
        <button type="button" onClick={onExit} aria-label={text.back} className="min-w-12 min-h-12 flex items-center justify-center rounded-xl bg-plum-800 text-white"><ArrowLeft className="w-6 h-6" /></button>
        <div className="text-center"><h1 className="text-lg sm:text-2xl font-extrabold text-white">🐾 {text.title}</h1><p className="text-xs sm:text-sm text-pink-200">{text.subtitle}</p></div>
        <button type="button" onClick={() => startNewGame()} aria-label={text.restart} className="min-w-12 min-h-12 flex items-center justify-center rounded-xl bg-plum-800 text-white"><RotateCcw className="w-5 h-5" /></button>
      </header>

      <p className="text-sm font-bold text-purple-100 text-center mb-2">{text.sizes}</p>
      <div className="grid grid-cols-3 gap-2 max-w-md w-full mx-auto mb-4">
        {[3, 4, 5].map((boardSize) => <button key={boardSize} type="button" onClick={() => startNewGame(boardSize)} aria-pressed={size === boardSize} className={`min-h-12 rounded-xl border-2 font-extrabold ${size === boardSize ? 'bg-candy-pink border-white text-white' : 'bg-plum-900 border-white/15 text-purple-100'}`}>{text.size} {boardSize}×{boardSize}</button>)}
      </div>

      <div className="text-center text-lg sm:text-xl font-extrabold text-candy-gold mb-3" role="status">{status}</div>
      <div className="grid gap-2 sm:gap-3 w-full max-w-[min(82vw,560px)] mx-auto" style={{ gridTemplateColumns: `repeat(${size}, minmax(0, 1fr))` }}>
        {board.map((mark, index) => <button key={index} type="button" onClick={() => play(index)} disabled={Boolean(mark) || !playerTurn || gameOver} aria-label={`${index + 1}: ${mark === 'paw' ? text.paw : mark === 'crown' ? text.crown : ''}`} className={`aspect-square min-h-12 rounded-2xl sm:rounded-3xl border-2 flex items-center justify-center text-3xl sm:text-5xl md:text-6xl transition-colors ${mark === 'paw' ? 'bg-candy-pink/25 border-candy-pink' : mark === 'crown' ? 'bg-candy-gold/20 border-candy-gold' : 'bg-plum-900 border-candy-purple/50 hover:border-candy-mint'}`}>
          {mark === 'paw' ? '🐾' : mark === 'crown' ? '👑' : ''}
        </button>)}
      </div>
      {gameOver && <button type="button" onClick={() => startNewGame()} className="min-h-14 mt-4 mx-auto px-8 rounded-2xl bg-candy-mint text-plum-950 text-lg font-extrabold">{text.restart}</button>}
    </main>
  );
};
