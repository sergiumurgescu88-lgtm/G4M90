import { useEffect, useRef } from 'react';

interface Particle {
  x: number;
  y: number;
  radius: number;
  speedY: number;
  driftX: number;
  phase: number;
  depth: number;
  alpha: number;
  tint: 'ice' | 'gold' | 'ruby' | 'emerald';
}

interface AmbientBackgroundProps {
  isDark?: boolean;
}

const DARK_COLORS = {
  ice: '192, 224, 255',
  gold: '240, 206, 128',
  ruby: '226, 108, 130',
  emerald: '112, 224, 182',
};

const LIGHT_COLORS = {
  ice: '96, 138, 186',
  gold: '184, 139, 50',
  ruby: '190, 68, 92',
  emerald: '26, 148, 104',
};

function createParticle(width: number, height: number, initial = false): Particle {
  const rand = Math.random();
  let tint: Particle['tint'] = 'ice';
  if (rand > 0.72 && rand <= 0.92) tint = 'gold';
  else if (rand > 0.92 && rand <= 0.96) tint = 'emerald';
  else if (rand > 0.96) tint = 'ruby';

  const depth = 0.35 + Math.random() * 0.65;

  return {
    x: Math.random() * width,
    y: initial ? Math.random() * height : -12 - Math.random() * 40,
    radius: (0.7 + Math.random() * 1.9) * depth,
    speedY: (0.14 + Math.random() * 0.36) * depth,
    driftX: (Math.random() - 0.5) * 0.18,
    phase: Math.random() * Math.PI * 2,
    depth,
    alpha: (0.18 + Math.random() * 0.44) * (tint === 'gold' ? 1.15 : 0.95),
    tint,
  };
}

/**
 * Fundal global "Anti-Gravitațional Holiday":
 * - Strat aurora pur CSS (exclusiv transform & opacity, GPU-accelerated)
 * - Particule ultra-fine (zăpadă digitală / praf de stele) pe Canvas 2D
 * - Reacție lină la mouse și parallax la scroll
 * - Adaptiv pentru mobile (număr redus de particule, DPR plafonat la 1.5)
 */
