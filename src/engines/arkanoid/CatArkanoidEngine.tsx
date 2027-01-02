import React, { useEffect, useMemo, useRef, useState } from 'react';
import { ArrowLeft, Pause, Play, RotateCcw } from 'lucide-react';
import { Locale } from '../../core/types';
import { sfx } from '../../shared/utils/audio';

const WIDTH = 360;
const HEIGHT = 480;
const PADDLE_Y = 440;
const BRICK_COLORS = ['#FF5CA8', '#FACC15', '#34D399', '#38BDF8', '#A78BFA'];
interface Brick { x: number; y: number; alive: boolean; color: string }
interface World {
  ball: { x: number; y: number; vx: number; vy: number };
  paddleX: number;
  bricks: Brick[];
  lives: number;
  score: number;
  paused: boolean;
  ended: boolean;
  won: boolean;
}
function makeWorld(): World {
  const bricks = Array.from({ length: 5 }, (_, row) => Array.from({ length: 8 }, (_, col) => ({
    x: 10 + col * 43, y: 58 + row * 26, alive: true, color: BRICK_COLORS[row],
  }))).flat();
  return { ball: { x: WIDTH / 2, y: 390, vx: 145, vy: -220 }, paddleX: WIDTH / 2, bricks, lives: 3, score: 0, paused: false, ended: false, won: false };
}
interface Props { locale: Locale; onExit: () => void }

