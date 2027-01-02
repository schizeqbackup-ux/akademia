import React, { useEffect, useRef, useState } from 'react';
import { ArrowLeft, Star } from 'lucide-react';
import { GameButton } from '../../../shared/components/GameButton';
import { petSfx } from '../petSounds';

interface DreamBowlingGameProps {
  onExit: (starsEarned: number) => void;
}

interface Pin {
  x: number;
  y: number;
  vx: number;
  vy: number;
  angle: number;
  vAngle: number;
  fallen: boolean;
  color: string;
}

interface Confetti {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  color: string;
}

const PIN_COLORS = ['#FF5CA8', '#38BDF8', '#FACC15', '#34D399', '#A855F7', '#FB923C'];

export const DreamBowlingGame: React.FC<DreamBowlingGameProps> = ({ onExit }) => {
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

    let pins: Pin[] = [];
    const confetti: Confetti[] = [];

    const setupPins = () => {
      pins = [];
      const cx = width / 2;
      const topY = height * 0.16;
      const gapX = Math.min(54, width * 0.1);
      const gapY = 44;
      // 3-2-1 triangle pointing toward Kicia
      const rows = [
        { y: topY, offsets: [-1, 0, 1] },
        { y: topY + gapY, offsets: [-0.5, 0.5] },
        { y: topY + gapY * 2, offsets: [0] },
      ];
      let idx = 0;
      for (const row of rows) {
        for (const off of row.offsets) {
          pins.push({
            x: cx + off * gapX,
            y: row.y,
            vx: 0,
            vy: 0,
            angle: 0,
            vAngle: 0,
            fallen: false,
            color: PIN_COLORS[idx++ % PIN_COLORS.length],
          });
        }
      }
    };

    const ball = {
      x: width / 2,
      y: height - 115,
      vx: 0,
      vy: 0,
      r: 22,
      rolling: false,
      aimAngle: 0,
      resetTimer: 0,
    };

    setupPins();

    const burstConfetti = (x: number, y: number, count = 18) => {
      for (let i = 0; i < count; i++) {
        const ang = Math.random() * Math.PI * 2;
        const spd = 80 + Math.random() * 190;
        confetti.push({
          x,
          y,
          vx: Math.cos(ang) * spd,
          vy: Math.sin(ang) * spd - 60,
          life: 1.2,
          color: PIN_COLORS[i % PIN_COLORS.length],
        });
      }
    };

    const resetBall = () => {
      ball.x = width / 2;
      ball.y = height - 115;
      ball.vx = 0;
      ball.vy = 0;
      ball.rolling = false;
      ball.resetTimer = 0;
      if (pins.every((p) => p.fallen)) {
        setupPins();
      }
    };

    const aimAt = (clientX: number, clientY: number) => {
      if (ball.rolling) return;
      const rect = canvas.getBoundingClientRect();
      const px = clientX - rect.left;
      const py = clientY - rect.top;
      const dx = px - ball.x;
      const dy = Math.min(-40, py - ball.y);
      ball.aimAngle = Math.max(-0.55, Math.min(0.55, Math.atan2(dx, -dy)));
    };

    const launchBall = () => {
      if (ball.rolling) return;
      const speed = Math.max(540, height * 1.05);
      ball.vx = Math.sin(ball.aimAngle) * speed;
      ball.vy = -Math.cos(ball.aimAngle) * speed;
      ball.rolling = true;
      petSfx.boing();
    };

    const onPointerMove = (e: PointerEvent) => aimAt(e.clientX, e.clientY);
    const onPointerDown = (e: PointerEvent) => {
      aimAt(e.clientX, e.clientY);
    };
    const onPointerUp = (e: PointerEvent) => {
      aimAt(e.clientX, e.clientY);
      launchBall();
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'ArrowLeft') ball.aimAngle = Math.max(-0.55, ball.aimAngle - 0.08);
      if (e.key === 'ArrowRight') ball.aimAngle = Math.min(0.55, ball.aimAngle + 0.08);
      if (e.key === ' ' || e.key === 'Enter') {
        e.preventDefault();
        launchBall();
      }
    };

    canvas.addEventListener('pointermove', onPointerMove);
    canvas.addEventListener('pointerdown', onPointerDown);
    canvas.addEventListener('pointerup', onPointerUp);
    window.addEventListener('keydown', onKeyDown);

    let rafId = 0;
    let lastTs = performance.now();

    const loop = (now: number) => {
      const dt = Math.min(0.035, (now - lastTs) / 1000);
      lastTs = now;

      const laneW = Math.min(340, width * 0.78);
      const laneLeft = (width - laneW) / 2;
      const laneRight = laneLeft + laneW;

      if (!ball.rolling) {
        ball.x = width / 2;
        ball.y = height - 115;
      } else {
        ball.x += ball.vx * dt;
        ball.y += ball.vy * dt;

        // Gentle bumper rails (kid-friendly!)
        if (ball.x - ball.r < laneLeft) {
          ball.x = laneLeft + ball.r;
          ball.vx = Math.abs(ball.vx) * 0.8;
        } else if (ball.x + ball.r > laneRight) {
          ball.x = laneRight - ball.r;
          ball.vx = -Math.abs(ball.vx) * 0.8;
        }

        // Collisions with pins
        for (const pin of pins) {
          const dx = pin.x - ball.x;
          const dy = pin.y - ball.y;
          const d = Math.hypot(dx, dy);
          if (d < ball.r + 17) {
            const nx = dx / (d || 1);
            const ny = dy / (d || 1);
            pin.vx += nx * 360 + ball.vx * 0.35;
            pin.vy += ny * 360 + ball.vy * 0.35;
            pin.vAngle = (Math.random() < 0.5 ? -1 : 1) * (6 + Math.random() * 6);
            if (!pin.fallen) {
              pin.fallen = true;
              petSfx.pinHit();
              scoreRef.current += 1;
              setScore(scoreRef.current);
              burstConfetti(pin.x, pin.y, 8);
            }
          }
        }

        // Pin-to-pin chain reaction
        for (let i = 0; i < pins.length; i++) {
          for (let j = i + 1; j < pins.length; j++) {
            const a = pins[i];
            const b = pins[j];
            if (!a.fallen && !b.fallen) continue;
            const dx = b.x - a.x;
            const dy = b.y - a.y;
            const d = Math.hypot(dx, dy);
            if (d < 30 && d > 0.1) {
              const nx = dx / d;
              const ny = dy / d;
              if (a.fallen && !b.fallen) {
                b.fallen = true;
                b.vx = nx * 240;
                b.vy = ny * 240;
                b.vAngle = (Math.random() < 0.5 ? -1 : 1) * 7;
                petSfx.pinHit();
                scoreRef.current += 1;
                setScore(scoreRef.current);
                burstConfetti(b.x, b.y, 8);
              } else if (b.fallen && !a.fallen) {
                a.fallen = true;
                a.vx = -nx * 240;
                a.vy = -ny * 240;
                a.vAngle = (Math.random() < 0.5 ? -1 : 1) * 7;
                petSfx.pinHit();
                scoreRef.current += 1;
                setScore(scoreRef.current);
                burstConfetti(a.x, a.y, 8);
              }
            }
          }
        }

        if (ball.y < -40) {
          ball.resetTimer += dt;
          if (ball.resetTimer > 0.65) {
            if (pins.every((p) => p.fallen)) {
              petSfx.starCatch();
              burstConfetti(width / 2, height * 0.25, 28);
            }
            resetBall();
          }
        }
      }

      // Move fallen pins
      for (const pin of pins) {
        if (pin.fallen) {
          pin.x += pin.vx * dt;
          pin.y += pin.vy * dt;
          pin.vx *= 0.94;
          pin.vy *= 0.94;
          pin.angle += pin.vAngle * dt;
          pin.vAngle *= 0.95;
        }
      }

      // Update confetti
      for (let i = confetti.length - 1; i >= 0; i--) {
        const c = confetti[i];
        c.x += c.vx * dt;
        c.y += c.vy * dt;
        c.vy += 220 * dt;
        c.life -= dt * 1.4;
        if (c.life <= 0) confetti.splice(i, 1);
      }

      // === DRAW ===
      const bg = ctx.createLinearGradient(0, 0, 0, height);
      bg.addColorStop(0, '#1E1B4B');
      bg.addColorStop(1, '#4C1D95');
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, width, height);

      // Dream bowling lane
      const laneGrad = ctx.createLinearGradient(0, 0, 0, height);
      laneGrad.addColorStop(0, '#FDE68A');
      laneGrad.addColorStop(1, '#FBCFE8');
      ctx.fillStyle = laneGrad;
      ctx.fillRect(laneLeft, 18, laneW, height - 36);

      // Glowing neon side rails
      ctx.fillStyle = '#F472B6';
      ctx.fillRect(laneLeft - 10, 18, 10, height - 36);
      ctx.fillRect(laneRight, 18, 10, height - 36);

      // Aim guide line when ready
      if (!ball.rolling) {
        ctx.save();
        ctx.strokeStyle = 'rgba(219, 39, 119, 0.7)';
        ctx.lineWidth = 4;
        ctx.setLineDash([10, 10]);
        ctx.beginPath();
        ctx.moveTo(ball.x, ball.y);
        ctx.lineTo(
          ball.x + Math.sin(ball.aimAngle) * (height * 0.65),
          ball.y - Math.cos(ball.aimAngle) * (height * 0.65)
        );
        ctx.stroke();
        ctx.restore();
      }

      // Draw pins
      for (const pin of pins) {
        ctx.save();
        ctx.translate(pin.x, pin.y);
        ctx.rotate(pin.angle);
        ctx.globalAlpha = pin.fallen ? 0.75 : 1;
        // Pin body
        ctx.fillStyle = '#FFFFFF';
        ctx.strokeStyle = pin.color;
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.ellipse(0, 4, 12, 18, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        // Pin stripe
        ctx.fillStyle = pin.color;
        ctx.fillRect(-9, -4, 18, 5);
        // Pin head
        ctx.fillStyle = '#FFFFFF';
        ctx.beginPath();
        ctx.arc(0, -14, 7.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.restore();
      }

      // Draw pink bowling ball
      const bGrad = ctx.createRadialGradient(
        ball.x - 6,
        ball.y - 6,
        3,
        ball.x,
        ball.y,
        ball.r
      );
      bGrad.addColorStop(0, '#FFE4F3');
      bGrad.addColorStop(0.5, '#FF5CA8');
      bGrad.addColorStop(1, '#BE185D');
      ctx.fillStyle = bGrad;
      ctx.beginPath();
      ctx.arc(ball.x, ball.y, ball.r, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#831843';
      ctx.beginPath();
      ctx.arc(ball.x - 5, ball.y - 4, 3, 0, Math.PI * 2);
      ctx.arc(ball.x + 5, ball.y - 4, 3, 0, Math.PI * 2);
      ctx.arc(ball.x, ball.y + 4, 3, 0, Math.PI * 2);
      ctx.fill();

      // Kicia at the bottom of the lane
      const sprite = ball.rolling && kiciaJump.complete ? kiciaJump : kiciaIdle;
      const catSize = 96;
      if (sprite.complete && sprite.naturalWidth > 0) {
        ctx.drawImage(sprite, width / 2 - catSize / 2, height - catSize - 4, catSize, catSize);
      }

      // Confetti
      for (const c of confetti) {
        ctx.globalAlpha = Math.max(0, Math.min(1, c.life));
        ctx.fillStyle = c.color;
        ctx.fillRect(c.x - 4, c.y - 4, 8, 8);
      }
      ctx.globalAlpha = 1;

      rafId = requestAnimationFrame(loop);
    };

    rafId = requestAnimationFrame(loop);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
      canvas.removeEventListener('pointermove', onPointerMove);
      canvas.removeEventListener('pointerdown', onPointerDown);
      canvas.removeEventListener('pointerup', onPointerUp);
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
        <div className="flex items-center gap-2 bg-plum-900/90 border-2 border-candy-gold/70 rounded-2xl px-4 py-1.5 shadow-lg">
          <span className="text-2xl">🎳</span>
          <Star className="w-5 h-5 fill-candy-gold text-candy-gold" />
          <span className="text-xl font-black text-white">{score}</span>
        </div>
        <div className="w-11" />
      </div>

      <div className="relative flex-1 min-h-0 rounded-[2rem] overflow-hidden border-4 border-candy-gold/70 shadow-2xl touch-none select-none cursor-pointer">
        <canvas ref={canvasRef} className="w-full h-full block" />
      </div>
    </div>
  );
};
