import React, { useEffect, useRef, useState } from 'react';
import { ArrowLeft, Star, Trophy } from 'lucide-react';
import { GameButton } from '../../../shared/components/GameButton';
import { petSfx } from '../petSounds';

interface DreamRunnerGameProps {
  unlockedCardIds?: string[];
  onExit: (starsEarned: number) => void;
}

interface Racer {
  id: string;
  emoji: string;
  color: string;
  progress: number; // 0..1
  speed: number;
  yOffset: number;
  jumpY: number;
  jumpVy: number;
  finished: boolean;
  finishRank: number;
}

interface CloudPlatform {
  x: number;
  yRatio: number; // 0..1 relative to groundY
  w: number;
  h: number;
}

interface Obstacle {
  x: number;
  w: number;
  h: number;
  emoji: string;
  passed: boolean;
}

interface Treat {
  x: number;
  yRatio: number;
  emoji: string;
}

interface Puff {
  x: number;
  y: number;
  r: number;
  life: number;
  color: string;
}

const ALBUM_RACERS: Array<{ id: string; emoji: string; color: string }> = [
  { id: 'cat-pink-rose', emoji: '🌸', color: '#FF5CA8' },
  { id: 'cat-royal-1',   emoji: '👑', color: '#FACC15' },
  { id: 'cat-mint-star', emoji: '⭐', color: '#34D399' },
  { id: 'cat-sky-cloud', emoji: '☁️', color: '#38BDF8' },
  { id: 'cat-berry-gem', emoji: '💎', color: '#A855F7' },
];

const OBSTACLE_TYPES = [
  { emoji: '📦', w: 44, h: 44 },
  { emoji: '🧶', w: 42, h: 42 },
  { emoji: '🌵', w: 40, h: 50 },
];

