import React, { useEffect, useId, useMemo, useRef, useState } from 'react';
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

const PrincessPawCardBack: React.FC = () => {
  const uid = useId().replace(/:/g, '');
  const pinkId = `memoPink-${uid}`;
  const sheenId = `memoSheen-${uid}`;
  return (
  <svg viewBox="0 0 100 116" className="w-full h-full select-none" aria-hidden="true">
    <defs>
      <linearGradient id={pinkId} x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stopColor="#FF9AD5" />
        <stop offset="50%" stopColor="#FF5CA8" />
        <stop offset="100%" stopColor="#F43F8E" />
      </linearGradient>
      <linearGradient id={sheenId} x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.45" />
        <stop offset="45%" stopColor="#FDE047" stopOpacity="0.18" />
        <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0.35" />
      </linearGradient>
    </defs>
    <rect x="0" y="0" width="100" height="116" rx="14" fill={`url(#${pinkId})`} />
    <rect x="0" y="0" width="100" height="116" rx="14" fill={`url(#${sheenId})`} />
    <rect x="5" y="5" width="90" height="106" rx="10" fill="none" stroke="#FFE4F2" strokeWidth="2" strokeDasharray="4 3" opacity="0.85" />
    <g fill="#FFFFFF" opacity="0.9">
      <path d="M18 18 L20 23 L25 25 L20 27 L18 32 L16 27 L11 25 L16 23 Z" />
      <path d="M82 22 L83.5 26 L87.5 27.5 L83.5 29 L82 33 L80.5 29 L76.5 27.5 L80.5 26 Z" fill="#FEF08A" />
      <path d="M80 86 L82 91 L87 93 L82 95 L80 100 L78 95 L73 93 L78 91 Z" />
      <path d="M20 88 L21.5 92 L25.5 93.5 L21.5 95 L20 99 L18.5 95 L14.5 93.5 L18.5 92 Z" fill="#FEF08A" />
      <circle cx="50" cy="17" r="2" />
      <circle cx="34" cy="34" r="1.6" fill="#FEF08A" />
      <circle cx="68" cy="38" r="1.5" />
      <circle cx="30" cy="78" r="1.5" />
      <circle cx="68" cy="82" r="1.8" fill="#FEF08A" />
      <circle cx="50" cy="100" r="2" />
    </g>
    <g fill="#111827" opacity="0.28" transform="translate(22 44) rotate(-18) scale(0.32)">
      <ellipse cx="0" cy="8" rx="14" ry="11" />
      <circle cx="-13" cy="-8" r="6" />
      <circle cx="-4" cy="-14" r="6" />
      <circle cx="6" cy="-14" r="6" />
      <circle cx="14" cy="-7" r="6" />
    </g>
    <g fill="#111827" opacity="0.28" transform="translate(79 72) rotate(20) scale(0.32)">
      <ellipse cx="0" cy="8" rx="14" ry="11" />
      <circle cx="-13" cy="-8" r="6" />
      <circle cx="-4" cy="-14" r="6" />
      <circle cx="6" cy="-14" r="6" />
      <circle cx="14" cy="-7" r="6" />
    </g>
    <g transform="translate(50 61)" fill="#111827" stroke="#FFE4F2" strokeWidth="1.4">
      <path d="M-15 6 C-17 -3 -9 -10 0 -10 C9 -10 17 -3 15 6 C13 14 7 15 0 13 C-7 15 -13 14 -15 6 Z" />
      <ellipse cx="-16" cy="-10" rx="5.5" ry="7.2" transform="rotate(-22 -16 -10)" />
      <ellipse cx="-5.5" cy="-18" rx="5.5" ry="7.5" transform="rotate(-7 -5.5 -18)" />
      <ellipse cx="5.5" cy="-18" rx="5.5" ry="7.5" transform="rotate(7 5.5 -18)" />
      <ellipse cx="16" cy="-10" rx="5.5" ry="7.2" transform="rotate(22 16 -10)" />
    </g>
  </svg>
  );
};

export const MemoEngine: React.FC<Props> = ({ locale, onComplete, onExit }) => {
  const [gameKey, setGameKey] = useState(0);
  const cards = useMemo(() => {
    const selectedCats = shuffle(CAT_CARDS).slice(0, 16);
    const pairs = selectedCats.flatMap((cat) => [
      { id: `${cat.id}-a`, pairId: cat.id, visual: cat.visual },
      { id: `${cat.id}-b`, pairId: cat.id, visual: cat.visual },
    ]);
    return shuffle(pairs);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [gameKey]);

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
    setGameKey((k) => k + 1);
    sfx.pop();
  };

  const text = locale === 'pl'
    ? { title: 'Memo', subtitle: 'Znajdź wszystkie pary!', moves: 'Ruchy' }
    : locale === 'nl'
    ? { title: 'Memo', subtitle: 'Vind alle paren!', moves: 'Zetten' }
    : { title: 'Memo', subtitle: 'Find all the pairs!', moves: 'Moves' };

  return (
    <div className="h-full w-full max-w-7xl 2xl:max-w-[1480px] mx-auto px-3 sm:px-5 pb-4 pt-1 flex flex-col overflow-y-auto">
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
              aria-label={isVisible ? '🐱' : '🐾'}
              aria-pressed={isVisible}
              className={`aspect-[0.86] min-h-0 rounded-2xl border-2 flex items-center justify-center overflow-hidden transition-all ${
                isVisible
                  ? 'bg-plum-800 border-candy-mint/80 shadow-[0_0_14px_rgba(52,211,153,0.25)]'
                  : 'border-pink-200/80 hover:border-candy-gold shadow-[0_0_12px_rgba(255,92,168,0.35)]'
              }`}
            >
              {isVisible ? (
                <NeocatArt visual={card.visual} className="w-[88%] h-[88%]" />
              ) : (
                <PrincessPawCardBack />
              )}
            </motion.button>
          );
        })}
      </div>
    </div>
  );
};
