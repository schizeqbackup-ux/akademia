import React, { useEffect, useMemo, useRef, useState } from 'react';
import { ArrowLeft, Pause, Play, RotateCcw } from 'lucide-react';
import { Locale } from '../../core/types';
import { sfx } from '../../shared/utils/audio';

const WIDTH = 360;
const HEIGHT = 480;
const PADDLE_Y = 440;
const BRICK_COLORS = ['#FF5CA8', '#FACC15', '#34D399', '#38BDF8', '#A78BFA', '#FB923C'];
const LEVEL_LAYOUTS = [
  ['########', '########', '########', '########', '########'],
  ['.##..##.', '########', '########', '.######.', '..####..'],
  ['...##...', '..####..', '.######.', '########', '.######.', '..####..'],
  ['#.#.#.#.', '.#.#.#.#', '########', '..####..', '.######.', '##....##'],
];

interface Brick { x: number; y: number; alive: boolean; color: string }
interface World {
  ball: { x: number; y: number; vx: number; vy: number };
  paddleX: number;
  bricks: Brick[];
  lives: number;
  score: number;
  level: number;
  paused: boolean;
  ended: boolean;
  won: boolean;
  awaitingLaunch: boolean;
  endless: boolean;
}

function makeBricks(level: number): Brick[] {
  const layout = LEVEL_LAYOUTS[(level - 1) % LEVEL_LAYOUTS.length];
  return layout.flatMap((row, rowIndex) => [...row].flatMap((cell, colIndex) => cell === '#'
    ? [{ x: 10 + colIndex * 43, y: 58 + rowIndex * 26, alive: true, color: BRICK_COLORS[(rowIndex + colIndex + level - 1) % BRICK_COLORS.length] }]
    : []));
}

function makeWorld(level = 1, score = 0, lives = 3, endless = false): World {
  return {
    ball: { x: WIDTH / 2, y: 390, vx: 145 + (level - 1) * 12, vy: -220 - (level - 1) * 12 },
    paddleX: WIDTH / 2,
    bricks: makeBricks(level),
    lives,
    score,
    level,
    paused: false,
    ended: false,
    won: false,
    awaitingLaunch: false,
    endless,
  };
}

interface Props { locale: Locale; onExit: () => void }

