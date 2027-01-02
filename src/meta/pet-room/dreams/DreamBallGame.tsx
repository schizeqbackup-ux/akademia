import React, { useEffect, useRef, useState } from 'react';
import { ArrowLeft, Star } from 'lucide-react';
import { GameButton } from '../../../shared/components/GameButton';
import { petSfx } from '../petSounds';

interface DreamBallGameProps {
  onExit: (starsEarned: number) => void;
}

interface FloatingGoodie {
  x: number;
  y: number;
  vx: number;
  r: number;
  emoji: string;
  phase: number;
}

interface Burst {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  color: string;
}

export const DreamBallGame: React.FC<DreamBallGameProps> = ({ onExit }) => {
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
      x: width / 2,
      targetX: width / 2,
      radius: 52,
      bounceTimer: 0,
    };

    const ball = {
      x: width / 2,
      y: height * 0.22,
      vx: 150,
      vy: 0,
      r: 24,
      squash: 0,
    };

    const goodies: FloatingGoodie[] = [];
    const bursts: Burst[] = [];
    const bgStars = Array.from({ length: 36 }, () => ({
      x: Math.random(),
      y: Math.random() * 0.72,
      r: 1.5 + Math.random() * 2.5,
      tw: Math.random() * Math.PI * 2,
    }));

    const spawnGoodie = () => {
      goodies.push({
        x: 50 + Math.random() * (width - 100),
        y: 65 + Math.random() * (height * 0.42),
        vx: (Math.random() < 0.5 ? -1 : 1) * (25 + Math.random() * 35),
        r: 22,
        emoji: Math.random() < 0.6 ? '⭐' : '💖',
        phase: Math.random() * Math.PI * 2,
      });
    };
    for (let i = 0; i < 4; i++) spawnGoodie();

    const addBurst = (x: number, y: number, color: string, count = 10) => {
      for (let i = 0; i < count; i++) {
        const ang = (Math.PI * 2 * i) / count + Math.random() * 0.4;
        const spd = 70 + Math.random() * 140;
        bursts.push({
          x,
          y,
          vx: Math.cos(ang) * spd,
          vy: Math.sin(ang) * spd,
          life: 1,
          color,
        });
      }
    };

    const keys = { left: false, right: false };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'ArrowLeft' || e.key === 'a') keys.left = true;
      if (e.key === 'ArrowRight' || e.key === 'd') keys.right = true;
    };
    const onKeyUp = (e: KeyboardEvent) => {
      if (e.key === 'ArrowLeft' || e.key === 'a') keys.left = false;
      if (e.key === 'ArrowRight' || e.key === 'd') keys.right = false;
    };

    const updatePointer = (clientX: number) => {
      const rect = canvas.getBoundingClientRect();
      cat.targetX = Math.max(cat.radius, Math.min(width - cat.radius, clientX - rect.left));
    };

    const onPointerDown = (e: PointerEvent) => {
      updatePointer(e.clientX);
    };
    const onPointerMove = (e: PointerEvent) => {
      if (e.buttons > 0 || e.pointerType === 'touch' || e.pointerType === 'mouse') {
        updatePointer(e.clientX);
      }
    };

    canvas.addEventListener('pointerdown', onPointerDown);
    canvas.addEventListener('pointermove', onPointerMove);
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);

    let rafId = 0;
    let lastTs = performance.now();

    const loop = (now: number) => {
      const dt = Math.min(0.035, (now - lastTs) / 1000);
      lastTs = now;

      // Move cat
      if (keys.left) cat.targetX -= 460 * dt;
      if (keys.right) cat.targetX += 460 * dt;
      cat.targetX = Math.max(cat.radius, Math.min(width - cat.radius, cat.targetX));
      cat.x += (cat.targetX - cat.x) * Math.min(1, dt * 16);
      if (cat.bounceTimer > 0) cat.bounceTimer = Math.max(0, cat.bounceTimer - dt);

      const catY = height - 76;

      // Ball physics (gentle dreamy gravity)
      ball.vy += 430 * dt;
      ball.x += ball.vx * dt;
      ball.y += ball.vy * dt;
      if (ball.squash > 0) ball.squash = Math.max(0, ball.squash - dt * 4);

      if (ball.x - ball.r < 0) {
        ball.x = ball.r;
        ball.vx = Math.abs(ball.vx);
      } else if (ball.x + ball.r > width) {
        ball.x = width - ball.r;
        ball.vx = -Math.abs(ball.vx);
      }
      if (ball.y - ball.r < 0) {
        ball.y = ball.r;
        ball.vy = Math.abs(ball.vy) * 0.7;
      }

      // Collision with Kicia
      const dx = ball.x - cat.x;
      const dy = ball.y - (catY - 6);
      const dist = Math.hypot(dx, dy);
      if (dist < ball.r + cat.radius && ball.vy > 0) {
        const hitOffset = Math.max(-1, Math.min(1, dx / cat.radius));
        ball.vx = hitOffset * 280 + (Math.random() - 0.5) * 30;
        ball.vy = -(460 + Math.min(110, height * 0.14));
        ball.y = catY - 6 - (ball.r + cat.radius) + 2;
        ball.squash = 1;
        cat.bounceTimer = 0.28;
        petSfx.boing();
        addBurst(ball.x, ball.y + ball.r * 0.5, '#FF77C8', 10);
        scoreRef.current += 1;
        setScore(scoreRef.current);
      }

      // Soft respawn if ball hits the fluffy cloud floor
      if (ball.y - ball.r > height + 10) {
        ball.x = width * (0.3 + Math.random() * 0.4);
        ball.y = 48;
        ball.vx = (Math.random() < 0.5 ? -1 : 1) * 120;
        ball.vy = 0;
        addBurst(ball.x, ball.y, '#FDE047', 8);
      }

      // Update goodies
      for (let i = goodies.length - 1; i >= 0; i--) {
        const g = goodies[i];
        g.x += g.vx * dt;
        g.phase += dt * 3;
        if (g.x < 36 || g.x > width - 36) g.vx *= -1;
        const gy = g.y + Math.sin(g.phase) * 8;
        if (Math.hypot(ball.x - g.x, ball.y - gy) < ball.r + g.r) {
          petSfx.starCatch();
          addBurst(g.x, gy, '#FACC15', 14);
          scoreRef.current += 2;
          setScore(scoreRef.current);
          goodies.splice(i, 1);
          spawnGoodie();
        }
      }

      // Update bursts
      for (let i = bursts.length - 1; i >= 0; i--) {
        const p = bursts[i];
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.life -= dt * 2.2;
        if (p.life <= 0) bursts.splice(i, 1);
      }

      // === DRAW ===
      const grad = ctx.createLinearGradient(0, 0, 0, height);
      grad.addColorStop(0, '#2E1065');
      grad.addColorStop(0.55, '#6D28D9');
      grad.addColorStop(1, '#F472B6');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, width, height);

      // Twinkling dream stars
      for (const s of bgStars) {
        const alpha = 0.35 + 0.55 * Math.sin(now * 0.003 + s.tw);
        ctx.fillStyle = `rgba(255, 248, 220, ${alpha})`;
        ctx.beginPath();
        ctx.arc(s.x * width, s.y * height, s.r, 0, Math.PI * 2);
        ctx.fill();
      }

      // Fluffy pastel cloud floor
      ctx.fillStyle = 'rgba(255, 240, 250, 0.25)';
      for (let cx = 0; cx <= width + 80; cx += 75) {
        ctx.beginPath();
        ctx.arc(cx, height - 10, 48, 0, Math.PI * 2);
        ctx.fill();
      }

      // Goodies
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.font = '32px sans-serif';
      for (const g of goodies) {
        const gy = g.y + Math.sin(g.phase) * 8;
        ctx.fillText(g.emoji, g.x, gy);
      }

      // Glowing Pink Ball
      ctx.save();
      ctx.translate(ball.x, ball.y);
      const sx = 1 + ball.squash * 0.24;
      const sy = 1 - ball.squash * 0.2;
      ctx.scale(sx, sy);
      const bGrad = ctx.createRadialGradient(-7, -7, 4, 0, 0, ball.r);
      bGrad.addColorStop(0, '#FFE4F3');
      bGrad.addColorStop(0.45, '#FF5CA8');
      bGrad.addColorStop(1, '#DB2777');
      ctx.fillStyle = bGrad;
      ctx.shadowColor = '#FF5CA8';
      ctx.shadowBlur = 18;
      ctx.beginPath();
      ctx.arc(0, 0, ball.r, 0, Math.PI * 2);
      ctx.fill();
      ctx.shadowBlur = 0;
      ctx.fillStyle = 'rgba(255,255,255,0.65)';
      ctx.beginPath();
      ctx.arc(-8, -8, 6, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      // Kicia sprite
      const sprite = cat.bounceTimer > 0 && kiciaJump.complete ? kiciaJump : kiciaIdle;
      const size = cat.radius * 2.15;
      const jumpLift = cat.bounceTimer > 0 ? Math.sin((cat.bounceTimer / 0.28) * Math.PI) * 22 : 0;
      if (sprite.complete && sprite.naturalWidth > 0) {
        ctx.drawImage(sprite, cat.x - size / 2, catY - size / 2 - jumpLift, size, size);
      }

      // Bursts
      for (const p of bursts) {
        ctx.globalAlpha = Math.max(0, p.life);
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.arc(p.x, p.y, 5 * p.life, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;

      rafId = requestAnimationFrame(loop);
    };

    rafId = requestAnimationFrame(loop);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
      canvas.removeEventListener('pointerdown', onPointerDown);
      canvas.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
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
        <div className="flex items-center gap-2 bg-plum-900/90 border-2 border-candy-pink/70 rounded-2xl px-4 py-1.5 shadow-lg">
          <span className="text-2xl">🩷</span>
          <Star className="w-5 h-5 fill-candy-gold text-candy-gold" />
          <span className="text-xl font-black text-white">{score}</span>
        </div>
        <div className="w-11" />
      </div>

      <div className="relative flex-1 min-h-0 rounded-[2rem] overflow-hidden border-4 border-candy-pink/70 shadow-2xl touch-none select-none">
        <canvas ref={canvasRef} className="w-full h-full block" />
      </div>
    </div>
  );
};
