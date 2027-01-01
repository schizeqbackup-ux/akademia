import React, { useEffect, useMemo, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { ArrowLeft, RotateCcw, Sparkles } from 'lucide-react';
import { EngineResult, Locale } from '../../core/types';
import { CAT_CARDS } from '../../content/catAlbum';
import { NeocatArt } from '../../content/NeocatArt';
import { sfx } from '../../shared/utils/audio';

interface Props {
  locale: Locale;
  onComplete: (result: EngineResult) => void;
  onExit: () => void;
}

interface MemoCard {
  id: string;
  pairId: string;
  visual: (typeof CAT_CARDS)[number]['visual'];
}

function shuffle<T,>(items: T[]): T[] {
  const result = [...items];
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}

export const MemoEngine: React.FC<Props> = ({ locale, onComplete, onExit }) => {
  const cards = useMemo(() => {
    const pairs = CAT_CARDS.slice(0, 16).flatMap((cat) => [
      { id: `${cat.id}-a`, pairId: cat.id, visual: cat.visual },
      { id: `${cat.id}-b`, pairId: cat.id, visual: cat.visual },
    ]);
    return shuffle(pairs);
  }, []);
  const [faceUp, setFaceUp] = useState<string[]>([]);
  const [matched, setMatched] = useState<string[]>([]);
  const [moves, setMoves] = useState(0);
  const resolvingRef = useRef(false);
  const timerRef = useRef<number | null>(null);
  const pairsTotal = cards.length / 2;

  useEffect(() => () => {
    if (timerRef.current !== null) window.clearTimeout(timerRef.current);
  }, []);

  const finish = (finalMoves: number) => {
    const isPerfect = finalMoves === pairsTotal;
    onComplete({
      completed: true,
      isPerfect,
      xpEarned: 40 + Math.max(0, pairsTotal * 2 - finalMoves),
      starsEarned: isPerfect ? 30 : 15,
      hintsUsed: 0,
      wordEvents: [],
    });
  };

  const handleCardClick = (card: MemoCard) => {
    if (resolvingRef.current || faceUp.includes(card.id) || matched.includes(card.pairId)) return;
    sfx.pop();
    const nextFaceUp = [...faceUp, card.id];
    setFaceUp(nextFaceUp);
    if (nextFaceUp.length < 2) return;

    const nextMoves = moves + 1;
    setMoves(nextMoves);
    resolvingRef.current = true;
    const first = cards.find((item) => item.id === nextFaceUp[0]);
    const isMatch = first?.pairId === card.pairId;
    if (isMatch) sfx.success();

    timerRef.current = window.setTimeout(() => {
      timerRef.current = null;
      if (isMatch) {
        const nextMatched = [...matched, card.pairId];
        setMatched(nextMatched);
        setFaceUp([]);
        resolvingRef.current = false;
        if (nextMatched.length === pairsTotal) finish(nextMoves);
      } else {
        setFaceUp([]);
        resolvingRef.current = false;
      }
    }, isMatch ? 420 : 850);
  };

  const handleRestart = () => {
    if (timerRef.current !== null) window.clearTimeout(timerRef.current);
    timerRef.current = null;
    resolvingRef.current = false;
    setFaceUp([]);
    setMatched([]);
    setMoves(0);
    sfx.pop();
  };

  const text = locale === 'pl'
    ? { title: 'Memo kotków', subtitle: 'Znajdź wszystkie pary!', moves: 'Ruchy' }
    : locale === 'nl'
    ? { title: 'Kattenmemo', subtitle: 'Vind alle paren!', moves: 'Zetten' }
    : { title: 'Kitty Memo', subtitle: 'Find all the pairs!', moves: 'Moves' };

  return (
    <div className="h-full w-full max-w-6xl mx-auto px-3 sm:px-5 pb-4 pt-1 flex flex-col overflow-y-auto">
      <header className="flex items-center justify-between gap-3 mb-3 shrink-0">
        <button type="button" onClick={onExit} aria-label={locale === 'pl' ? 'Wróć' : locale === 'nl' ? 'Terug' : 'Back'} className="p-2 rounded-xl bg-plum-900 text-purple-100">
          <ArrowLeft className="w-5 h-5" />
        </button>
        <div className="text-center">
          <h1 className="text-lg sm:text-2xl font-extrabold text-white">🐱 {text.title}</h1>
          <p className="text-xs sm:text-sm text-pink-200 flex items-center justify-center gap-1"><Sparkles className="w-3 h-3" />{text.subtitle}</p>
        </div>
        <button type="button" onClick={handleRestart} aria-label="Restart" className="p-2 rounded-xl bg-plum-900 text-purple-100">
          <RotateCcw className="w-5 h-5" />
        </button>
      </header>

      <div className="flex items-center justify-center gap-2 text-sm font-bold text-candy-gold mb-3 shrink-0">
        ⭐ {matched.length}/{pairsTotal} · {text.moves}: {moves}
      </div>

      <div className="grid grid-cols-4 sm:grid-cols-6 lg:grid-cols-8 gap-2 sm:gap-3 content-start">
        {cards.map((card) => {
          const isVisible = faceUp.includes(card.id) || matched.includes(card.pairId);
          return (
            <motion.button
              key={card.id}
              type="button"
              whileTap={{ scale: 0.94 }}
              onClick={() => handleCardClick(card)}
              aria-label={isVisible ? '🐱' : '❔'}
              aria-pressed={isVisible}
              className={`aspect-[0.86] min-h-0 rounded-2xl border-2 flex items-center justify-center overflow-hidden transition-colors ${
                isVisible
                  ? 'bg-plum-800 border-candy-mint/80 shadow-[0_0_14px_rgba(52,211,153,0.2)]'
                  : 'bg-gradient-to-br from-candy-pink/90 to-purple-600 border-white/35 hover:border-candy-gold'
              }`}
            >
              {isVisible ? (
                <NeocatArt visual={card.visual} className="w-[88%] h-[88%]" />
              ) : (
                <span className="text-3xl sm:text-4xl drop-shadow">🐾</span>
              )}
            </motion.button>
          );
        })}
      </div>
    </div>
  );
};