export default function AmbientBackground({ isDark = true }: AmbientBackgroundProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const darkRef = useRef(isDark);

  useEffect(() => {
    darkRef.current = isDark;
  }, [isDark]);

  useEffect(() => {
    if (typeof window === 'undefined') return undefined;
    const canvas = canvasRef.current;
    if (!canvas) return undefined;

    const ctx = canvas.getContext('2d', { alpha: true });
    if (!ctx) return undefined;

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let width = window.innerWidth;
    let height = window.innerHeight;
    let dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    let particles: Particle[] = [];
    let rafId = 0;
    let lastTime = performance.now();

    const targetPointer = { x: 0, y: 0 };
    const currentPointer = { x: 0, y: 0 };
    let scrollY = window.scrollY;
    let targetScrollY = window.scrollY;

    const initParticles = () => {
      const isCompact = width < 768;
      const count = isCompact ? 30 : 62;
      particles = Array.from({ length: count }, () => createParticle(width, height, true));
    };

    const resize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      initParticles();
    };

    const drawStaticFrame = () => {
      ctx.clearRect(0, 0, width, height);
      const palette = darkRef.current ? DARK_COLORS : LIGHT_COLORS;
      for (const p of particles) {
        const rgb = palette[p.tint];
        ctx.fillStyle = `rgba(${rgb}, ${darkRef.current ? p.alpha : p.alpha * 0.6})`;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
        ctx.fill();
      }
    };

    resize();

    if (reducedMotion) {
      drawStaticFrame();
      window.addEventListener('resize', () => {
        resize();
        drawStaticFrame();
      });
      return undefined;
    }

    const onPointerMove = (e: PointerEvent) => {
      if (e.pointerType === 'touch') return;
      targetPointer.x = (e.clientX / width - 0.5) * 28;
      targetPointer.y = (e.clientY / height - 0.5) * 20;
    };

    const onScroll = () => {
      targetScrollY = window.scrollY;
    };

    const onVisibility = () => {
      if (document.hidden) {
        cancelAnimationFrame(rafId);
        rafId = 0;
      } else if (!rafId) {
        lastTime = performance.now();
        rafId = requestAnimationFrame(render);
      }
    };

    const render = (now: number) => {
      const dt = Math.min((now - lastTime) / 16.667, 2.5);
      lastTime = now;

      currentPointer.x += (targetPointer.x - currentPointer.x) * 0.04;
      currentPointer.y += (targetPointer.y - currentPointer.y) * 0.04;
      scrollY += (targetScrollY - scrollY) * 0.08;

      ctx.clearRect(0, 0, width, height);
      const dark = darkRef.current;
      const palette = dark ? DARK_COLORS : LIGHT_COLORS;
      const t = now * 0.00055;

      for (let i = 0; i < particles.length; i += 1) {
        const p = particles[i];
        p.y += p.speedY * dt;
        p.x += (p.driftX + Math.sin(t + p.phase) * 0.14) * dt;

        if (p.y > height + 16) {
          particles[i] = createParticle(width, height, false);
          continue;
        }
        if (p.x < -16) p.x = width + 12;
        if (p.x > width + 16) p.x = -12;

        const px = p.x + currentPointer.x * p.depth;
        const wrappedY =
          ((p.y - scrollY * 0.14 * p.depth) % (height + 32) + (height + 32)) % (height + 32) - 16;
        const py = wrappedY + currentPointer.y * p.depth;

        const twinkle = 0.72 + Math.sin(t * 2.2 + p.phase) * 0.28;
        const alpha = (dark ? p.alpha : p.alpha * 0.55) * twinkle;
        const rgb = palette[p.tint];

        // Halou discret pentru particulele mai mari aurii/gheață
        if (p.radius > 1.55) {
          ctx.fillStyle = `rgba(${rgb}, ${alpha * 0.22})`;
          ctx.beginPath();
          ctx.arc(px, py, p.radius * 3.1, 0, Math.PI * 2);
          ctx.fill();
        }

        ctx.fillStyle = `rgba(${rgb}, ${alpha})`;
        ctx.beginPath();
        ctx.arc(px, py, p.radius, 0, Math.PI * 2);
        ctx.fill();
      }

      rafId = requestAnimationFrame(render);
    };

    window.addEventListener('resize', resize, { passive: true });
    window.addEventListener('pointermove', onPointerMove, { passive: true });
    window.addEventListener('scroll', onScroll, { passive: true });
    document.addEventListener('visibilitychange', onVisibility);
    rafId = requestAnimationFrame(render);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('scroll', onScroll);
      document.removeEventListener('visibilitychange', onVisibility);
    };
  }, []);

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden select-none"
    >
      {/* Strat ambient aurora — animat exclusiv prin transform și opacity */}
      <div
        className="animate-aurora gpu-layer absolute -top-[18%] -left-[12%] h-[58vw] max-h-[680px] w-[58vw] max-w-[680px] rounded-full blur-[90px] sm:blur-[120px]"
        style={{
          background: isDark
            ? 'radial-gradient(circle, rgba(232,197,116,0.16) 0%, rgba(184,139,50,0.04) 48%, transparent 72%)'
            : 'radial-gradient(circle, rgba(212,169,78,0.2) 0%, rgba(212,169,78,0.04) 50%, transparent 72%)',
        }}
      />
      <div
        className="animate-aurora gpu-layer absolute top-[4%] -right-[14%] h-[54vw] max-h-[620px] w-[54vw] max-w-[620px] rounded-full blur-[95px] sm:blur-[125px]"
        style={{
          animationDelay: '-6s',
          background: isDark
            ? 'radial-gradient(circle, rgba(34,197,139,0.14) 0%, rgba(16,120,88,0.03) 50%, transparent 72%)'
            : 'radial-gradient(circle, rgba(34,197,139,0.12) 0%, transparent 70%)',
        }}
      />
      <div
        className="animate-aurora gpu-layer absolute -bottom-[20%] left-[22%] h-[50vw] max-h-[580px] w-[50vw] max-w-[580px] rounded-full blur-[100px] sm:blur-[135px]"
        style={{
          animationDelay: '-11s',
          background: isDark
            ? 'radial-gradient(circle, rgba(217,70,96,0.12) 0%, rgba(76,128,214,0.05) 48%, transparent 72%)'
            : 'radial-gradient(circle, rgba(159,214,255,0.28) 0%, transparent 72%)',
        }}
      />

      {/* Orizont subtil stelar sus */}
      <div
        className="absolute inset-x-0 top-0 h-px opacity-60"
        style={{
          background: isDark
            ? 'linear-gradient(90deg, transparent 5%, rgba(232,197,116,0.45) 50%, transparent 95%)'
            : 'linear-gradient(90deg, transparent 5%, rgba(184,139,50,0.28) 50%, transparent 95%)',
        }}
      />

      {/* Particule interactive (zăpadă digitală & praf de stele) */}
      <canvas ref={canvasRef} className="absolute inset-0 h-full w-full" />
    </div>
  );
}
