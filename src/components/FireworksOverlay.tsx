import React, { useEffect, useRef } from 'react';
import { Trophy } from 'lucide-react';

interface FireworksOverlayProps {
  activeKey: number;
  title: string;
  congratsTitle: string;
  congratsSubtitle: string;
  onDone: () => void;
}

interface Spark {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  color: string;
  size: number;
}

const COLORS = ['#F0CA78', '#DC3426', '#FFF3C4', '#C69244', '#EFE6D6', '#FF6B4A'];

export const FireworksOverlay: React.FC<FireworksOverlayProps> = ({
  activeKey,
  title,
  congratsTitle,
  congratsSubtitle,
  onDone,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    if (activeKey <= 0) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const resize = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };
    resize();
    window.addEventListener('resize', resize);

    const sparks: Spark[] = [];
    const spawnBurst = (cx: number, cy: number, count: number) => {
      const baseColor = COLORS[Math.floor(Math.random() * COLORS.length)];
      for (let i = 0; i < count; i++) {
        const ang = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.25;
        const speed = 75 + Math.random() * 190;
        sparks.push({
          x: cx,
          y: cy,
          vx: Math.cos(ang) * speed,
          vy: Math.sin(ang) * speed - 35,
          life: 0,
          maxLife: 0.9 + Math.random() * 0.65,
          color: i % 3 === 0 ? '#FFF3C4' : baseColor,
          size: Math.random() > 0.5 ? 5 : 4,
        });
      }
    };

    const w = canvas.width;
    const h = canvas.height;
    spawnBurst(w * 0.26, h * 0.28, 30);
    spawnBurst(w * 0.74, h * 0.26, 30);
    spawnBurst(w * 0.5, h * 0.19, 34);

    const t1 = window.setTimeout(() => spawnBurst(canvas.width * 0.34, canvas.height * 0.34, 28), 520);
    const t2 = window.setTimeout(() => spawnBurst(canvas.width * 0.66, canvas.height * 0.32, 28), 880);
    const t3 = window.setTimeout(() => spawnBurst(canvas.width * 0.5, canvas.height * 0.24, 34), 1320);

    let rafId = 0;
    let last = performance.now();
    const start = last;

    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      for (let i = sparks.length - 1; i >= 0; i--) {
        const s = sparks[i];
        s.life += dt;
        if (s.life >= s.maxLife) {
          sparks.splice(i, 1);
          continue;
        }
        s.vy += 170 * dt;
        s.x += s.vx * dt;
        s.y += s.vy * dt;
        const alpha = Math.max(0, 1 - s.life / s.maxLife);
        ctx.globalAlpha = alpha;
        ctx.fillStyle = s.color;
        ctx.fillRect(Math.round(s.x), Math.round(s.y), s.size, s.size);
      }
      ctx.globalAlpha = 1;

      if (now - start < 3600) {
        rafId = requestAnimationFrame(tick);
      } else {
        onDone();
      }
    };

    rafId = requestAnimationFrame(tick);

    return () => {
      window.removeEventListener('resize', resize);
      window.clearTimeout(t1);
      window.clearTimeout(t2);
      window.clearTimeout(t3);
      cancelAnimationFrame(rafId);
    };
  }, [activeKey, onDone]);

  if (activeKey <= 0) return null;

  return (
    <div className="pointer-events-none fixed inset-0 z-50">
      <canvas ref={canvasRef} className="pixel-canvas h-full w-full" />
      <div className="troll-banner-pop fixed left-1/2 top-24 z-50 w-[min(92vw,420px)] -translate-x-1/2">
        <div className="pixel-panel border-bronze bg-basalt/95 px-6 py-4 text-center shadow-2xl">
          <div className="mb-1 flex items-center justify-center gap-2 text-bronze-light">
            <Trophy className="h-5 w-5" aria-hidden="true" />
            <span className="font-display text-sm font-bold tracking-wider uppercase">
              {congratsTitle}
            </span>
          </div>
          <p className="font-display text-lg font-bold tracking-wide text-parchment sm:text-xl">
            {congratsSubtitle}
          </p>
          <p className="mt-1 font-display text-base font-bold tracking-wider text-bronze-light">
            «{title}»
          </p>
        </div>
      </div>
    </div>
  );
};
