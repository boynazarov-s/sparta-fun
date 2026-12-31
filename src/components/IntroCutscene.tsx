import React, { useEffect, useRef, useState } from 'react';
import { FastForward } from 'lucide-react';
import { playClick } from '../lib/audio';

export type IntroCutsceneMode = 'intro' | 'defeat';

export interface IntroCutsceneProps {
  active: boolean;
  mode?: IntroCutsceneMode;
  eyebrow: string;
  title: string;
  subtitle: string;
  defeatReason?: string;
  skipLabel: string;
  onComplete: () => void;
}

const INTRO_DURATION_MS = 4200;
const DEFEAT_DURATION_MS = 3200;

export const IntroCutscene: React.FC<IntroCutsceneProps> = ({
  active,
  mode = 'intro',
  eyebrow,
  title,
  subtitle,
  defeatReason,
  skipLabel,
  onComplete,
}) => {
  const isDefeat = mode === 'defeat';
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const onCompleteRef = useRef(onComplete);
  onCompleteRef.current = onComplete;
  const finishRef = useRef<((delayMs?: number) => void) | null>(null);
  const [progress, setProgress] = useState(0);
  const [fading, setFading] = useState(false);

  useEffect(() => {
    if (!active) {
      setProgress(0);
      setFading(false);
      return;
    }

    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const W = 320;
    const H = 180;
    canvas.width = W;
    canvas.height = H;
    ctx.imageSmoothingEnabled = false;

    const durationMs = isDefeat ? DEFEAT_DURATION_MS : INTRO_DURATION_MS;

    const embers = Array.from({ length: 26 }, (_, i) => ({
      x: (i * 41) % W,
      y: (i * 29) % H,
      vx: -0.25 - (i % 3) * 0.14,
      vy: -0.18 - (i % 4) * 0.08,
      size: i % 5 === 0 ? 2 : 1,
      bright: i % 3 === 0,
    }));

    const ash = Array.from({ length: 30 }, (_, i) => ({
      x: (i * 37) % W,
      y: (i * 23) % H,
      vx: -0.22 - (i % 3) * 0.1,
      vy: 0.28 + (i % 4) * 0.1,
      size: i % 5 === 0 ? 2 : 1,
      warm: i % 4 === 0,
    }));

    const startTime = performance.now();
    let rafId = 0;
    let finished = false;
    let timeoutId: number | null = null;

    const finish = (delayMs = 240) => {
      if (finished) return;
      finished = true;
      setFading(true);
      timeoutId = window.setTimeout(() => {
        timeoutId = null;
        onCompleteRef.current();
      }, delayMs);
    };

    finishRef.current = finish;

    const drawRect = (x: number, y: number, w: number, h: number, color: string) => {
      ctx.fillStyle = color;
      ctx.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h));
    };

    const drawIntroFrame = (elapsed: number, t: number) => {
      // Sky gradient bands (dark crimson night over Thermopylae)
      drawRect(0, 0, W, 38, '#12080A');
      drawRect(0, 38, W, 34, '#240E11');
      drawRect(0, 72, W, 30, '#3F1416');
      drawRect(0, 102, W, 30, '#621B1B');
      drawRect(0, 132, W, 48, '#140B0A');

      // Blood Moon with subtle glow halo
      const moonX = 224;
      const moonY = 58;
      drawRect(moonX - 30, moonY - 30, 60, 60, 'rgba(198,66,52,0.14)');
      drawRect(moonX - 24, moonY - 24, 48, 48, 'rgba(220,90,64,0.2)');
      ctx.fillStyle = '#E8C9A0';
      ctx.beginPath();
      ctx.arc(moonX, moonY, 19, 0, Math.PI * 2);
      ctx.fill();
      // Subtle moon craters
      drawRect(moonX - 8, moonY - 6, 5, 4, '#C8A27A');
      drawRect(moonX + 4, moonY + 3, 6, 5, '#C8A27A');
      drawRect(moonX - 3, moonY + 9, 4, 3, '#B8916A');

      // Parallax distant mountains
      const camDrift = t * 14;
      ctx.fillStyle = '#1E0D0F';
      ctx.beginPath();
      ctx.moveTo(0, 128);
      ctx.lineTo(0, 96);
      ctx.lineTo(48 - camDrift * 0.3, 68);
      ctx.lineTo(98 - camDrift * 0.3, 102);
      ctx.lineTo(154 - camDrift * 0.3, 62);
      ctx.lineTo(208 - camDrift * 0.3, 98);
      ctx.lineTo(272 - camDrift * 0.3, 74);
      ctx.lineTo(320, 92);
      ctx.lineTo(320, 128);
      ctx.closePath();
      ctx.fill();

      // Closer ridge silhouette
      ctx.fillStyle = '#150A0A';
      ctx.beginPath();
      ctx.moveTo(0, 136);
      ctx.lineTo(0, 114);
      ctx.lineTo(66 - camDrift * 0.6, 88);
      ctx.lineTo(118 - camDrift * 0.6, 118);
      ctx.lineTo(186 - camDrift * 0.6, 94);
      ctx.lineTo(246 - camDrift * 0.6, 120);
      ctx.lineTo(320, 104);
      ctx.lineTo(320, 136);
      ctx.closePath();
      ctx.fill();

      // Ground cliff ledge
      drawRect(0, 128, 250, 52, '#221412');
      drawRect(0, 128, 248, 3, '#6B4E37');
      drawRect(0, 131, 246, 3, '#3E2B20');
      // Jagged cliff edge drop into the abyss
      drawRect(244, 132, 6, 48, '#1A0F0E');
      drawRect(238, 146, 6, 34, '#140B0A');
      drawRect(250, 128, 70, 52, '#0A0505');
      // Stone tiles
      for (let sx = 8; sx < 236; sx += 22) {
        drawRect(sx, 136, 16, 4, '#2E1C18');
        drawRect(sx + 6, 145, 14, 4, '#1B100E');
      }

      // Burning bronze brazier near cliff
      const bx = 212;
      const by = 112;
      drawRect(bx + 2, by + 6, 8, 10, '#3A2A1E');
      drawRect(bx, by + 4, 12, 4, '#8A6332');
      const flicker = Math.sin(elapsed * 0.018) * 2;
      drawRect(bx + 2, by - 4 - flicker, 8, 8 + flicker, '#DC3426');
      drawRect(bx + 4, by - 1 - flicker * 0.6, 4, 5, '#F0CA78');
      drawRect(bx - 16, by - 20, 44, 40, 'rgba(240,140,60,0.12)');

      // Drifting embers
      for (const e of embers) {
        e.x = (e.x + e.vx + W) % W;
        e.y = (e.y + e.vy + H) % H;
        drawRect(e.x, e.y, e.size, e.size, e.bright ? '#F0CA78' : '#C9412D');
      }

      // Fallen enemy spear stuck in ground as storytelling prop
      drawRect(190, 118, 2, 12, '#6A5647');
      drawRect(189, 115, 4, 3, '#A99C8E');

      // Hero walking back onto the cliff (0..0.68 walk, 0.68..1.0 heroic stance + shield raise)
      const walkProgress = Math.min(1, t / 0.68);
      const easedWalk = 1 - Math.pow(1 - walkProgress, 2.2);
      const heroX = -26 + easedWalk * 162;
      const heroY = 90;
      const walking = t < 0.68;
      const bob = walking ? Math.abs(Math.sin(elapsed * 0.015)) * 2.5 : 0;
      const step = walking ? Math.sin(elapsed * 0.015) * 4 : 0;
      const poseLift = t >= 0.72 ? Math.min(1, (t - 0.72) / 0.14) : 0;

      // Ground shadow
      drawRect(heroX - 6, 127, 28, 3, 'rgba(0,0,0,0.45)');

      // Flowing crimson cape
      const capeWave = Math.sin(elapsed * 0.014) * 3;
      ctx.fillStyle = '#8F1B1B';
      ctx.beginPath();
      ctx.moveTo(heroX + 2, heroY + 12 - bob);
      ctx.lineTo(heroX - 18 - (walking ? 5 : 2), heroY + 34 + capeWave * 0.4);
      ctx.lineTo(heroX - 6, heroY + 36 - capeWave * 0.3);
      ctx.lineTo(heroX + 10, heroY + 26 - bob);
      ctx.closePath();
      ctx.fill();
      // Cape bright highlight edge
      drawRect(heroX - 12, heroY + 24, 5, 8, '#B82924');

      // Legs & bronze greaves
      drawRect(heroX + 4 + step, heroY + 27 - bob * 0.3, 5, 11, '#4E3728');
      drawRect(heroX + 4 + step, heroY + 33 - bob * 0.3, 5, 5, '#C69244');
      drawRect(heroX + 11 - step, heroY + 27 - bob * 0.3, 5, 11, '#3D2B20');
      drawRect(heroX + 11 - step, heroY + 33 - bob * 0.3, 5, 5, '#A97834');

      // Torso cuirass
      drawRect(heroX + 2, heroY + 11 - bob, 16, 16, '#B8843B');
      drawRect(heroX + 4, heroY + 13 - bob, 12, 10, '#D9AA5C');
      // Belt & tunic skirt
      drawRect(heroX + 2, heroY + 24 - bob, 16, 4, '#6E1414');

      // Helmet + crimson crest plume
      drawRect(heroX + 3, heroY - 1 - bob, 14, 12, '#C69244');
      drawRect(heroX + 5, heroY + 2 - bob, 10, 7, '#E8C57B');
      // Dark eye slit
      drawRect(heroX + 10, heroY + 4 - bob, 6, 2, '#0E0908');
      // Crest plume
      drawRect(heroX + 1, heroY - 6 - bob, 13, 5, '#DC3426');
      drawRect(heroX - 4, heroY - 4 - bob, 6, 5, '#8F1B1B');

      // Raised blade (gleams as hero arrives)
      const bladeX = heroX + 19;
      const bladeY = heroY + 8 - bob - poseLift * 14;
      drawRect(bladeX, bladeY, 3, 18, '#D7D2CB');
      drawRect(bladeX + 1, bladeY - 2, 1, 3, '#FFFFFF');
      drawRect(bladeX - 2, bladeY + 16, 7, 3, '#C69244');

      // Round bronze hoplon shield
      const shieldX = heroX + 1 + poseLift * 2;
      const shieldY = heroY + 13 - bob - poseLift * 2;
      ctx.fillStyle = '#9F6E2C';
      ctx.beginPath();
      ctx.arc(shieldX + 7, shieldY + 8, 9, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#C93828';
      ctx.beginPath();
      ctx.arc(shieldX + 7, shieldY + 8, 6, 0, Math.PI * 2);
      ctx.fill();
      drawRect(shieldX + 6, shieldY + 5, 2, 6, '#F0CA78');

      // Subtle dust puffs behind walking feet
      if (walking) {
        const dustOffset = (elapsed * 0.04) % 10;
        drawRect(heroX - dustOffset, 125, 3, 3, 'rgba(180,150,120,0.45)');
        drawRect(heroX - dustOffset - 7, 123, 2, 2, 'rgba(160,130,100,0.35)');
      }

      // Dramatic bronze-crimson gleam burst when hero stops & raises sword
      if (t >= 0.72 && t <= 0.94) {
        const burst = (t - 0.72) / 0.22;
        const alpha = (1 - burst) * 0.55;
        ctx.strokeStyle = `rgba(240,202,120,${alpha.toFixed(3)})`;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(bladeX + 1, bladeY, 6 + burst * 28, 0, Math.PI * 2);
        ctx.stroke();
      }
    };

    const drawDefeatFrame = (elapsed: number, t: number) => {
      // Darkening crimson dusk sky
      drawRect(0, 0, W, 42, '#0B0607');
      drawRect(0, 42, W, 38, '#1A0B0D');
      drawRect(0, 80, W, 36, '#321011');
      drawRect(0, 116, W, 16, '#481414');
      drawRect(0, 132, W, 48, '#0E0807');

      // Dimming blood moon
      const moonX = 160;
      const moonY = 58;
      drawRect(moonX - 28, moonY - 28, 56, 56, 'rgba(180,36,28,0.12)');
      ctx.fillStyle = '#C96D56';
      ctx.beginPath();
      ctx.arc(moonX, moonY, 18, 0, Math.PI * 2);
      ctx.fill();
      drawRect(moonX - 6, moonY - 5, 5, 4, '#9E4B39');
      drawRect(moonX + 4, moonY + 4, 6, 4, '#8A3E2F');

      // Distant mountains
      ctx.fillStyle = '#14090A';
      ctx.beginPath();
      ctx.moveTo(0, 132);
      ctx.lineTo(0, 98);
      ctx.lineTo(62, 72);
      ctx.lineTo(118, 102);
      ctx.lineTo(188, 70);
      ctx.lineTo(256, 98);
      ctx.lineTo(320, 78);
      ctx.lineTo(320, 132);
      ctx.closePath();
      ctx.fill();

      // Cliff ground
      drawRect(0, 128, W, 52, '#1D1210');
      drawRect(0, 128, W, 3, '#52392A');
      for (let sx = 10; sx < W; sx += 26) {
        drawRect(sx, 136, 18, 4, '#261714');
      }

      // Collapse timeline: 0..0.42 hero kneels & falls, 0.42..1.0 resting with blade upright
      const fallT = Math.min(1, t / 0.42);
      const easeFall = 1 - Math.pow(1 - fallT, 2);
      const heroX = 148;
      const dropY = easeFall * 22;

      // Ground shadow & subtle crimson pool
      drawRect(heroX - 24, 126, 62, 4, 'rgba(0,0,0,0.55)');
      if (t > 0.25) {
        const poolW = Math.min(48, (t - 0.25) * 85);
        drawRect(heroX - poolW * 0.45, 129, poolW, 2, '#6E1414');
      }

      // Fallen sword planted firmly into the stone beside him
      const swordX = heroX + 26;
      const swordTilt = Math.min(1, t * 1.9);
      const swordTopY = 92 + swordTilt * 8;
      drawRect(swordX, swordTopY, 3, 28, '#B8B0A6');
      drawRect(swordX - 3, swordTopY + 1, 9, 3, '#9E7334');
      drawRect(swordX, swordTopY - 4, 3, 5, '#5E4229');

      // Crimson cape settling heavily to the left
      const capeWave = Math.sin(elapsed * 0.008) * (2 - easeFall * 1.2);
      ctx.fillStyle = '#731616';
      ctx.beginPath();
      ctx.moveTo(heroX - 2, 102 + dropY);
      ctx.lineTo(heroX - 30, 126 + capeWave * 0.25);
      ctx.lineTo(heroX - 4, 128);
      ctx.lineTo(heroX + 10, 114 + dropY * 0.6);
      ctx.closePath();
      ctx.fill();

      // Fallen body / cuirass
      drawRect(heroX - 6, 104 + dropY, 18, 12, '#8E642C');
      drawRect(heroX - 4, 106 + dropY, 14, 8, '#B0803C');
      // Legs resting
      drawRect(heroX - 18, 118 + dropY * 0.4, 14, 6, '#3D2B20');
      drawRect(heroX - 10, 121 + dropY * 0.3, 8, 4, '#9E7232');

      // Helmet bowing downward
      const helmY = 92 + dropY * 1.05;
      drawRect(heroX - 2, helmY, 12, 11, '#A67834');
      drawRect(heroX + 4, helmY + 4, 6, 2, '#0A0606');
      drawRect(heroX - 5, helmY - 3, 12, 4, '#9E1F1F');

      // Cracked bronze shield tumbling into dust on the right
      const shieldSlide = Math.min(1, t / 0.55);
      const sx = heroX + 10 + shieldSlide * 26;
      const sy = 122;
      ctx.fillStyle = '#7A5422';
      ctx.beginPath();
      ctx.ellipse(sx, sy + 4, 10, 5, 0.12, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#8F241D';
      ctx.beginPath();
      ctx.ellipse(sx, sy + 3.5, 7, 3.2, 0.12, 0, Math.PI * 2);
      ctx.fill();
      // Crack line across shield
      drawRect(sx - 2, sy + 1, 2, 5, '#0C0707');

      // Falling ash & cooling embers
      for (const a of ash) {
        a.x = (a.x + a.vx + W) % W;
        a.y = (a.y + a.vy + H) % H;
        drawRect(a.x, a.y, a.size, a.size, a.warm ? '#C9412D' : '#6A5B56');
      }

      // Brief crimson flash on initial blow (0..0.18)
      if (t < 0.18) {
        const flashAlpha = (1 - t / 0.18) * 0.42;
        drawRect(0, 0, W, H, `rgba(180,24,24,${flashAlpha.toFixed(3)})`);
      }
    };

    const tick = (now: number) => {
      const elapsed = now - startTime;
      const t = Math.min(1, elapsed / durationMs);
      setProgress(t);

      if (isDefeat) {
        drawDefeatFrame(elapsed, t);
      } else {
        drawIntroFrame(elapsed, t);
      }

      // Subtle vignette & letterbox cinema bars
      drawRect(0, 0, W, 16, '#090606');
      drawRect(0, H - 16, W, 16, '#090606');

      if (elapsed < durationMs && !finished) {
        rafId = requestAnimationFrame(tick);
      } else {
        finish();
      }
    };

    rafId = requestAnimationFrame(tick);

    const onKey = (e: KeyboardEvent) => {
      if (e.code === 'Space' || e.code === 'Enter' || e.code === 'Escape') {
        e.preventDefault();
        playClick();
        finish();
      }
    };
    window.addEventListener('keydown', onKey);

    return () => {
      finishRef.current = null;
      if (timeoutId !== null) window.clearTimeout(timeoutId);
      window.removeEventListener('keydown', onKey);
      cancelAnimationFrame(rafId);
    };
  }, [active, isDefeat]);

  if (!active) return null;

  const captionEyebrow = isDefeat ? (defeatReason ?? eyebrow) : eyebrow;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={title}
      onClick={() => {
        playClick();
        finishRef.current?.(200);
      }}
      className={`fixed inset-0 z-50 flex cursor-pointer items-center justify-center bg-[#090606]/95 p-4 transition-opacity duration-200 ${
        fading ? 'opacity-0' : 'opacity-100'
      }`}
    >
      <div
        className={`pixel-panel relative w-full max-w-[780px] overflow-hidden bg-basalt shadow-2xl ${
          isDefeat ? 'border-crimson/70' : 'border-bronze/70'
        }`}
      >
        <div
          className={`relative aspect-video w-full overflow-hidden ${
            isDefeat ? 'bg-[#0B0607]' : 'bg-[#12080A]'
          }`}
        >
          <canvas
            ref={canvasRef}
            className="pixel-canvas block h-full w-full"
          />
          <div className="pixel-scanlines pointer-events-none absolute inset-0 opacity-30" />

          {/* Cinematic caption bar */}
          <div className="pointer-events-none absolute inset-x-0 bottom-4 px-5 text-center sm:bottom-7">
            <p
              className={`font-mono text-[10px] font-bold tracking-[0.28em] uppercase sm:text-xs ${
                isDefeat ? 'text-crimson-bright/90' : 'text-bronze-light'
              }`}
            >
              {captionEyebrow}
            </p>
            <h2
              className={`mt-1 font-display text-2xl font-bold tracking-wider drop-shadow-[0_2px_0_#090606] sm:text-4xl ${
                isDefeat ? 'text-crimson-bright' : 'text-parchment'
              }`}
            >
              {title}
            </h2>
            <p
              className={`mt-1 text-xs font-medium sm:text-sm ${
                isDefeat ? 'text-parchment/85' : 'text-moon/90'
              }`}
            >
              {subtitle}
            </p>
          </div>

          {/* Skip button */}
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              playClick();
              finishRef.current?.(180);
            }}
            className={`pixel-btn absolute right-3 top-3 inline-flex cursor-pointer items-center gap-1.5 bg-basalt/90 px-3 py-1.5 font-display text-xs font-bold tracking-wide hover:bg-crimson hover:text-parchment ${
              isDefeat ? 'text-ash' : 'text-bronze-light'
            }`}
          >
            <span>{skipLabel}</span>
            <FastForward className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
        </div>

        {/* Thin bottom timeline bar */}
        <div className="h-1.5 w-full bg-[#120A09]">
          <div
            className={`h-full origin-left bg-gradient-to-r ${
              isDefeat
                ? 'from-[#5A1212] via-crimson-bright to-ash'
                : 'from-crimson via-crimson-bright to-bronze-light'
            }`}
            style={{ transform: `scaleX(${progress})` }}
          />
        </div>
      </div>
    </div>
  );
};
