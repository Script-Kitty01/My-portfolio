/**
 * CustomCursor Component
 *
 * Replaces the default browser cursor with a custom Pusheen cursor image,
 * adds a star/sparkle trail effect, and a concentric circle ripple on click.
 *
 * Stars and ripples are drawn on a fullscreen canvas for smooth 60fps animation.
 * The cursor image is a DOM element positioned via React state.
 */
import { useCallback, useEffect, useRef, useState } from 'react';

// --- Constants ---
const CURSOR_SIZE = 48;
const TRAIL_LIFETIME = 800; // ms
const RIPPLE_LIFETIME = 900; // ms
const STAR_COUNT = 3; // stars emitted per batch
const STAR_EMIT_INTERVAL = 40; // ms between star batches
const STAR_COLORS = ['#facc15', '#f472b6', '#60a5fa', '#a78bfa', '#34d399', '#fb923c'];

// --- Types ---
interface Star {
  x: number;
  y: number;
  angle: number;
  distance: number;
  size: number;
  color: string;
  createdAt: number;
}

interface Ripple {
  x: number;
  y: number;
  createdAt: number;
}

// --- Pusheen cursor image paths ---
const CURSOR_DEFAULT = '/img/pusheen/grs2cjpt3k7m5s9alisv8ba1k3-98beeda6c2444e8d297af47047903554.png';
const CURSOR_POINTER = '/img/pusheen/u9rqej37g9f15qe0skrjurc4bq-478ea715a801c0ab8b37bf3529ea7594.png';

// --- Star SVG path (5-pointed star centered in 16x16 viewBox) ---
const STAR_PATH = 'M8 0l1.5 5.5L15 4l-3 4.5L16 12l-5.5-1.5L9 16l-1-5.5L2.5 12l3-4.5L1 4l5.5 1.5z';

