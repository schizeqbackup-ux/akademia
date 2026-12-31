import React, { useMemo, useState } from 'react';
import {
  BookOpen,
  Calculator,
  Crown,
  RefreshCw,
  Search,
  Trophy,
  Volume2,
} from 'lucide-react';
import {
  Locale,
  PlayerProfile,
  PrincessSeriesId,
  WordCategoryId,
  WordDifficulty,
} from '../../core/types';
import { UI_TEXT } from '../../core/i18n';
import { DICTIONARY_WORDS, WORD_CATEGORIES } from '../../content/dictionary';
import { CAT_BADGES, getCatBadgeProgress } from '../../content/catBadges';
import {
  getSeriesCards,
  PRINCESS_CARDS,
  PRINCESS_SERIES,
} from '../../content/princessCatalog';
import { Illustration } from '../../content/illustrations';
import { NeocatArt } from '../../content/NeocatArt';
import { PrincessArt } from '../../content/PrincessArt';
import { FlagIcon } from '../../shared/components/FlagIcon';
import { sfx, speakWord } from '../../shared/utils/audio';

interface Props {
  profile: PlayerProfile;
}

type SubTab = 'words' | 'math' | 'collections';

function randInt(min: number, max: number): number {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function makeSampleEquations(level: 1 | 2): { text: string; speakPl: string; speakEn: string; speakNl: string }[] {
  const out: { text: string; speakPl: string; speakEn: string; speakNl: string }[] = [];
  for (let i = 0; i < 4; i++) {
    const a = level === 1 ? randInt(1, 8) : randInt(2, 9);
    const b = level === 1 ? randInt(1, Math.min(8, 10 - a)) : randInt(2, 9);
    out.push({
      text: `${a} + ${b} = ${a + b}`,
      speakPl: `${a} dodać ${b}`,
      speakEn: `${a} plus ${b}`,
      speakNl: `${a} plus ${b}`,
    });
  }
  for (let i = 0; i < 4; i++) {
    const a = level === 1 ? randInt(2, 9) : randInt(4, 12);
    const b = level === 1 ? randInt(1, a) : randInt(1, Math.min(9, a));
    out.push({
      text: `${a} − ${b} = ${a - b}`,
      speakPl: `${a} odjąć ${b}`,
      speakEn: `${a} minus ${b}`,
      speakNl: `${a} min ${b}`,
    });
  }
  return out;
}

export const ContentBrowser: React.FC<Props> = ({ profile }) => {
  const locale = profile.locale;
  const t = UI_TEXT[locale];

  const [subTab, setSubTab] = useState<SubTab>('words');
  const [search, setSearch] = useState('');
  const [catFilter, setCatFilter] = useState<WordCategoryId | 'all'>('all');
  const [levelFilter, setLevelFilter] = useState<'all' | WordDifficulty>('all');
  const [mathSeed, setMathSeed] = useState(0);
  const [colSub, setColSub] = useState<'badges' | PrincessSeriesId>('badges');

  const masteredSet = useMemo(
    () => new Set(profile.masteredWords?.[locale] ?? []),
    [profile.masteredWords, locale]
  );

  const filteredWords = useMemo(() => {
    const q = search.trim().toLowerCase();
    return DICTIONARY_WORDS.filter((w) => {
      if (catFilter !== 'all' && w.category !== catFilter) return false;
      if (levelFilter !== 'all' && w.levels[locale] !== levelFilter) return false;
      if (q) {
        const hay = `${w.id} ${w.words.pl} ${w.words.en} ${w.words.nl}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [search, catFilter, levelFilter, locale]);

  const mathLvl1 = useMemo(() => makeSampleEquations(1), [mathSeed]);
  const mathLvl2 = useMemo(() => makeSampleEquations(2), [mathSeed]);

  return (
    <div className="space-y-3">
      {/* Sub-navigation pills */}
      <div className="grid grid-cols-3 gap-1.5">
        {(
          [
            { id: 'words', label: `${t.browserWords} (${DICTIONARY_WORDS.length})`, icon: BookOpen },
            { id: 'math', label: t.browserMath, icon: Calculator },
            { id: 'collections', label: t.browserCollections, icon: Crown },
          ] as const
        ).map((item) => {
          const Icon = item.icon;
          const active = subTab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => {
                sfx.pop();
                setSubTab(item.id);
              }}
              className={`py-2 px-2 rounded-xl text-xs font-bold border flex items-center justify-center gap-1.5 transition-all ${
                active
                  ? 'bg-candy-pink text-white border-pink-200 shadow'
                  : 'bg-plum-900/90 text-purple-200 border-white/10 hover:text-white'
              }`}
            >
              <Icon className="w-3.5 h-3.5 shrink-0" />
              <span className="truncate">{item.label}</span>
            </button>
          );
        })}
      </div>

      {/* 1. WORDS DICTIONARY */}
      {subTab === 'words' && (
        <div className="space-y-2.5">
          <div className="flex flex-col sm:flex-row gap-2">
            <div className="relative flex-1">
              <Search className="w-4 h-4 text-purple-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder={t.browserSearchPlaceholder}
                className="w-full pl-9 pr-3 py-2 rounded-xl bg-plum-950 border border-white/15 text-xs font-semibold text-white outline-none focus:border-candy-pink"
              />
            </div>

            <div className="flex gap-1 shrink-0">
              {(['all', 1, 2, 3] as const).map((lvl) => (
                <button
                  key={String(lvl)}
                  type="button"
                  onClick={() => {
                    sfx.pop();
                    setLevelFilter(lvl);
                  }}
                  className={`px-2.5 py-1.5 rounded-xl text-xs font-bold border transition-all ${
                    levelFilter === lvl
                      ? 'bg-candy-purple text-white border-purple-300'
                      : 'bg-plum-950 text-purple-300 border-white/10'
                  }`}
                >
                  {lvl === 'all' ? t.browserAll : `P${lvl}`}
                </button>
              ))}
            </div>
          </div>

          <div className="flex gap-1.5 overflow-x-auto no-scrollbar pb-1">
            <button
              type="button"
              onClick={() => {
                sfx.pop();
                setCatFilter('all');
              }}
              className={`px-2.5 py-1 rounded-full text-[11px] font-bold whitespace-nowrap border ${
                catFilter === 'all'
                  ? 'bg-candy-gold text-plum-950 border-white'
                  : 'bg-plum-950 text-purple-300 border-white/10'
              }`}
            >
              {t.browserAll} ({DICTIONARY_WORDS.length})
            </button>
            {WORD_CATEGORIES.map((cat) => (
              <button
                key={cat.id}
                type="button"
                onClick={() => {
                  sfx.pop();
                  setCatFilter(cat.id);
                }}
                className={`px-2.5 py-1 rounded-full text-[11px] font-bold whitespace-nowrap border ${
                  catFilter === cat.id
                    ? 'bg-candy-pink text-white border-pink-200'
                    : 'bg-plum-950 text-purple-300 border-white/10'
                }`}
              >
                {cat.title[locale]}
              </button>
            ))}
          </div>

          <div className="text-[11px] text-purple-300 font-semibold px-1">
            {t.browserShowing}: {filteredWords.length} / {DICTIONARY_WORDS.length}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
            {filteredWords.map((w) => {
              const mastered = masteredSet.has(w.id);
              return (
                <div
                  key={w.id}
                  className={`bg-plum-900/90 border rounded-2xl p-2.5 flex items-center gap-3 ${
                    mastered ? 'border-candy-mint/45' : 'border-white/10'
                  }`}
                >
                  <div className="w-12 h-12 rounded-xl bg-plum-950/80 border border-white/10 p-1.5 flex items-center justify-center shrink-0">
                    <Illustration id={w.illustrationId} className="w-9 h-9" />
                  </div>

                  <div className="flex-1 min-w-0 space-y-1">
                    {(['pl', 'en', 'nl'] as Locale[]).map((loc) => (
                      <div key={loc} className="flex items-center justify-between gap-2 text-xs">
                        <div className="flex items-center gap-1.5 min-w-0">
                          <FlagIcon locale={loc} className="w-4 h-3" />
                          <span className="font-bold text-white truncate">{w.words[loc]}</span>
                          <span
                            className={`text-[9px] font-bold px-1.5 py-0.5 rounded-md ${
                              w.levels[loc] === 1
                                ? 'bg-candy-mint/20 text-candy-mint'
                                : w.levels[loc] === 2
                                ? 'bg-candy-gold/20 text-candy-gold'
                                : 'bg-candy-purple/30 text-purple-200'
                            }`}
                          >
                            P{w.levels[loc]}
                          </span>
                        </div>

                        <button
                          type="button"
                          onClick={() => {
                            sfx.pop();
                            speakWord(w.words[loc], loc);
                          }}
                          aria-label={`Listen ${w.words[loc]}`}
                          className="w-6 h-6 rounded-lg bg-plum-800 hover:bg-candy-pink/30 text-pink-200 flex items-center justify-center shrink-0 active:scale-90"
                        >
                          <Volume2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* 2. MATH PREVIEW */}
      {subTab === 'math' && (
        <div className="space-y-3">
          <div className="flex items-center justify-between bg-plum-900/90 border border-white/10 rounded-2xl p-3">
            <div className="text-xs text-purple-200 font-semibold">
              {t.browserMathInfo}
            </div>
            <button
              type="button"
              onClick={() => {
                sfx.pop();
                setMathSeed((s) => s + 1);
              }}
              className="inline-flex items-center gap-1.5 bg-candy-purple text-white text-xs font-bold px-3 py-1.5 rounded-xl active:scale-95 shrink-0"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              {t.browserRefreshSamples}
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            <div className="bg-plum-900/90 border border-candy-pink/35 rounded-2xl p-3.5">
              <h4 className="text-xs font-bold uppercase tracking-wider text-candy-pink mb-2">
                {t.mathLevel1}
              </h4>
              <div className="grid grid-cols-2 gap-1.5">
                {mathLvl1.map((eq, i) => (
                  <button
                    key={i}
                    type="button"
                    onClick={() => {
                      sfx.pop();
                      const phrase = locale === 'pl' ? eq.speakPl : locale === 'nl' ? eq.speakNl : eq.speakEn;
                      speakWord(phrase, locale);
                    }}
                    className="bg-plum-950/80 hover:bg-plum-800 border border-white/10 rounded-xl px-2.5 py-2 text-sm font-bold text-white flex items-center justify-between active:scale-95"
                  >
                    <span>{eq.text}</span>
                    <Volume2 className="w-3.5 h-3.5 text-candy-pink" />
                  </button>
                ))}
              </div>
            </div>

            <div className="bg-plum-900/90 border border-candy-purple/35 rounded-2xl p-3.5">
              <h4 className="text-xs font-bold uppercase tracking-wider text-purple-300 mb-2">
                {t.mathLevel2}
              </h4>
              <div className="grid grid-cols-2 gap-1.5">
                {mathLvl2.map((eq, i) => (
                  <button
                    key={i}
                    type="button"
                    onClick={() => {
                      sfx.pop();
                      const phrase = locale === 'pl' ? eq.speakPl : locale === 'nl' ? eq.speakNl : eq.speakEn;
                      speakWord(phrase, locale);
                    }}
                    className="bg-plum-950/80 hover:bg-plum-800 border border-white/10 rounded-xl px-2.5 py-2 text-sm font-bold text-white flex items-center justify-between active:scale-95"
                  >
                    <span>{eq.text}</span>
                    <Volume2 className="w-3.5 h-3.5 text-purple-300" />
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* 3. COLLECTIONS PREVIEW */}
      {subTab === 'collections' && (
        <div className="space-y-2.5">
          <div className="flex gap-1.5 overflow-x-auto no-scrollbar pb-1">
            <button
              type="button"
              onClick={() => {
                sfx.pop();
                setColSub('badges');
              }}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold whitespace-nowrap border flex items-center gap-1 ${
                colSub === 'badges'
                  ? 'bg-candy-gold text-plum-950 border-white'
                  : 'bg-plum-950 text-purple-300 border-white/10'
              }`}
            >
              <Trophy className="w-3.5 h-3.5" />
              {t.catBadgesTitle} ({CAT_BADGES.length})
            </button>
            {PRINCESS_SERIES.map((s) => (
              <button
                key={s.id}
                type="button"
                onClick={() => {
                  sfx.pop();
                  setColSub(s.id);
                }}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold whitespace-nowrap border flex items-center gap-1 ${
                  colSub === s.id
                    ? 'bg-candy-pink text-white border-pink-200'
                    : 'bg-plum-950 text-purple-300 border-white/10'
                }`}
              >
                <span>{s.emoji}</span>
                <span>{s.title[locale]} (10)</span>
              </button>
            ))}
          </div>

          {colSub === 'badges' ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {CAT_BADGES.map((b) => {
                const progress = getCatBadgeProgress(b.id, profile);
                return (
                  <div
                    key={b.id}
                    className="bg-plum-900/90 border border-white/10 rounded-2xl p-2.5 flex items-center gap-3"
                  >
                    <NeocatArt visual={b.visual} className="w-14 h-14 shrink-0" />
                    <div className="min-w-0 flex-1">
                      <div className="font-bold text-xs text-white truncate">
                        {b.name[locale]}
                      </div>
                      <div className="text-[11px] text-purple-300">
                        {b.taskLabel[locale]}: <strong className="text-candy-mint">{progress}</strong>
                      </div>
                      <div className="text-[10px] text-candy-gold font-semibold mt-0.5">
                        {b.thresholds.join(' → ')}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-2">
              {getSeriesCards(colSub).map((p) => (
                <div
                  key={p.id}
                  className="bg-plum-900/90 border border-white/10 rounded-2xl p-2.5 flex flex-col items-center text-center"
                >
                  <PrincessArt card={p} className="w-16 h-16" />
                  <div className="font-bold text-xs text-white mt-1.5 leading-tight">
                    {p.name[locale]}
                  </div>
                  <div className="text-[10px] text-purple-300 mt-0.5 leading-tight">
                    {p.tagline[locale]}
                  </div>
                </div>
              ))}
            </div>
          )}

          <div className="text-[10px] text-center text-purple-400">
            {t.princessShopTitle}: {PRINCESS_CARDS.length} • {t.catBadgesTitle}: {CAT_BADGES.length}
          </div>
        </div>
      )}
    </div>
  );
};
