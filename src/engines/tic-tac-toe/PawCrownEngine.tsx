import React, { useEffect, useMemo, useRef, useState } from 'react';
import { ArrowLeft, RotateCcw, Sparkles, Star, Trophy } from 'lucide-react';
import { Locale } from '../../core/types';
import { sfx } from '../../shared/utils/audio';

type Mark = 'cats' | 'princesses' | null;
type Side = Exclude<Mark, null>;
type RoundResult = 'win' | 'loss' | 'draw';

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

function chooseComputerMove(board: Mark[], size: number, computer: Side, player: Side): number {
  const open = board.flatMap((mark, index) => mark === null ? [index] : []);
  const findWinningMove = (mark: Side) => open.find((index) => {
    const next = [...board];
    next[index] = mark;
    return getWinner(next, size) === mark;
  });
  const move = findWinningMove(computer) ?? findWinningMove(player);
  if (move !== undefined) return move;
  const center = Math.floor(size / 2) * size + Math.floor(size / 2);
  if (open.includes(center) && Math.random() < 0.65) return center;
  return open[Math.floor(Math.random() * open.length)];
}

interface Props {
  locale: Locale;
  onExit: () => void;
  onRoundComplete: (result: RoundResult) => void;
}

export const PawCrownEngine: React.FC<Props> = ({ locale, onExit, onRoundComplete }) => {
  const text = useMemo(() => locale === 'pl'
    ? {
        title: 'Łapka kontra Korona', subtitle: 'Ułóż trzy znaki w rzędzie!', choose: 'Kim chcesz zagrać?', cats: 'Kotki', princesses: 'Księżniczki',
        player: 'Twoja kolej', opponent: 'Ruch przeciwniczki', won: 'Wygrywasz! Brawo!', lost: 'Tym razem wygrała druga drużyna', draw: 'Remis! Świetna gra!',
        winDetail: 'Zdobywasz 10 gwiazdek i booster kotków!', otherDetail: 'Za udział zdobywasz 5 gwiazdek!', sizes: 'Wybierz planszę', restart: 'Nowa gra', replay: 'Zagraj jeszcze raz', back: 'Wróć do menu', size: 'Plansza',
      }
    : locale === 'nl'
    ? {
        title: 'Pootje tegen Kroon', subtitle: 'Zet drie tekens op een rij!', choose: 'Met wie wil je spelen?', cats: 'Katjes', princesses: 'Prinsessen',
        player: 'Jij bent aan de beurt', opponent: 'De tegenstander is aan de beurt', won: 'Jij wint! Goed gedaan!', lost: 'Deze keer wint de andere ploeg', draw: 'Gelijkspel! Goed gespeeld!',
        winDetail: 'Je krijgt 10 sterren en een kattenbooster!', otherDetail: 'Je krijgt 5 sterren voor het meespelen!', sizes: 'Kies een bord', restart: 'Nieuw spel', replay: 'Speel nog eens', back: 'Terug naar menu', size: 'Bord',
      }
    : {
        title: 'Paw vs Crown', subtitle: 'Get three in a row!', choose: 'Who do you want to play as?', cats: 'Kitties', princesses: 'Princesses',
        player: 'Your turn', opponent: 'Opponent’s turn', won: 'You win! Great job!', lost: 'The other team wins this time', draw: 'It’s a tie! Great game!',
        winDetail: 'You earn 10 stars and a kitty booster!', otherDetail: 'You earn 5 stars for playing!', sizes: 'Choose a board', restart: 'New game', replay: 'Play again', back: 'Back to menu', size: 'Board',
      }, [locale]);

  const [size, setSize] = useState(3);
  const [side, setSide] = useState<Side>('cats');
  const [board, setBoard] = useState<Mark[]>(() => Array(9).fill(null));
  const [playerTurn, setPlayerTurn] = useState(true);
  const [thinking, setThinking] = useState(false);
  const completedRef = useRef(false);
  const playerMark = side;
  const computerMark: Side = side === 'cats' ? 'princesses' : 'cats';
  const winner = getWinner(board, size);
  const isDraw = !winner && board.every(Boolean);
  const gameOver = Boolean(winner || isDraw);
  const result: RoundResult | null = winner ? (winner === playerMark ? 'win' : 'loss') : isDraw ? 'draw' : null;
  const markName = (mark: Mark) => mark === 'cats' ? text.cats : mark === 'princesses' ? text.princesses : '';
  const markIcon = (mark: Mark) => mark === 'cats' ? '🐱' : mark === 'princesses' ? '👸' : '';

  useEffect(() => {
    if (playerTurn || gameOver) return;
    setThinking(true);
    const timer = window.setTimeout(() => {
      setBoard((current) => {
        const move = chooseComputerMove(current, size, computerMark, playerMark);
        if (move === undefined) return current;
        const next = [...current];
        next[move] = computerMark;
        return next;
      });
      setPlayerTurn(true);
      setThinking(false);
      sfx.pop();
    }, 420);
    return () => window.clearTimeout(timer);
  }, [computerMark, gameOver, playerMark, playerTurn, size]);

  useEffect(() => {
    if (!result || completedRef.current) return;
    completedRef.current = true;
    if (result === 'win') sfx.fanfare();
    else sfx.success();
    onRoundComplete(result);
  }, [onRoundComplete, result]);

  const startNewGame = (nextSize = size, nextSide = side) => {
    setSize(nextSize);
    setSide(nextSide);
    setBoard(Array(nextSize * nextSize).fill(null));
    setPlayerTurn(true);
    setThinking(false);
    completedRef.current = false;
    sfx.pop();
  };

  const play = (index: number) => {
    if (!playerTurn || gameOver || board[index]) return;
    const next = [...board];
    next[index] = playerMark;
    setBoard(next);
    setPlayerTurn(false);
    sfx.pop();
  };

  const status = winner ? (winner === playerMark ? text.won : text.lost) : isDraw ? text.draw : thinking ? text.opponent : text.player;

  return (
    <main className="relative h-full w-full max-w-3xl mx-auto px-4 sm:px-6 pb-5 pt-1 flex flex-col overflow-y-auto">
      <header className="flex items-center justify-between gap-3 bg-plum-900/90 border border-white/15 rounded-2xl p-3 mb-4 shrink-0">
        <button type="button" onClick={onExit} aria-label={text.back} className="min-w-12 min-h-12 flex items-center justify-center rounded-xl bg-plum-800 text-white"><ArrowLeft className="w-6 h-6" /></button>
        <div className="text-center"><h1 className="text-lg sm:text-2xl font-extrabold text-white">🐾 {text.title}</h1><p className="text-xs sm:text-sm text-pink-200">{text.subtitle}</p></div>
        <button type="button" onClick={() => startNewGame()} aria-label={text.restart} className="min-w-12 min-h-12 flex items-center justify-center rounded-xl bg-plum-800 text-white"><RotateCcw className="w-5 h-5" /></button>
      </header>

      <p className="text-sm font-extrabold text-purple-100 text-center mb-2">{text.choose}</p>
      <div className="grid grid-cols-2 gap-2 max-w-md w-full mx-auto mb-4">
        {(['cats', 'princesses'] as Side[]).map((choice) => <button key={choice} type="button" onClick={() => startNewGame(size, choice)} aria-pressed={side === choice} className={`min-h-14 rounded-2xl border-2 font-extrabold text-base sm:text-lg transition-transform active:scale-95 ${side === choice ? 'bg-candy-pink border-white text-white shadow-lg' : 'bg-plum-900 border-white/15 text-purple-100'}`}><span className="text-2xl mr-2">{markIcon(choice)}</span>{choice === 'cats' ? text.cats : text.princesses}</button>)}
      </div>
      <div className="flex items-center justify-center gap-2 mb-4 text-xs sm:text-sm font-bold text-white">
        <span className="rounded-full bg-plum-900 px-3 py-1.5 border border-candy-pink/50">{markIcon(playerMark)} {markName(playerMark)}</span>
        <span className="text-purple-200">VS</span>
        <span className="rounded-full bg-plum-900 px-3 py-1.5 border border-candy-gold/50">{markIcon(computerMark)} {markName(computerMark)}</span>
      </div>

      <p className="text-sm font-bold text-purple-100 text-center mb-2">{text.sizes}</p>
      <div className="grid grid-cols-3 gap-2 max-w-md w-full mx-auto mb-4">
        {[3, 4, 5].map((boardSize) => <button key={boardSize} type="button" onClick={() => startNewGame(boardSize)} aria-pressed={size === boardSize} className={`min-h-12 rounded-xl border-2 font-extrabold ${size === boardSize ? 'bg-candy-pink border-white text-white' : 'bg-plum-900 border-white/15 text-purple-100'}`}>{text.size} {boardSize}×{boardSize}</button>)}
      </div>

      <div className="text-center text-lg sm:text-xl font-extrabold text-candy-gold mb-3" role="status">{status}</div>
      <div className="grid gap-2 sm:gap-3 w-full max-w-[min(82vw,560px)] mx-auto" style={{ gridTemplateColumns: `repeat(${size}, minmax(0, 1fr))` }}>
        {board.map((mark, index) => <button key={index} type="button" onClick={() => play(index)} disabled={Boolean(mark) || !playerTurn || gameOver} aria-label={`${index + 1}: ${markName(mark)}`} className={`aspect-square min-h-12 rounded-2xl sm:rounded-3xl border-2 flex items-center justify-center text-3xl sm:text-5xl md:text-6xl transition-colors ${mark === 'cats' ? 'bg-candy-pink/25 border-candy-pink' : mark === 'princesses' ? 'bg-candy-gold/20 border-candy-gold' : 'bg-plum-900 border-candy-purple/50 hover:border-candy-mint'}`}>
          {markIcon(mark)}
        </button>)}
      </div>

      {gameOver && result && (
        <div className="fixed inset-0 z-50 bg-plum-950/75 backdrop-blur-sm flex items-center justify-center p-4" role="dialog" aria-modal="true" aria-live="assertive">
          <div className={`w-full max-w-sm rounded-[2rem] border-4 p-6 text-center shadow-2xl ${result === 'win' ? 'bg-gradient-to-b from-purple-700 to-plum-950 border-candy-gold' : result === 'draw' ? 'bg-gradient-to-b from-candy-purple to-plum-950 border-candy-mint' : 'bg-gradient-to-b from-plum-800 to-plum-950 border-candy-pink'}`}>
            <div className="text-6xl mb-2" aria-hidden="true">{result === 'win' ? '🏆' : result === 'draw' ? '🤝' : '💖'}</div>
            <h2 className="text-2xl font-extrabold text-white">{result === 'win' ? text.won : result === 'draw' ? text.draw : text.lost}</h2>
            <p className="mt-3 text-base font-bold text-pink-100">{result === 'win' ? text.winDetail : text.otherDetail}</p>
            <div className="mt-4 flex justify-center gap-2">
              <span className="inline-flex items-center gap-1 rounded-full bg-candy-gold px-3 py-1.5 text-plum-950 font-extrabold"><Star className="w-4 h-4 fill-current" /> +{result === 'win' ? 10 : 5}</span>
              {result === 'win' && <span className="inline-flex items-center gap-1 rounded-full bg-candy-mint px-3 py-1.5 text-plum-950 font-extrabold"><Sparkles className="w-4 h-4" /> 🎁</span>}
            </div>
            <button type="button" onClick={() => startNewGame()} className="min-h-14 mt-6 w-full px-6 rounded-2xl bg-candy-mint text-plum-950 text-lg font-extrabold flex items-center justify-center gap-2"><Trophy className="w-5 h-5" />{text.replay}</button>
            <button type="button" onClick={onExit} className="min-h-12 mt-2 w-full rounded-2xl bg-plum-800 text-white font-bold">{text.back}</button>
          </div>
        </div>
      )}
    </main>
  );
};