export const DreamRunnerGame: React.FC<DreamRunnerGameProps> = ({
  unlockedCardIds = [],
  onExit,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [score, setScore] = useState(0);
  const [winnerEmoji, setWinnerEmoji] = useState<string | null>(null);
  const scoreRef = useRef(0);
  const bonusRef = useRef(0);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const kiciaIdle = new Image();
    kiciaIdle.src = '/pet/kicia.png';
    const kiciaJump = new Image();
    kiciaJump.src = '/pet/kicia-jump.png';

    let width = 800;
    let height = 540;

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      width = Math.max(320, Math.floor(rect.width));
      height = Math.max(320, Math.floor(rect.height));
      canvas.width = width;
      canvas.height = height;
    };
    resize();
    window.addEventListener('resize', resize);

    // Pick up to 3 album cats (prioritizing unlocked ones)
    const unlockedSet = new Set(unlockedCardIds);
    const orderedRivals = [
      ...ALBUM_RACERS.filter((r) => unlockedSet.has(r.id)),
      ...ALBUM_RACERS.filter((r) => !unlockedSet.has(r.id)),
    ].slice(0, 3);

    const racers: Racer[] = [
      {
        id: 'kicia',
        emoji: '🖤',
        color: '#FF5CA8',
        progress: 0,
        speed: 0.036,
        yOffset: 0,
        jumpY: 0,
        jumpVy: 0,
        finished: false,
        finishRank: 0,
      },
      ...orderedRivals.map((r, i) => ({
        id: r.id,
        emoji: r.emoji,
        color: r.color,
        progress: 0,
        speed: 0.028 + i * 0.0025,
        yOffset: -(i + 1) * 24,
        jumpY: 0,
        jumpVy: 0,
        finished: false,
        finishRank: 0,
      })),
    ];

    const cat = {
      x: 120,
      y: 0, // negative = above groundY
      vy: 0,
      jumpsLeft: 2,
      size: 84,
      blinkTimer: 0,
      runPhase: 0,
    };

    const platforms: CloudPlatform[] = [
      { x: 260, yRatio: 0.34, w: 150, h: 26 },
      { x: 520, yRatio: 0.56, w: 165, h: 26 },
      { x: 810, yRatio: 0.38, w: 150, h: 26 },
      { x: 1120, yRatio: 0.58, w: 170, h: 26 },
    ];

    const obstacles: Obstacle[] = [];
    const treats: Treat[] = [];
    const puffs: Puff[] = [];
    let finishRankCounter = 0;
    let raceFinished = false;
    let spawnTimer = 1.2;
    let treatTimer = 0.85;
    let trackOffset = 0;

    const addPuff = (x: number, y: number, color: string, count = 6) => {
      for (let i = 0; i < count; i++) {
        puffs.push({
          x: x + (Math.random() - 0.5) * 28,
          y: y + (Math.random() - 0.5) * 14,
          r: 6 + Math.random() * 7,
          life: 1,
          color,
        });
      }
    };

    const doJump = () => {
      if (cat.jumpsLeft <= 0) return;
      cat.vy = cat.jumpsLeft === 2 ? -590 : -520;
      cat.jumpsLeft -= 1;
      petSfx.boing();
      const groundY = height - 88;
      addPuff(cat.x, groundY + cat.y, '#FFE4F3', 7);
    };

    const onPointerDown = (e: PointerEvent) => {
      e.preventDefault();
      doJump();
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === ' ' || e.key === 'ArrowUp' || e.key === 'w') {
        e.preventDefault();
        doJump();
      }
    };

    canvas.addEventListener('pointerdown', onPointerDown);
    window.addEventListener('keydown', onKeyDown);

    let rafId = 0;
    let lastTs = performance.now();

    const loop = (now: number) => {
      const dt = Math.min(0.035, (now - lastTs) / 1000);
      lastTs = now;

      const groundY = height - 88;
      const playfieldH = Math.max(220, groundY - 60);
      const speed = Math.min(390, 260 + scoreRef.current * 2);
      trackOffset = (trackOffset + speed * dt) % 64;

      const prevY = cat.y;
      cat.vy += 1260 * dt;
      cat.y += cat.vy * dt;

      // One-way Mario-style cloud platform landing (only when falling)
      if (cat.vy >= 0) {
        for (const plat of platforms) {
          const platTop = -plat.yRatio * playfieldH;
          const withinX = cat.x > plat.x - plat.w * 0.45 && cat.x < plat.x + plat.w * 0.45;
          if (withinX && prevY <= platTop + 12 && cat.y >= platTop) {
            cat.y = platTop;
            cat.vy = 0;
            cat.jumpsLeft = 2;
          }
        }
      }

      if (cat.y >= 0) {
        cat.y = 0;
        cat.vy = 0;
        cat.jumpsLeft = 2;
      }

      // Scroll cloud platforms
      for (const plat of platforms) {
        plat.x -= speed * 0.72 * dt;
        if (plat.x + plat.w < -60) {
          plat.x = width + 180 + Math.random() * 140;
          plat.yRatio = 0.32 + Math.random() * 0.3;
        }
      }

      cat.runPhase += dt * 11;
      if (cat.blinkTimer > 0) cat.blinkTimer = Math.max(0, cat.blinkTimer - dt);

      // Update race progress & rivals
      for (const r of racers) {
        if (r.finished) continue;
        const jitter = Math.sin(now * 0.002 + r.yOffset) * 0.005;
        const boost = r.id === 'kicia' && cat.y < -12 ? 0.012 : 0;
        r.progress = Math.min(1, r.progress + (r.speed + jitter + boost) * dt);

        // Rival AI hops over upcoming obstacles
        r.jumpVy += 920 * dt;
        r.jumpY += r.jumpVy * dt;
        if (r.jumpY > 0) {
          r.jumpY = 0;
          r.jumpVy = 0;
        }
        if (r.id !== 'kicia' && r.jumpY === 0 && Math.random() < dt * 1.4) {
          r.jumpVy = -380;
        }

        if (r.progress >= 1 && !r.finished) {
          r.finished = true;
          r.finishRank = ++finishRankCounter;
          if (!raceFinished) {
            raceFinished = true;
            setWinnerEmoji(r.emoji);
            if (r.id === 'kicia') {
              bonusRef.current = 15;
              petSfx.starCatch();
            } else {
              bonusRef.current = 5;
              petSfx.boing();
            }
            addPuff(width * 0.75, groundY - 80, '#FACC15', 22);
          }
        }
      }

      // Spawn obstacles
      spawnTimer -= dt;
      if (spawnTimer <= 0) {
        const spec = OBSTACLE_TYPES[Math.floor(Math.random() * OBSTACLE_TYPES.length)];
        obstacles.push({
          x: width + 60,
          w: spec.w,
          h: spec.h,
          emoji: spec.emoji,
          passed: false,
        });
        spawnTimer = 1.4 + Math.random() * 0.9;
      }

      // Spawn treats (on ground or near clouds)
      treatTimer -= dt;
      if (treatTimer <= 0) {
        treats.push({
          x: width + 50,
          yRatio: 0.14 + Math.random() * 0.58,
          emoji: Math.random() < 0.55 ? '🐟' : '⭐',
        });
        treatTimer = 0.85 + Math.random() * 0.65;
      }

      const catCenterY = groundY + cat.y - cat.size * 0.45;

      for (let i = obstacles.length - 1; i >= 0; i--) {
        const ob = obstacles[i];
        ob.x -= speed * dt;
        if (!ob.passed && ob.x + ob.w < cat.x - 20) {
          ob.passed = true;
          scoreRef.current += 1;
          setScore(scoreRef.current);
          racers[0].progress = Math.min(1, racers[0].progress + 0.015);
        }
        const obCenterY = groundY - ob.h * 0.45;
        if (
          cat.blinkTimer <= 0 &&
          Math.abs(ob.x - cat.x) < 34 &&
          Math.abs(obCenterY - catCenterY) < 36
        ) {
          cat.blinkTimer = 1.0;
          cat.vy = -260;
          petSfx.pinHit();
          addPuff(ob.x, obCenterY, '#FDE047', 9);
          obstacles.splice(i, 1);
          continue;
        }
        if (ob.x < -80) obstacles.splice(i, 1);
      }

      for (let i = treats.length - 1; i >= 0; i--) {
        const tr = treats[i];
        tr.x -= speed * dt;
        const trY = groundY - tr.yRatio * playfieldH;
        if (Math.hypot(tr.x - cat.x, trY - catCenterY) < 54) {
          petSfx.starCatch();
          addPuff(tr.x, trY, '#FACC15', 8);
          scoreRef.current += 2;
          setScore(scoreRef.current);
          racers[0].progress = Math.min(1, racers[0].progress + 0.02);
          treats.splice(i, 1);
          continue;
        }
        if (tr.x < -60) treats.splice(i, 1);
      }

      for (let i = puffs.length - 1; i >= 0; i--) {
        const p = puffs[i];
        p.x -= speed * 0.2 * dt;
        p.life -= dt * 2.2;
        if (p.life <= 0) puffs.splice(i, 1);
      }

      // === DRAW ===
      const sky = ctx.createLinearGradient(0, 0, 0, height);
      sky.addColorStop(0, '#312E81');
      sky.addColorStop(0.55, '#7C3AED');
      sky.addColorStop(1, '#F9A8D4');
      ctx.fillStyle = sky;
      ctx.fillRect(0, 0, width, height);

      // Top race progress bar with all album cats & finish flag
      const barX = 48;
      const barW = Math.max(180, width - 96);
      const barY = 26;
      ctx.fillStyle = 'rgba(255,255,255,0.22)';
      ctx.beginPath();
      ctx.roundRect(barX, barY - 6, barW, 12, 6);
      ctx.fill();
      ctx.font = '24px sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('🏁', barX + barW, barY);
      for (const r of racers) {
        const rx = barX + r.progress * barW;
        ctx.fillStyle = r.color;
        ctx.beginPath();
        ctx.arc(rx, barY, 13, 0, Math.PI * 2);
        ctx.fill();
        ctx.font = '16px sans-serif';
        ctx.fillText(r.emoji, rx, barY + 1);
      }

      // Mario-style cloud platforms
      for (const plat of platforms) {
        const py = groundY - plat.yRatio * playfieldH;
        ctx.fillStyle = 'rgba(255, 250, 255, 0.92)';
        ctx.beginPath();
        ctx.roundRect(plat.x - plat.w / 2, py, plat.w, plat.h, 14);
        ctx.fill();
        ctx.beginPath();
        ctx.arc(plat.x - plat.w * 0.25, py + 4, 18, 0, Math.PI * 2);
        ctx.arc(plat.x, py - 2, 22, 0, Math.PI * 2);
        ctx.arc(plat.x + plat.w * 0.25, py + 4, 18, 0, Math.PI * 2);
        ctx.fill();
      }

      // Rainbow track
      const stripes = ['#FF5CA8', '#FACC15', '#34D399', '#38BDF8', '#A855F7'];
      stripes.forEach((col, idx) => {
        ctx.fillStyle = col;
        ctx.fillRect(0, groundY + idx * 14, width, 16);
      });
      ctx.fillStyle = 'rgba(255,255,255,0.45)';
      for (let rx = -trackOffset; rx < width + 64; rx += 64) {
        ctx.fillRect(rx, groundY + 4, 26, 5);
      }

      // Rival album cats running in background lane
      for (let i = 1; i < racers.length; i++) {
        const r = racers[i];
        const rx = 90 + r.progress * (width - 210);
        const ry = groundY - 12 + r.jumpY + Math.abs(Math.sin(cat.runPhase + i)) * 6;
        ctx.fillStyle = r.color;
        ctx.beginPath();
        ctx.arc(rx, ry - 18, 20, 0, Math.PI * 2);
        ctx.fill();
        ctx.font = '24px sans-serif';
        ctx.fillText(r.emoji, rx, ry - 17);
      }

      // Puffs
      for (const p of puffs) {
        ctx.globalAlpha = Math.max(0, p.life);
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r * p.life, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;

      // Treats & Obstacles
      ctx.font = '32px sans-serif';
      for (const tr of treats) {
        const trY = groundY - tr.yRatio * playfieldH + Math.sin(now * 0.006 + tr.x * 0.02) * 5;
        ctx.fillText(tr.emoji, tr.x, trY);
      }
      ctx.font = '40px sans-serif';
      for (const ob of obstacles) {
        ctx.fillText(ob.emoji, ob.x, groundY - ob.h * 0.42);
      }

      // Kicia sprite
      const inAir = cat.y < -4;
      const sprite = inAir && kiciaJump.complete ? kiciaJump : kiciaIdle;
      const hopBob = inAir ? 0 : Math.abs(Math.sin(cat.runPhase)) * 7;
      if (sprite.complete && sprite.naturalWidth > 0) {
        ctx.save();
        if (cat.blinkTimer > 0 && Math.floor(cat.blinkTimer * 12) % 2 === 0) {
          ctx.globalAlpha = 0.5;
        }
        ctx.drawImage(
          sprite,
          cat.x - cat.size / 2,
          groundY + cat.y - cat.size - hopBob + 8,
          cat.size,
          cat.size
        );
        ctx.restore();
      }

      rafId = requestAnimationFrame(loop);
    };

    rafId = requestAnimationFrame(loop);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
      canvas.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [unlockedCardIds]);

  const handleExit = () => {
    const baseStars = Math.min(20, Math.floor(scoreRef.current / 3) * 5);
    onExit(baseStars + bonusRef.current);
  };

  return (
    <div className="relative flex flex-col h-full w-full max-w-5xl mx-auto px-2 md:px-5 pb-3 pt-1 overflow-hidden">
      <div className="flex items-center justify-between mb-2 shrink-0">
        <GameButton variant="dark" onClick={handleExit} className="px-3 py-2">
          <ArrowLeft className="w-5 h-5" />
        </GameButton>
        <div className="flex items-center gap-2 bg-plum-900/90 border-2 border-candy-mint/70 rounded-2xl px-4 py-1.5 shadow-lg">
          {winnerEmoji ? (
            <>
              <Trophy className="w-5 h-5 text-candy-gold" />
              <span className="text-2xl">{winnerEmoji}</span>
            </>
          ) : (
            <span className="text-2xl">🌈</span>
          )}
          <Star className="w-5 h-5 fill-candy-gold text-candy-gold" />
          <span className="text-xl font-black text-white">{score}</span>
        </div>
        <div className="w-11" />
      </div>

      <div className="relative flex-1 min-h-0 rounded-[2rem] overflow-hidden border-4 border-candy-mint/70 shadow-2xl touch-none select-none cursor-pointer">
        <canvas ref={canvasRef} className="w-full h-full block" />
      </div>
    </div>
  );
};