export const CatArkanoidEngine: React.FC<Props> = ({ locale, onExit }) => {
  const text = useMemo(() => locale === 'pl'
    ? { title: 'Koci Arkanoid', score: 'Wynik', record: 'Rekord', lives: 'Serduszka', level: 'Poziom', pause: 'Pauza', resume: 'Wznów', restart: 'Od początku', back: 'Wróć', won: 'Brawo! Plansza wyczyszczona!', ended: 'Koniec rundy. Spróbuj jeszcze raz!', hint: 'Przesuwaj palcem lub myszką · strzałki na komputerze', bonus: 'Szeroka łapka!', launch: 'Kliknij, żeby wypuścić kulkę', next: 'Następny poziom', allDone: 'Ukończyłaś wszystkie poziomy!', mode: 'Tryb', heartsMode: 'Serduszka', endlessMode: 'Bez końca',
      }
    : locale === 'nl'
    ? { title: 'Katten Arkanoid', score: 'Score', record: 'Record', lives: 'Hartjes', level: 'Level', pause: 'Pauze', resume: 'Verder', restart: 'Opnieuw', back: 'Terug', won: 'Goed gedaan! Het bord is leeg!', ended: 'Ronde voorbij. Probeer het nog eens!', hint: 'Beweeg met je vinger of muis · pijltjes op de computer', bonus: 'Brede poot!', launch: 'Tik om de bal te lanceren', next: 'Volgend level', allDone: 'Je hebt alle levels gehaald!', mode: 'Modus', heartsMode: 'Hartjes', endlessMode: 'Eindeloos',
      }
    : { title: 'Cat Arkanoid', score: 'Score', record: 'Best', lives: 'Hearts', level: 'Level', pause: 'Pause', resume: 'Resume', restart: 'Start over', back: 'Back', won: 'Great job! The board is clear!', ended: 'Round over. Give it another try!', hint: 'Move with your finger or mouse · arrow keys on PC', bonus: 'Wide paw!', launch: 'Tap to launch the ball', next: 'Next level', allDone: 'You cleared every level!', mode: 'Mode', heartsMode: 'Hearts', endlessMode: 'Endless',
      }, [locale]);

  const worldRef = useRef<World>(makeWorld());
  const svgRef = useRef<SVGSVGElement | null>(null);
  const [frame, setFrame] = useState(0);
  const [loopActive, setLoopActive] = useState(true);
  const [endless, setEndless] = useState(false);
  const [record, setRecord] = useState(() => {
    try { return Number(window.localStorage.getItem('kocia_arkanoid_record') ?? 0) || 0; } catch { return 0; }
  });
  const world = worldRef.current;
  const paddleWidth = world.score >= 100 ? 104 : 78;
  const campaignComplete = world.ended && world.won && world.level >= LEVEL_LAYOUTS.length;

  const restart = () => { worldRef.current = makeWorld(1, 0, endless ? 0 : 3, endless); setLoopActive(true); setFrame((value) => value + 1); sfx.pop(); };
  const setGameMode = (nextEndless: boolean) => {
    setEndless(nextEndless);
    worldRef.current = makeWorld(1, 0, nextEndless ? 0 : 3, nextEndless);
    setLoopActive(true);
    setFrame((value) => value + 1);
    sfx.pop();
  };
  const nextLevel = () => {
    const current = worldRef.current;
    if (!current.ended || !current.won || current.level >= LEVEL_LAYOUTS.length) return;
    worldRef.current = makeWorld(current.level + 1, current.score, current.lives, current.endless);
    setLoopActive(true);
    setFrame((value) => value + 1);
    sfx.fanfare();
  };
  const setPaddle = (x: number) => {
    const current = worldRef.current;
    const half = (current.score >= 100 ? 104 : 78) / 2;
    current.paddleX = Math.max(half + 8, Math.min(WIDTH - half - 8, x));
    if (current.awaitingLaunch) current.ball.x = current.paddleX;
    setFrame((value) => value + 1);
  };
  const launchBall = () => {
    const current = worldRef.current;
    if (!current.awaitingLaunch || current.paused || current.ended) return;
    const direction = Math.random() < 0.5 ? -1 : 1;
    current.ball = { x: current.paddleX, y: PADDLE_Y - 15, vx: direction * (140 + (current.level - 1) * 10), vy: -225 - (current.level - 1) * 12 };
    current.awaitingLaunch = false;
    setFrame((value) => value + 1);
    setLoopActive(true);
    sfx.pop();
  };
  const pointerMove = (event: React.PointerEvent<SVGSVGElement>) => {
    const bounds = event.currentTarget.getBoundingClientRect();
    setPaddle((event.clientX - bounds.left) * WIDTH / bounds.width);
  };

  useEffect(() => {
    if (!loopActive) return;
    let raf = 0;
    let last = 0;
    const animate = (now: number) => {
      raf = window.requestAnimationFrame(animate);
      if (!last) last = now;
      const dt = Math.min(0.032, (now - last) / 1000);
      last = now;
      const state = worldRef.current;
      if (state.paused || state.ended || state.awaitingLaunch) { setLoopActive(false); return; }
      const oldY = state.ball.y;
      state.ball.x += state.ball.vx * dt;
      state.ball.y += state.ball.vy * dt;
      if (state.ball.x < 9) { state.ball.x = 9; state.ball.vx = Math.abs(state.ball.vx); }
      if (state.ball.x > WIDTH - 9) { state.ball.x = WIDTH - 9; state.ball.vx = -Math.abs(state.ball.vx); }
      if (state.ball.y < 30) { state.ball.y = 30; state.ball.vy = Math.abs(state.ball.vy); }

      const halfPaddle = (state.score >= 100 ? 104 : 78) / 2;
      if (state.ball.vy > 0 && oldY < PADDLE_Y && state.ball.y + 9 >= PADDLE_Y && state.ball.x >= state.paddleX - halfPaddle - 9 && state.ball.x <= state.paddleX + halfPaddle + 9) {
        state.ball.y = PADDLE_Y - 10;
        const hit = (state.ball.x - state.paddleX) / halfPaddle;
        const speed = Math.min(440, Math.hypot(state.ball.vx, state.ball.vy) + 4);
        state.ball.vx = hit * speed * 0.78;
        state.ball.vy = -Math.sqrt(Math.max(10000, speed * speed - state.ball.vx * state.ball.vx));
        sfx.pop();
      }

      const brick = state.bricks.find((item) => item.alive && state.ball.x + 8 >= item.x && state.ball.x - 8 <= item.x + 38 && state.ball.y + 8 >= item.y && state.ball.y - 8 <= item.y + 18);
      if (brick) {
        brick.alive = false;
        state.ball.vy *= -1;
        state.score += 10;
        sfx.success();
        if (state.bricks.every((item) => !item.alive)) { state.ended = true; state.won = true; }
      }

      if (state.ball.y > HEIGHT + 10) {
        if (!state.endless) state.lives -= 1;
        if (!state.endless && state.lives <= 0) {
          state.ended = true;
          state.won = false;
        } else {
          state.awaitingLaunch = true;
          state.ball = { x: state.paddleX, y: PADDLE_Y - 15, vx: 0, vy: 0 };
        }
      }
      setFrame((value) => value + 1);
      if (state.awaitingLaunch || state.ended) setLoopActive(false);
    };
    raf = window.requestAnimationFrame(animate);
    return () => window.cancelAnimationFrame(raf);
  }, [loopActive]);

  useEffect(() => {
    if (world.score <= record) return;
    setRecord(world.score);
    try { window.localStorage.setItem('kocia_arkanoid_record', String(world.score)); } catch { /* game continues if storage is unavailable */ }
  }, [frame, record, world.score]);

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
        event.preventDefault();
        setPaddle(worldRef.current.paddleX + (event.key === 'ArrowLeft' ? -32 : 32));
      } else if ((event.key === ' ' || event.key === 'Enter') && worldRef.current.awaitingLaunch) {
        event.preventDefault();
        launchBall();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  const togglePause = () => {
    worldRef.current.paused = !worldRef.current.paused;
    setLoopActive(!worldRef.current.paused && !worldRef.current.ended && !worldRef.current.awaitingLaunch);
    setFrame((value) => value + 1);
  };

  return (
    <main className="h-full w-full max-w-3xl mx-auto px-3 sm:px-5 pb-4 pt-1 flex flex-col overflow-y-auto">
      <header className="flex items-center justify-between bg-plum-900/90 border border-white/15 rounded-2xl p-3 mb-2 shrink-0">
        <button type="button" onClick={onExit} aria-label={text.back} className="min-w-12 min-h-12 flex items-center justify-center rounded-xl bg-plum-800 text-white"><ArrowLeft /></button>
        <div className="text-center"><h1 className="text-xl sm:text-2xl font-extrabold text-white">🐱 {text.title}</h1><p className="hidden sm:block text-xs text-purple-200">{text.hint}</p></div>
        <button type="button" onClick={togglePause} aria-label={world.paused ? text.resume : text.pause} className="min-w-12 min-h-12 flex items-center justify-center rounded-xl bg-plum-800 text-white">{world.paused ? <Play /> : <Pause />}</button>
      </header>
      <p className="sm:hidden text-[11px] text-purple-200 text-center mb-2">{text.hint}</p>
      <div className="flex items-center justify-center gap-2 sm:gap-3 text-xs sm:text-sm font-extrabold mb-2 text-white"><span className="rounded-xl bg-plum-900 px-2.5 py-1.5">{text.level}: {world.level}/{LEVEL_LAYOUTS.length}</span><span className="rounded-xl bg-plum-900 px-2.5 py-1.5">{text.score}: {world.score}</span><span className="rounded-xl bg-plum-900 px-2.5 py-1.5">{text.record}: {record}</span>{!world.endless && <span className="rounded-xl bg-plum-900 px-2.5 py-1.5 text-lg" aria-label={`${text.lives}: ${world.lives}`}>{'❤️'.repeat(Math.max(0, world.lives))}{'🤍'.repeat(Math.max(0, 3 - world.lives))}</span>}</div>
      <div className="flex justify-center gap-2 mb-2 text-[11px] sm:text-xs font-bold">
        <button type="button" onClick={() => setGameMode(false)} aria-pressed={!endless} className={`min-h-9 px-3 rounded-xl border ${!endless ? 'bg-candy-pink border-white text-white' : 'bg-plum-900 border-white/15 text-purple-200'}`}>{text.heartsMode}</button>
        <button type="button" onClick={() => setGameMode(true)} aria-pressed={endless} className={`min-h-9 px-3 rounded-xl border ${endless ? 'bg-candy-mint border-white text-plum-950' : 'bg-plum-900 border-white/15 text-purple-200'}`}>{text.endlessMode}</button>
      </div>

      <div className="relative w-full max-w-[min(88vw,390px)] mx-auto rounded-3xl overflow-hidden border-4 border-candy-purple/70 shadow-2xl touch-none">
        <svg ref={svgRef} viewBox={`0 0 ${WIDTH} ${HEIGHT}`} className="block w-full h-auto bg-gradient-to-b from-indigo-950 via-plum-950 to-plum-900" onPointerMove={pointerMove} onPointerDown={(event) => { event.currentTarget.setPointerCapture(event.pointerId); pointerMove(event); launchBall(); }}>
          <circle cx="48" cy="30" r="1.5" fill="#FFFFFF" /><circle cx="302" cy="36" r="2" fill="#FDE047" /><circle cx="188" cy="24" r="1.5" fill="#F9A8D4" />
          {world.bricks.map((brick, index) => brick.alive && <g key={index}><rect x={brick.x} y={brick.y} width="38" height="18" rx="5" fill={brick.color} stroke="#FFFFFF" strokeOpacity="0.75" strokeWidth="2" /><path d={`M${brick.x + 5} ${brick.y + 4} H${brick.x + 32}`} stroke="#FFFFFF" strokeOpacity="0.45" strokeWidth="2" strokeLinecap="round" /></g>)}
          <rect x={world.paddleX - paddleWidth / 2} y={PADDLE_Y} width={paddleWidth} height="17" rx="9" fill="#FF5CA8" stroke="#FFE4F2" strokeWidth="3" />
          <ellipse cx={world.paddleX} cy={PADDLE_Y + 9} rx={paddleWidth * 0.18} ry="4" fill="#FFE4F2" fillOpacity="0.85" />
          <circle cx={world.paddleX - 12} cy={PADDLE_Y + 4} r="3" fill="#FFE4F2" /><circle cx={world.paddleX - 4} cy={PADDLE_Y + 2.5} r="3" fill="#FFE4F2" /><circle cx={world.paddleX + 4} cy={PADDLE_Y + 2.5} r="3" fill="#FFE4F2" /><circle cx={world.paddleX + 12} cy={PADDLE_Y + 4} r="3" fill="#FFE4F2" />
          {(world.paused || world.ended) && <g><rect x="0" y="0" width={WIDTH} height={HEIGHT} fill="#160D26" fillOpacity="0.84" /></g>}
          <circle cx={world.ball.x} cy={world.ball.y} r="9" fill="#FF5CA8" stroke="#FFFFFF" strokeWidth="2.5" />
          <path d={`M${world.ball.x - 3} ${world.ball.y} Q${world.ball.x} ${world.ball.y - 5} ${world.ball.x + 3} ${world.ball.y} Q${world.ball.x} ${world.ball.y + 5} ${world.ball.x - 3} ${world.ball.y}`} fill="#FBCFE8" />
          {(world.paused || world.ended) && <g><text x={WIDTH / 2} y="215" textAnchor="middle" fill="#FFFFFF" fontSize="21" fontWeight="800">{world.ended ? (world.won ? (campaignComplete ? text.allDone : text.won) : text.ended) : text.pause}</text><text x={WIDTH / 2} y="250" textAnchor="middle" fill="#FACC15" fontSize="20">{world.ended ? (world.won ? '🐾 🐱 ✨' : '💖 💖 💖') : '⏸️'}</text></g>}
        </svg>
        {world.ended && <div className="absolute bottom-5 left-1/2 -translate-x-1/2 flex gap-2">{world.won && !campaignComplete && <button type="button" onClick={nextLevel} className="min-h-12 px-5 rounded-xl bg-candy-mint text-plum-950 font-extrabold whitespace-nowrap">{text.next} ➜</button>}<button type="button" onClick={restart} className="min-h-12 px-5 rounded-xl bg-candy-purple text-white font-extrabold whitespace-nowrap">{text.restart}</button></div>}
      </div>
      {world.awaitingLaunch && !world.paused && <button type="button" onClick={launchBall} className="min-h-12 mt-3 px-5 mx-auto rounded-xl bg-candy-gold text-plum-950 font-extrabold">{text.launch}</button>}
      {world.score >= 100 && <div className="text-center text-candy-gold font-extrabold mt-2">✨ {text.bonus}</div>}
      {!world.ended && <button type="button" onClick={restart} className="min-h-12 px-6 mx-auto mt-3 rounded-xl bg-candy-purple text-white font-extrabold flex items-center gap-2"><RotateCcw className="w-4 h-4" />{text.restart}</button>}
    </main>
  );
};
