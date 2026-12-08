import { useEffect, useRef } from 'react';

interface Particle {
  x: number;
  y: number;
  r: number;
  vx: number;
  vy: number;
  alpha: number;
  twinkleSpeed: number;
  phase: number;
  kind: 'snow' | 'gold-glitter' | 'star';
}

interface TrailSpark {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  life: number;
  maxLife: number;
  hue: 'gold' | 'white' | 'rose';
}

const BULB_CLASSES = ['bulb-gold', 'bulb-ruby', 'bulb-emerald', 'bulb-gold', 'bulb-ice', 'bulb-ruby'];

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

    const count = prefersReduced ? 45 : Math.min(150, Math.max(75, Math.floor((width * height) / 11500)));
    const particles: Particle[] = [];
    const trails: TrailSpark[] = [];

    for (let i = 0; i < count; i++) {
      const roll = Math.random();
      const kind: Particle['kind'] = roll < 0.56 ? 'snow' : roll < 0.88 ? 'gold-glitter' : 'star';
      particles.push({
        x: Math.random() * width,
        y: Math.random() * height,
        r:
          kind === 'snow'
            ? 1.2 + Math.random() * 2.8
            : kind === 'gold-glitter'
              ? 1.1 + Math.random() * 2.4
              : 2.8 + Math.random() * 3.8,
        vx: (Math.random() - 0.5) * (kind === 'snow' ? 0.55 : 0.35),
        vy: kind === 'snow' ? 0.45 + Math.random() * 1.15 : 0.12 + Math.random() * 0.45,
        alpha: 0.35 + Math.random() * 0.65,
        twinkleSpeed: 0.018 + Math.random() * 0.045,
        phase: Math.random() * Math.PI * 2,
        kind,
      });
    }

    let lastMouseTime = 0;
    const onPointerMove = (e: PointerEvent) => {
      if (prefersReduced) return;
      const now = performance.now();
      if (now - lastMouseTime < 26) return;
      lastMouseTime = now;
      const hues: TrailSpark['hue'][] = ['gold', 'gold', 'white', 'rose'];
      for (let i = 0; i < 2; i++) {
        trails.push({
          x: e.clientX + (Math.random() - 0.5) * 10,
          y: e.clientY + (Math.random() - 0.5) * 10,
          vx: (Math.random() - 0.5) * 1.1,
          vy: -0.4 - Math.random() * 1.1,
          size: 2.2 + Math.random() * 3.2,
          life: 0,
          maxLife: 24 + Math.random() * 18,
          hue: hues[Math.floor(Math.random() * hues.length)],
        });
      }
      if (trails.length > 70) {
        trails.splice(0, trails.length - 70);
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
      ctx.quadraticCurveTo(x + size * 0.16, y - size * 0.16, x + size, y);
      ctx.quadraticCurveTo(x + size * 0.16, y + size * 0.16, x, y + size);
      ctx.quadraticCurveTo(x - size * 0.16, y + size * 0.16, x - size, y);
      ctx.quadraticCurveTo(x - size * 0.16, y - size * 0.16, x, y - size);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    };

    let rafId = 0;
    let tick = 0;

    const render = () => {
      tick += 0.012;
      ctx.clearRect(0, 0, width, height);

      for (const p of particles) {
        if (!prefersReduced) {
          p.phase += p.twinkleSpeed;
          p.x += p.vx + Math.sin(tick + p.phase) * 0.25;
          p.y += p.vy;
          if (p.y > height + 16) {
            p.y = -12;
            p.x = Math.random() * width;
          }
          if (p.x < -16) p.x = width + 12;
          if (p.x > width + 16) p.x = -12;
        }

        const twinkle = 0.45 + 0.55 * Math.sin(p.phase);
        const a = Math.max(0.12, Math.min(1, p.alpha * twinkle));

        if (p.kind === 'snow') {
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
          ctx.fillStyle = `rgba(255, 252, 245, ${a * 0.78})`;
          ctx.fill();
        } else if (p.kind === 'gold-glitter') {
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
          ctx.fillStyle = `rgba(255, 224, 126, ${a})`;
          ctx.shadowColor = 'rgba(255, 212, 92, 0.85)';
          ctx.shadowBlur = 10;
          ctx.fill();
          ctx.shadowBlur = 0;
        } else {
          ctx.shadowColor = 'rgba(255, 230, 145, 0.9)';
          ctx.shadowBlur = 12;
          drawFourPointStar(p.x, p.y, p.r * (0.75 + 0.45 * twinkle), `rgba(255, 240, 184, ${a})`);
          ctx.shadowBlur = 0;
        }
      }

      // Stardust cursor trail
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
          s.hue === 'gold'
            ? `rgba(255, 224, 122, ${progress})`
            : s.hue === 'rose'
              ? `rgba(255, 138, 168, ${progress * 0.9})`
              : `rgba(255, 252, 240, ${progress})`;
        drawFourPointStar(s.x, s.y, s.size * progress, color);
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
      <div className="fairy-lights-bar" aria-hidden="true">
        <svg className="fairy-wire" viewBox="0 0 1200 32" preserveAspectRatio="none">
          <path
            d="M0,4 Q100,26 200,8 T400,10 T600,10 T800,10 T1000,10 T1200,4"
            fill="none"
            stroke="rgba(56, 42, 32, 0.9)"
            strokeWidth="2.4"
          />
        </svg>
        <div className="fairy-bulbs">
          {Array.from({ length: 24 }).map((_, idx) => (
            <span
              key={idx}
              className={`fairy-bulb ${BULB_CLASSES[idx % BULB_CLASSES.length]}`}
              style={
                {
                  '--dur': `${1.8 + (idx % 5) * 0.42}s`,
                  '--delay': `${(idx % 6) * 0.28}s`,
                } as React.CSSProperties
              }
            />
          ))}
        </div>
      </div>
    </>
  );
}