export default function CustomCursor() {
  const [pos, setPos] = useState({ x: -100, y: -100 });
  const [isPointer, setIsPointer] = useState(false);
  const [isVisible, setIsVisible] = useState(false);

  const canvasRef = useRef<HTMLCanvasElement>(null);
  const starsRef = useRef<Star[]>([]);
  const ripplesRef = useRef<Ripple[]>([]);
  const posRef = useRef(pos);
  const lastStarEmit = useRef(0);
  const rafRef = useRef<number>(0);

  // Keep posRef in sync
  posRef.current = pos;

  // --- Canvas animation loop (stars + ripples) ---
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animating = true;

    function resize() {
      if (!canvas) return;
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    }
    resize();
    window.addEventListener('resize', resize);

    function drawStar(ctx: CanvasRenderingContext2D, star: Star, now: number) {
      const elapsed = now - star.createdAt;
      const progress = elapsed / TRAIL_LIFETIME;
      if (progress >= 1) return;
      const alpha = 1 - progress;
      const offsetX = Math.cos(star.angle) * star.distance * progress;
      const offsetY = Math.sin(star.angle) * star.distance * progress;
      const scale = (1 - progress * 0.7) * (star.size / 16);

      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.translate(star.x + offsetX, star.y + offsetY);
      ctx.scale(scale, scale);
      const path = new Path2D(STAR_PATH);
      ctx.fillStyle = star.color;
      ctx.fill(path);
      ctx.restore();
    }

    function drawRipple(ctx: CanvasRenderingContext2D, ripple: Ripple, now: number) {
      const elapsed = now - ripple.createdAt;
      const progress = elapsed / RIPPLE_LIFETIME;
      if (progress >= 1) return;
      const alpha = 1 - progress;
      const radius = 5 + progress * 45;

      ctx.save();
      ctx.globalAlpha = alpha * 0.6;
      ctx.strokeStyle = '#e91e63';
      ctx.lineWidth = 2;
      ctx.shadowColor = `rgba(233, 30, 99, ${alpha * 0.4})`;
      ctx.shadowBlur = radius * 0.3;
      ctx.beginPath();
      ctx.arc(ripple.x, ripple.y, radius, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }

    function frame(now: number) {
      if (!animating) return;

      // Emit new stars
      if (now - lastStarEmit.current >= STAR_EMIT_INTERVAL && posRef.current.x > 0) {
        lastStarEmit.current = now;
        for (let i = 0; i < STAR_COUNT; i++) {
          starsRef.current.push({
            x: posRef.current.x,
            y: posRef.current.y,
            angle: Math.random() * Math.PI * 2,
            distance: 8 + Math.random() * 28,
            size: 2 + Math.random() * 5,
            color: STAR_COLORS[Math.floor(Math.random() * STAR_COLORS.length)],
            createdAt: now,
          });
        }
      }

      // Clear canvas
      if (!canvas) return;
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      // Draw stars
      starsRef.current = starsRef.current.filter((s) => now - s.createdAt < TRAIL_LIFETIME);
      for (const star of starsRef.current) {
        drawStar(ctx, star, now);
      }

      // Draw ripples
      ripplesRef.current = ripplesRef.current.filter((r) => now - r.createdAt < RIPPLE_LIFETIME);
      for (const ripple of ripplesRef.current) {
        drawRipple(ctx, ripple, now);
      }

      rafRef.current = requestAnimationFrame(frame);
    }

    rafRef.current = requestAnimationFrame(frame);

    return () => {
      animating = false;
      cancelAnimationFrame(rafRef.current);
      window.removeEventListener('resize', resize);
    };
  }, []);

  // --- Mouse move handler ---
  const handleMouseMove = useCallback((e: MouseEvent) => {
    setPos({ x: e.clientX, y: e.clientY });
    setIsVisible(true);

    const target = e.target as HTMLElement | null;
    if (target) {
      const clickable = target.closest(
        'a, button, [role="button"], input, select, textarea, [tabindex]:not([tabindex="-1"]), .clickable, [data-clickable]',
      );
      setIsPointer(!!clickable);
    }
  }, []);

  // --- Click handler for ripple ---
  const handleClick = useCallback((e: MouseEvent) => {
    ripplesRef.current.push({
      x: e.clientX,
      y: e.clientY,
      createdAt: performance.now(),
    });
  }, []);

  // --- Global event listeners ---
  useEffect(() => {
    window.addEventListener('mousemove', handleMouseMove, { passive: true });
    window.addEventListener('click', handleClick, { passive: true });

    const handleMouseLeave = () => setIsVisible(false);
    const handleMouseEnter = () => setIsVisible(true);
    document.documentElement.addEventListener('mouseleave', handleMouseLeave);
    document.documentElement.addEventListener('mouseenter', handleMouseEnter);

    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('click', handleClick);
      document.documentElement.removeEventListener('mouseleave', handleMouseLeave);
      document.documentElement.removeEventListener('mouseenter', handleMouseEnter);
    };
  }, [handleMouseMove, handleClick]);

  return (
    <>
      {/* Fullscreen canvas for stars and ripples */}
      <canvas ref={canvasRef} className="pointer-events-none fixed inset-0 z-[9997]" />

      {/* Custom cursor image */}
      <div
        className="pointer-events-none fixed z-[9999]"
        style={{
          left: pos.x,
          top: pos.y,
          width: CURSOR_SIZE,
          height: CURSOR_SIZE,
          opacity: isVisible ? 1 : 0,
          transform: `translate(-35%, -35%) ${isPointer ? 'scale(1.15)' : 'scale(1)'}`,
          transition: 'transform 0.15s ease-out, opacity 0.15s ease-out',
          filter: 'drop-shadow(0 2px 4px rgba(0,0,0,0.2))',
        }}
      >
        <img
          src={isPointer ? CURSOR_POINTER : CURSOR_DEFAULT}
          alt=""
          className="h-full w-full object-contain"
          draggable={false}
        />
      </div>
    </>
  );
}