export const CatArkanoidEngine: React.FC<Props> = ({ locale, onExit }) => {
  const text = useMemo(() => locale === 'pl'
    ? { title: 'Koci Arkanoid', score: 'Wynik', record: 'Rekord', lives: 'Serduszka', pause: 'Pauza', resume: 'Wznów', restart: 'Nowa gra', back: 'Wróć', won: 'Brawo! Wszystkie klocki zniknęły!', ended: 'Koniec rundy. Spróbuj jeszcze raz!', hint: 'Przesuwaj palcem lub myszką · strzałki na komputerze', bonus: 'Szeroka łapka!' }
    : locale === 'nl'
    ? { title: 'Katten Arkanoid', score: 'Score', record: 'Record', lives: 'Hartjes', pause: 'Pauze', resume: 'Verder', restart: 'Nieuw spel', back: 'Terug', won: 'Goed gedaan! Alle blokken zijn weg!', ended: 'Ronde voorbij. Probeer het nog eens!', hint: 'Beweeg met je vinger of muis · pijltjes op de computer', bonus: 'Brede poot!' }
    : { title: 'Cat Arkanoid', score: 'Score', record: 'Best', lives: 'Hearts', pause: 'Pause', resume: 'Resume', restart: 'New game', back: 'Back', won: 'Great job! You cleared every block!', ended: 'Round over. Give it another try!', hint: 'Move with your finger or mouse · arrow keys on PC', bonus: 'Wide paw!' }, [locale]);

  const worldRef = useRef<World>(makeWorld());
  const svgRef = useRef<SVGSVGElement | null>(null);
  const [frame, setFrame] = useState(0);
  const [loopActive, setLoopActive] = useState(true);
  const [record, setRecord] = useState(() => {
    try { return Number(window.localStorage.getItem('kocia_arkanoid_record') ?? 0) || 0; } catch { return 0; }
  });
  const world = worldRef.current;
  const paddleWidth = world.score >= 100 ? 104 : 78;

  const restart = () => { worldRef.current = makeWorld(); setLoopActive(true); setFrame((value) => value + 1); sfx.pop(); };
  const setPaddle = (x: number) => {
    const current = worldRef.current;
    const half = (current.score >= 100 ? 104 : 78) / 2;
    current.paddleX = Math.max(half + 8, Math.min(WIDTH - half - 8, x));
    setFrame((value) => value + 1);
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
      if (state.paused || state.ended) { setLoopActive(false); return; }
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
        const speed = Math.min(410, Math.hypot(state.ball.vx, state.ball.vy) + 4);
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
        state.lives -= 1;
        if (state.lives <= 0) { state.ended = true; state.won = false; }
        else state.ball = { x: state.paddleX, y: 392, vx: 140 * (Math.random() < 0.5 ? -1 : 1), vy: -225 };
      }
      setFrame((value) => value + 1);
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
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  const togglePause = () => {
    worldRef.current.paused = !worldRef.current.paused;
    setLoopActive(!worldRef.current.paused && !worldRef.current.ended);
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
      <div className="flex items-center justify-center gap-3 text-xs sm:text-sm font-extrabold mb-2 text-white"><span className="rounded-xl bg-plum-900 px-3 py-1.5">{text.score}: {world.score}</span><span className="rounded-xl bg-plum-900 px-3 py-1.5">{text.record}: {record}</span><span className="rounded-xl bg-plum-900 px-3 py-1.5 text-lg" aria-label={`${text.lives}: ${world.lives}`}>{'❤️'.repeat(Math.max(0, world.lives))}{'🤍'.repeat(Math.max(0, 3 - world.lives))}</span></div>

      <div className="relative w-full max-w-[min(88vw,390px)] mx-auto rounded-3xl overflow-hidden border-4 border-candy-purple/70 shadow-2xl touch-none">
        <svg ref={svgRef} viewBox={`0 0 ${WIDTH} ${HEIGHT}`} className="block w-full h-auto bg-gradient-to-b from-indigo-950 via-plum-950 to-plum-900" onPointerMove={pointerMove} onPointerDown={(event) => { event.currentTarget.setPointerCapture(event.pointerId); pointerMove(event); }}>
          <circle cx="48" cy="30" r="1.5" fill="#FFFFFF" /><circle cx="302" cy="36" r="2" fill="#FDE047" /><circle cx="188" cy="24" r="1.5" fill="#F9A8D4" />
          {world.bricks.map((brick, index) => brick.alive && <rect key={index} x={brick.x} y={brick.y} width="38" height="18" rx="5" fill={brick.color} stroke="#FFFFFF" strokeOpacity="0.75" strokeWidth="2" />)}
          <rect x={world.paddleX - paddleWidth / 2} y={PADDLE_Y} width={paddleWidth} height="17" rx="9" fill="#FF5CA8" stroke="#FFE4F2" strokeWidth="3" />
          <ellipse cx={world.paddleX} cy={PADDLE_Y + 9} rx={paddleWidth * 0.18} ry="4" fill="#FFE4F2" fillOpacity="0.85" />
          <circle cx={world.paddleX - 12} cy={PADDLE_Y + 4} r="3" fill="#FFE4F2" /><circle cx={world.paddleX - 4} cy={PADDLE_Y + 2.5} r="3" fill="#FFE4F2" /><circle cx={world.paddleX + 4} cy={PADDLE_Y + 2.5} r="3" fill="#FFE4F2" /><circle cx={world.paddleX + 12} cy={PADDLE_Y + 4} r="3" fill="#FFE4F2" />
          <circle cx={world.ball.x} cy={world.ball.y} r="8" fill="#FDE047" stroke="#FFFFFF" strokeWidth="2" />
          <path d={`M${world.ball.x - 2} ${world.ball.y} Q${world.ball.x} ${world.ball.y - 4} ${world.ball.x + 2} ${world.ball.y} Q${world.ball.x} ${world.ball.y + 4} ${world.ball.x - 2} ${world.ball.y}`} fill="#FF5CA8" />
          {(world.paused || world.ended) && <g><rect x="0" y="0" width={WIDTH} height={HEIGHT} fill="#160D26" fillOpacity="0.84" /><text x={WIDTH / 2} y="215" textAnchor="middle" fill="#FFFFFF" fontSize="21" fontWeight="800">{world.ended ? (world.won ? text.won : text.ended) : text.pause}</text><text x={WIDTH / 2} y="250" textAnchor="middle" fill="#FACC15" fontSize="20">{world.ended ? '🐾 🐱 ✨' : '⏸️'}</text></g>}
        </svg>
        {world.ended && <button type="button" onClick={restart} className="absolute bottom-5 left-1/2 -translate-x-1/2 min-h-12 px-6 rounded-xl bg-candy-mint text-plum-950 font-extrabold">{text.restart}</button>}
      </div>
      {world.score >= 100 && <div className="text-center text-candy-gold font-extrabold mt-2">✨ {text.bonus}</div>}
      <button type="button" onClick={restart} className="min-h-12 px-6 mx-auto mt-3 rounded-xl bg-candy-purple text-white font-extrabold flex items-center gap-2"><RotateCcw className="w-4 h-4" />{text.restart}</button>
    </main>
  );
};
