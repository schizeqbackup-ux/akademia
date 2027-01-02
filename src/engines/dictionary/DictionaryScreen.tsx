import React, { useEffect, useMemo, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { ArrowLeft, BookOpen, Volume2 } from 'lucide-react';
import { Locale, WordCategoryId } from '../../core/types';
import { DICTIONARY_WORDS, WORD_CATEGORIES } from '../../content/dictionary';
import { Illustration } from '../../content/illustrations';
import { UI_TEXT } from '../../core/i18n';
import { GameButton } from '../../shared/components/GameButton';
import { sfx, speakWord } from '../../shared/utils/audio';

interface Props {
  locale: Locale;
  onBack: () => void;
}

export const DictionaryScreen: React.FC<Props> = ({ locale, onBack }) => {
  const t = UI_TEXT[locale];
  const [activeCategory, setActiveCategory] = useState<WordCategoryId | 'all'>('all');
  const [speakingId, setSpeakingId] = useState<string | null>(null);
  const speakTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (speakTimerRef.current !== null) window.clearTimeout(speakTimerRef.current);
    };
  }, []);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onBack();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [onBack]);

  const words = useMemo(() => {
    const list =
      activeCategory === 'all'
        ? DICTIONARY_WORDS
        : DICTIONARY_WORDS.filter((w) => w.category === activeCategory);
    return [...list].sort((a, b) => a.levels[locale] - b.levels[locale]);
  }, [activeCategory, locale]);

  const handleTapWord = (id: string, text: string) => {
    sfx.pop();
    speakWord(text, locale);
    setSpeakingId(id);
    if (speakTimerRef.current !== null) window.clearTimeout(speakTimerRef.current);
    speakTimerRef.current = window.setTimeout(() => {
      setSpeakingId((curr) => (curr === id ? null : curr));
      speakTimerRef.current = null;
    }, 550);
  };

  return (
    <div className="flex flex-col h-full w-full max-w-md md:max-w-7xl 2xl:max-w-[1480px] mx-auto px-4 md:px-6 pb-3 pt-1 overflow-hidden">
      {/* Header */}
      <div className="flex items-center justify-between mb-2.5 shrink-0">
        <GameButton variant="dark" onClick={onBack} className="px-3 py-2">
          <ArrowLeft className="w-5 h-5" />
        </GameButton>
        <div className="text-center bg-plum-900/90 border border-white/20 rounded-2xl px-4 py-1.5 shadow-md">
          <h1 className="text-lg md:text-xl font-bold text-white flex items-center justify-center gap-1.5 leading-tight">
            <BookOpen className="w-5 h-5 text-candy-pink" />
            {t.tileDictionary}
          </h1>
          <p className="text-xs text-pink-200 font-bold">{words.length}</p>
        </div>
        <div className="w-11" />
      </div>

      {/* Category Filter Strip (12 categories + All) */}
      <div className="flex gap-1.5 overflow-x-auto md:flex-wrap md:overflow-visible md:justify-center no-scrollbar pb-2 mb-2 shrink-0">
        <button
          type="button"
          onClick={() => {
            sfx.pop();
            setActiveCategory('all');
          }}
          className={`px-3 py-1.5 rounded-2xl text-xs font-bold whitespace-nowrap border-2 transition-all shrink-0 ${
            activeCategory === 'all'
              ? 'bg-candy-gold text-plum-950 border-white shadow'
              : 'bg-plum-900/90 text-purple-200 border-white/10'
          }`}
        >
          ✨ {t.browserAll}
        </button>

        {WORD_CATEGORIES.map((cat) => {
          const active = activeCategory === cat.id;
          return (
            <button
              key={cat.id}
              type="button"
              onClick={() => {
                sfx.pop();
                setActiveCategory(cat.id);
              }}
              className={`px-3 py-1.5 rounded-2xl text-xs font-bold whitespace-nowrap border-2 flex items-center gap-1.5 transition-all shrink-0 ${
                active
                  ? 'bg-candy-pink text-white border-pink-200 shadow'
                  : 'bg-plum-900/90 text-purple-200 border-white/10'
              }`}
            >
              <Illustration id={cat.iconId} className="w-4 h-4" />
              <span>{cat.title[locale]}</span>
            </button>
          );
        })}
      </div>

      {/* Clean Learning List: 1 column mobile, 2-3 columns PC */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5 overflow-y-auto no-scrollbar pb-4 flex-1 content-start">
        {words.map((w) => {
          const wordText = w.words[locale];
          const isSpeaking = speakingId === w.id;
          return (
            <motion.button
              key={w.id}
              type="button"
              whileTap={{ scale: 0.96 }}
              animate={isSpeaking ? { scale: [1, 1.03, 1] } : { scale: 1 }}
              onClick={() => handleTapWord(w.id, wordText)}
              className={`w-full rounded-3xl px-3.5 py-2.5 flex items-center gap-3.5 text-left border-2 transition-colors shadow-lg ${
                isSpeaking
                  ? 'bg-plum-800 border-candy-gold'
                  : 'bg-plum-900/90 hover:bg-plum-800/90 border-white/10 hover:border-candy-pink/40'
              }`}
            >
              <div className="w-16 h-16 rounded-2xl bg-plum-950/75 border border-white/10 p-1.5 flex items-center justify-center shrink-0">
                <Illustration id={w.illustrationId} className="w-14 h-14" />
              </div>

              <div className="flex-1 min-w-0">
                <div className="text-xl md:text-2xl font-extrabold text-white tracking-wide truncate">
                  {wordText}
                </div>
              </div>

              <div
                className={`w-10 h-10 rounded-2xl flex items-center justify-center shrink-0 transition-colors ${
                  isSpeaking
                    ? 'bg-candy-gold text-plum-950'
                    : 'bg-plum-800 text-candy-pink'
                }`}
              >
                <Volume2 className="w-5 h-5" />
              </div>
            </motion.button>
          );
        })}
      </div>
    </div>
  );
};
