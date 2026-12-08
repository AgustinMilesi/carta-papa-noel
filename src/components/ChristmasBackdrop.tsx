import { useEffect, useRef } from 'react';
import { HangingOrnamentsGarland } from './NavidadMotifs';

interface Particle {
  x: number;
  y: number;
  r: number;
  vx: number;
  vy: number;
  alpha: number;
  twinkleSpeed: number;
  phase: number;
  kind: 'snow' | 'gold-glitter' | 'diamond-star' | 'eight-star';
}

interface TrailSpark {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  life: number;
  maxLife: number;
  hue: 'white' | 'gold' | 'mint';
}

export function ChristmasBackdrop() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    let width = (canvas.width = window.innerWidth);
    let height = (canvas.height = window.innerHeight);

    // Extra rich sparkle density ("mucho brillo") while staying silky smooth at 60fps
    const count = prefersReduced ? 55 : Math.min(190, Math.max(105, Math.floor((width * height) / 8600)));
    const particles: Particle[] = [];
    const trails: TrailSpark[] = [];

    for (let i = 0; i < count; i++) {
      const roll = Math.random();
      const kind: Particle['kind'] =
        roll < 0.38
          ? 'snow'
          : roll < 0.7
            ? 'gold-glitter'
            : roll < 0.9
              ? 'diamond-star'
              : 'eight-star';

      particles.push({
        x: Math.random() * width,
        y: Math.random() * height,
        r:
          kind === 'snow'
            ? 1.2 + Math.random() * 2.4
            : kind === 'gold-glitter'
              ? 1.4 + Math.random() * 2.6
              : kind === 'diamond-star'
                ? 4.2 + Math.random() * 5.6
                : 5.5 + Math.random() * 6.5,
        vx: (Math.random() - 0.5) * (kind === 'snow' ? 0.52 : 0.28),
        vy: kind === 'snow' ? 0.42 + Math.random() * 1.05 : 0.08 + Math.random() * 0.34,
        alpha: 0.45 + Math.random() * 0.55,
        twinkleSpeed: 0.025 + Math.random() * 0.055,
        phase: Math.random() * Math.PI * 2,
        kind,
      });
    }

    let lastMouseTime = 0;
    const onPointerMove = (e: PointerEvent) => {
      if (prefersReduced) return;
      const now = performance.now();
      if (now - lastMouseTime < 22) return;
      lastMouseTime = now;
      const hues: TrailSpark['hue'][] = ['white', 'gold', 'gold', 'mint'];
      for (let i = 0; i < 3; i++) {
        trails.push({
          x: e.clientX + (Math.random() - 0.5) * 14,
          y: e.clientY + (Math.random() - 0.5) * 14,
          vx: (Math.random() - 0.5) * 1.35,
          vy: -0.5 - Math.random() * 1.25,
          size: 3 + Math.random() * 4.2,
          life: 0,
          maxLife: 24 + Math.random() * 18,
          hue: hues[Math.floor(Math.random() * hues.length)],
        });
      }
      if (trails.length > 95) {
        trails.splice(0, trails.length - 95);
      }
    };

    const onResize = () => {
      width = canvas.width = window.innerWidth;
      height = canvas.height = window.innerHeight;
    };

    window.addEventListener('resize', onResize);
    window.addEventListener('pointermove', onPointerMove, { passive: true });

    const drawFourPointStar = (x: number, y: number, size: number, fillStyle: string) => {
      ctx.save();
      ctx.fillStyle = fillStyle;
      ctx.beginPath();
      ctx.moveTo(x, y - size);
      ctx.quadraticCurveTo(x + size * 0.14, y - size * 0.14, x + size, y);
      ctx.quadraticCurveTo(x + size * 0.14, y + size * 0.14, x, y + size);
      ctx.quadraticCurveTo(x - size * 0.14, y + size * 0.14, x - size, y);
      ctx.quadraticCurveTo(x - size * 0.14, y - size * 0.14, x, y - size);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    };

    const drawEightPointStar = (x: number, y: number, size: number, alpha: number) => {
      ctx.save();
      ctx.translate(x, y);
      // Warm cream diagonal rays
      ctx.fillStyle = `rgba(245, 225, 164, ${alpha * 0.9})`;
      const diag = size * 0.62;
      ctx.beginPath();
      ctx.moveTo(-diag, -diag);
      ctx.lineTo(0, -size * 0.14);
      ctx.lineTo(diag, -diag);
      ctx.lineTo(size * 0.14, 0);
      ctx.lineTo(diag, diag);
      ctx.lineTo(0, size * 0.14);
      ctx.lineTo(-diag, diag);
      ctx.lineTo(-size * 0.14, 0);
      ctx.closePath();
      ctx.fill();

      // Brilliant white cardinal spikes
      ctx.fillStyle = `rgba(255, 255, 255, ${alpha})`;
      ctx.beginPath();
      ctx.moveTo(0, -size);
      ctx.lineTo(size * 0.11, -size * 0.11);
      ctx.lineTo(size, 0);
      ctx.lineTo(size * 0.11, size * 0.11);
      ctx.lineTo(0, size);
      ctx.lineTo(-size * 0.11, size * 0.11);
      ctx.lineTo(-size, 0);
      ctx.lineTo(-size * 0.11, -size * 0.11);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    };

    let rafId = 0;
    let tick = 0;

    const render = () => {
      tick += 0.013;
      ctx.clearRect(0, 0, width, height);

      for (const p of particles) {
        if (!prefersReduced) {
          p.phase += p.twinkleSpeed;
          p.x += p.vx + Math.sin(tick + p.phase) * 0.24;
          p.y += p.vy;
          if (p.y > height + 18) {
            p.y = -14;
            p.x = Math.random() * width;
          }
          if (p.x < -18) p.x = width + 14;
          if (p.x > width + 18) p.x = -14;
        }

        const twinkle = 0.35 + 0.65 * Math.pow(0.5 + 0.5 * Math.sin(p.phase), 1.6);
        const a = Math.max(0.18, Math.min(1, p.alpha * twinkle));

        if (p.kind === 'snow') {
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
          ctx.fillStyle = `rgba(255, 253, 246, ${a * 0.85})`;
          ctx.fill();
        } else if (p.kind === 'gold-glitter') {
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
          ctx.fillStyle = `rgba(245, 225, 164, ${a})`;
          ctx.shadowColor = 'rgba(255, 236, 170, 0.95)';
          ctx.shadowBlur = 12;
          ctx.fill();
          ctx.shadowBlur = 0;
        } else if (p.kind === 'diamond-star') {
          ctx.shadowColor = 'rgba(255, 245, 210, 0.95)';
          ctx.shadowBlur = 14;
          drawFourPointStar(
            p.x,
            p.y,
            p.r * (0.7 + 0.5 * twinkle),
            `rgba(255, 255, 255, ${a})`
          );
          ctx.shadowBlur = 0;
        } else {
          ctx.shadowColor = 'rgba(245, 225, 164, 0.92)';
          ctx.shadowBlur = 16;
          drawEightPointStar(p.x, p.y, p.r * (0.72 + 0.45 * twinkle), a);
          ctx.shadowBlur = 0;
        }
      }

      // Luminous stardust cursor trail
      for (let i = trails.length - 1; i >= 0; i--) {
        const s = trails[i];
        s.life += 1;
        s.x += s.vx;
        s.y += s.vy;
        const progress = 1 - s.life / s.maxLife;
        if (progress <= 0) {
          trails.splice(i, 1);
          continue;
        }
        const color =
          s.hue === 'white'
            ? `rgba(255, 255, 255, ${progress})`
            : s.hue === 'gold'
              ? `rgba(245, 225, 164, ${progress})`
              : `rgba(148, 240, 206, ${progress * 0.9})`;
        ctx.shadowColor = color;
        ctx.shadowBlur = 10;
        drawFourPointStar(s.x, s.y, s.size * progress, color);
        ctx.shadowBlur = 0;
      }

      rafId = window.requestAnimationFrame(render);
    };

    rafId = window.requestAnimationFrame(render);

    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener('resize', onResize);
      window.removeEventListener('pointermove', onPointerMove);
    };
  }, []);

  return (
    <>
      <canvas ref={canvasRef} className="christmas-canvas" aria-hidden="true" />
      <HangingOrnamentsGarland />
    </>
  );
}
