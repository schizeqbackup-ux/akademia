import React, { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { ArrowLeft, ArrowRight, Check, RotateCcw, Volume2 } from 'lucide-react';
import { EngineResult, Locale } from '../../core/types';
import { UI_TEXT } from '../../core/i18n';
import { normalizeForGame } from '../../shared/utils/text';
import { sfx, speakWord } from '../../shared/utils/audio';

interface Props {
  locale: Locale;
  onComplete: (result: EngineResult) => void;
  onExit: () => void;
}

const STORIES: Record<Locale, string[]>[] = [
  {
    pl: ['Mały kotek śpi na kocu.', 'Kicia wącha żółty kwiat.', 'Różowa piłka turla się po trawie.'],
    en: ['A little cat sleeps on a blanket.', 'Kitty smells a yellow flower.', 'A pink ball rolls across the grass.'],
    nl: ['Een klein katje slaapt op een deken.', 'Kitty ruikt aan een gele bloem.', 'Een roze bal rolt over het gras.'],
  },
  {
    pl: ['Na niebie świecą jasne gwiazdy.', 'Księżyc zagląda przez szybę.', 'Biały śnieg przykrył cały ogród.'],
    en: ['Bright stars shine in the sky.', 'The moon peeks through the window.', 'White snow covered the whole garden.'],
    nl: ['Heldere sterren stralen aan de hemel.', 'De maan kijkt door het raam naar binnen.', 'Witte sneeuw bedekte de hele tuin.'],
  },
  {
    pl: ['Mała miska stoi obok okna.', 'Babcia piecze pyszne ciasto.', 'Czytam bajkę o dzielnej kotce.'],
    en: ['A little bowl is next to the window.', 'Grandma is baking a tasty cake.', 'I am reading a story about a brave cat.'],
    nl: ['Een klein bakje staat naast het raam.', 'Oma bakt een lekkere taart.', 'Ik lees een verhaal over een dappere kat.'],
  },
  {
    pl: ['Tęcza ma wiele pięknych kolorów.', 'Kolorowy latawiec leci wysoko.', 'Złota korona leży na poduszce.'],
    en: ['The rainbow has many lovely colors.', 'A colorful kite flies up high.', 'A golden crown rests on the pillow.'],
    nl: ['De regenboog heeft veel mooie kleuren.', 'Een kleurrijke vlieger vliegt hoog.', 'Een gouden kroon ligt op het kussen.'],
  },
];

export const DictationEngine: React.FC<Props> = ({ locale, onComplete, onExit }) => {
  const t = UI_TEXT[locale];
  const sentences = useMemo(() => {
    const story = STORIES[Math.floor(Math.random() * STORIES.length)];
    return story.pl.map((_, sentenceIndex) => ({
      id: `story-sentence-${sentenceIndex}`,
      text: {
        pl: story.pl[sentenceIndex],
        en: story.en[sentenceIndex],
        nl: story.nl[sentenceIndex],
      },
    }));
  }, []);
  const [index, setIndex] = useState(0);
  const [answer, setAnswer] = useState('');
  const [status, setStatus] = useState<'idle' | 'correct' | 'retry'>('idle');
  const [solved, setSolved] = useState(0);
  const current = sentences[index];

  const handleCheck = () => {
    if (status === 'correct') return;
    const expected = normalizeForGame(current.text[locale], true);
    const entered = normalizeForGame(answer, true);
    if (!entered) return;
    if (entered === expected) {
      sfx.success();
      setStatus('correct');
      setSolved((count) => count + 1);
    } else {
      sfx.pop();
      setStatus('retry');
    }
  };

  const handleNext = () => {
    if (index + 1 < sentences.length) {
      setIndex((value) => value + 1);
      setAnswer('');
      setStatus('idle');
      return;
    }
    const total = solved;
    onComplete({
      completed: true,
      isPerfect: total === sentences.length,
      xpEarned: 20 + total * 5,
      starsEarned: Math.max(5, total * 5),
      hintsUsed: 0,
      wordEvents: [],
    });
  };

  const handleRestart = () => {
    sfx.pop();
    setIndex(0);
    setAnswer('');
    setStatus('idle');
    setSolved(0);
  };

  return (
    <div className="h-full w-full max-w-3xl mx-auto px-4 md:px-6 pb-5 pt-1 flex flex-col overflow-y-auto">
      <header className="flex items-center justify-between bg-plum-900/90 border border-white/15 rounded-2xl px-3 sm:px-4 py-2.5 mb-4 shrink-0">
        <button type="button" onClick={onExit} aria-label={locale === 'pl' ? 'Wróć do pisania' : locale === 'nl' ? 'Terug naar schrijven' : 'Back to writing'} className="p-2 rounded-xl bg-plum-800 text-purple-100">
          <ArrowLeft className="w-5 h-5" />
        </button>
        <div className="text-center">
          <h1 className="text-lg sm:text-xl font-extrabold text-white">📝 {t.dictation}</h1>
          <p className="text-xs text-pink-200">{t.dictationRound} {index + 1}/{sentences.length}</p>
        </div>
        <button type="button" onClick={handleRestart} aria-label="Restart" className="p-2 rounded-xl bg-plum-800 text-purple-100">
          <RotateCcw className="w-5 h-5" />
        </button>
      </header>

      <div className="flex flex-wrap gap-1.5 justify-center mb-3" aria-label={`${index + 1} / ${sentences.length}`}>
        {sentences.map((sentence, itemIndex) => (
          <span key={sentence.id} className={`h-2.5 rounded-full transition-all ${itemIndex === index ? 'w-8 bg-candy-pink' : itemIndex < index ? 'w-3 bg-candy-mint' : 'w-3 bg-white/20'}`} />
        ))}
      </div>

      <motion.section key={current.id} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="flex-1 flex flex-col justify-center gap-4">
        <div className="rounded-[2rem] border-2 border-candy-pink/60 bg-gradient-to-br from-plum-800 to-plum-950 p-5 sm:p-7 shadow-xl">
          <p className="text-center text-sm text-purple-100 mb-3">{t.dictationPrompt}</p>
          <p className="text-center text-2xl sm:text-3xl font-extrabold leading-snug text-white">{current.text[locale]}</p>
          <div className="flex justify-center mt-4">
            <button
              type="button"
              onClick={() => speakWord(current.text[locale], locale)}
              className="min-h-12 px-5 rounded-2xl border border-candy-mint/60 bg-plum-900 text-candy-mint font-bold flex items-center gap-2"
            >
              <Volume2 className="w-5 h-5" /> {t.dictationListen}
            </button>
          </div>
        </div>

        <form onSubmit={(event) => { event.preventDefault(); handleCheck(); }} className="space-y-3">
          <label htmlFor="dictation-answer" className="sr-only">{t.dictation}</label>
          <textarea
            id="dictation-answer"
            autoFocus
            value={answer}
            onChange={(event) => { setAnswer(event.target.value); setStatus('idle'); }}
            rows={3}
            spellCheck={false}
            autoCapitalize="sentences"
            placeholder={t.dictationSpaceHint}
            className="w-full resize-y min-h-28 rounded-3xl border-2 border-candy-purple/50 bg-plum-950/90 px-5 py-4 text-xl sm:text-2xl font-bold leading-relaxed text-white placeholder:text-purple-300/70 focus:outline-none focus:border-candy-pink"
          />
          {status === 'correct' && <p role="status" className="text-center text-candy-mint font-bold">✓ {t.dictationCorrect}</p>}
          {status === 'retry' && <p role="status" className="text-center text-candy-gold text-sm">{t.dictationTryAgain}</p>}
          <div className="grid grid-cols-2 gap-3">
            <button type="submit" disabled={!answer.trim() || status === 'correct'} className="min-h-14 rounded-2xl bg-candy-mint text-plum-950 text-lg font-extrabold disabled:opacity-45 flex items-center justify-center gap-2">
              <Check className="w-5 h-5" /> {t.dictationCheck}
            </button>
            <button type="button" onClick={handleNext} className="min-h-14 rounded-2xl bg-candy-pink text-white text-lg font-extrabold flex items-center justify-center gap-2">
              {t.dictationNext} <ArrowRight className="w-5 h-5" />
            </button>
          </div>
        </form>
      </motion.section>
    </div>
  );
};
