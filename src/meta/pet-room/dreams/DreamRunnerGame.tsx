import React, { useEffect, useRef, useState } from 'react';
import { ArrowLeft, Star } from 'lucide-react';
import { GameButton } from '../../../shared/components/GameButton';
import { petSfx } from '../petSounds';

interface DreamRunnerGameProps {
  onExit: (starsEarned: number) => void;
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
  y: number;
  emoji: string;
}

interface Puff {
  x: number;
  y: number;
  r: number;
  life: number;
  color: string;
}

const OBSTACLE_TYPES = [
  { emoji: '📦', w: 46, h: 46 },
  { emoji: '🧶', w: 44, h: 44 },
  { emoji: '🌵', w: 42, h: 52 },
];

export const DreamRunnerGame: React.FC<DreamRunnerGameProps> = ({ onExit }) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [score, setScore] = useState(0);
  const scoreRef = useRef(0);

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

    const cat = {
      x: 115,
      y: 0,
      vy: 0,
      jumpsLeft: 2,
      size: 86,
      blinkTimer: 0,
      runPhase: 0,
    };

    const obstacles: Obstacle[] = [];
    const treats: Treat[] = [];
    const puffs: Puff[] = [];
    const clouds = Array.from({ length: 6 }, (_, i) => ({
      x: (i / 6) * 900,
      y: 55 + (i % 3) * 55,
      s: 28 + (i % 3) * 10,
    }));

    let spawnTimer = 1.1;
    let treatTimer = 0.8;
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
      cat.vy = cat.jumpsLeft === 2 ? -560 : -500;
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
      const speed = Math.min(370, 250 + scoreRef.current * 2.5);
      trackOffset = (trackOffset + speed * dt) % 64;

      // Cat physics (y is relative to groundY, negative = up in the air)
      cat.vy += 1280 * dt;
      cat.y += cat.vy * dt;
      if (cat.y >= 0) {
        cat.y = 0;
        cat.vy = 0;
        cat.jumpsLeft = 2;
      }
      cat.runPhase += dt * 11;
      if (cat.blinkTimer > 0) cat.blinkTimer = Math.max(0, cat.blinkTimer - dt);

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
        spawnTimer = 1.35 + Math.random() * 0.95;
      }

      // Spawn floating treats (fish & stars)
      treatTimer -= dt;
      if (treatTimer <= 0) {
        treats.push({
          x: width + 50,
          y: groundY - (70 + Math.random() * 130),
          emoji: Math.random() < 0.55 ? '🐟' : '⭐',
        });
        treatTimer = 0.85 + Math.random() * 0.7;
      }

      const catCenterY = groundY + cat.y - cat.size * 0.46;

      // Move obstacles
      for (let i = obstacles.length - 1; i >= 0; i--) {
        const ob = obstacles[i];
        ob.x -= speed * dt;
        if (!ob.passed && ob.x + ob.w < cat.x - 20) {
          ob.passed = true;
          scoreRef.current += 1;
          setScore(scoreRef.current);
        }

        // Forgiving hitbox
        const obCenterY = groundY - ob.h * 0.45;
        if (
          cat.blinkTimer <= 0 &&
          Math.abs(ob.x - cat.x) < 34 &&
          Math.abs(obCenterY - catCenterY) < 36
        ) {
          cat.blinkTimer = 1.0;
          cat.vy = -260;
          petSfx.pinHit();
          addPuff(ob.x, obCenterY, '#FDE047', 10);
          obstacles.splice(i, 1);
          continue;
        }

        if (ob.x < -80) obstacles.splice(i, 1);
      }

      // Move treats
      for (let i = treats.length - 1; i >= 0; i--) {
        const tr = treats[i];
        tr.x -= speed * dt;
        if (Math.hypot(tr.x - cat.x, tr.y - catCenterY) < 52) {
          petSfx.starCatch();
          addPuff(tr.x, tr.y, '#FACC15', 8);
          scoreRef.current += 2;
          setScore(scoreRef.current);
          treats.splice(i, 1);
          continue;
        }
        if (tr.x < -60) treats.splice(i, 1);
      }

      // Clouds & puffs
      for (const c of clouds) {
        c.x -= speed * 0.22 * dt;
        if (c.x < -90) c.x = width + 90;
      }
      for (let i = puffs.length - 1; i >= 0; i--) {
        const p = puffs[i];
        p.x -= speed * 0.25 * dt;
        p.life -= dt * 2.4;
        if (p.life <= 0) puffs.splice(i, 1);
      }

      // === DRAW ===
      const sky = ctx.createLinearGradient(0, 0, 0, height);
      sky.addColorStop(0, '#312E81');
      sky.addColorStop(0.55, '#7C3AED');
      sky.addColorStop(1, '#F9A8D4');
      ctx.fillStyle = sky;
      ctx.fillRect(0, 0, width, height);

      // Soft dream clouds
      ctx.fillStyle = 'rgba(255, 255, 255, 0.24)';
      for (const c of clouds) {
        ctx.beginPath();
        ctx.arc(c.x, c.y, c.s, 0, Math.PI * 2);
        ctx.arc(c.x + c.s * 0.85, c.y + 4, c.s * 0.78, 0, Math.PI * 2);
        ctx.arc(c.x - c.s * 0.85, c.y + 6, c.s * 0.72, 0, Math.PI * 2);
        ctx.fill();
      }

      // Rainbow dream track
      const stripes = ['#FF5CA8', '#FACC15', '#34D399', '#38BDF8', '#A855F7'];
      const stripeH = 14;
      stripes.forEach((col, idx) => {
        ctx.fillStyle = col;
        ctx.fillRect(0, groundY + idx * stripeH, width, stripeH + 2);
      });
      // Moving white sparkle dashes on track
      ctx.fillStyle = 'rgba(255,255,255,0.45)';
      for (let rx = -trackOffset; rx < width + 64; rx += 64) {
        ctx.fillRect(rx, groundY + 4, 26, 5);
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
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.font = '34px sans-serif';
      for (const tr of treats) {
        const bob = Math.sin(now * 0.006 + tr.x * 0.02) * 5;
        ctx.fillText(tr.emoji, tr.x, tr.y + bob);
      }
      ctx.font = '42px sans-serif';
      for (const ob of obstacles) {
        ctx.fillText(ob.emoji, ob.x, groundY - ob.h * 0.42);
      }

      // Kicia sprite
      const inAir = cat.y < -4;
      const sprite = inAir && kiciaJump.complete ? kiciaJump : kiciaIdle;
      const hopBob = inAir ? 0 : Math.abs(Math.sin(cat.runPhase)) * 8;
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
  }, []);

  const handleExit = () => {
    const stars = Math.min(25, Math.floor(scoreRef.current / 3) * 5);
    onExit(stars);
  };

  return (
    <div className="relative flex flex-col h-full w-full max-w-5xl mx-auto px-2 md:px-5 pb-3 pt-1 overflow-hidden">
      <div className="flex items-center justify-between mb-2 shrink-0">
        <GameButton variant="dark" onClick={handleExit} className="px-3 py-2">
          <ArrowLeft className="w-5 h-5" />
        </GameButton>
        <div className="flex items-center gap-2 bg-plum-900/90 border-2 border-candy-mint/70 rounded-2xl px-4 py-1.5 shadow-lg">
          <span className="text-2xl">🌈</span>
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
