import { useEffect, useRef } from 'react';

const COLORS = ['#2563EB', '#0EA5E9', '#2563EB', '#F97316'];
const LINK = 130; // two dots closer than this are joined
const REACH = 200; // how far the cursor connects

type Dot = { x: number; y: number; vx: number; vy: number; color: string };

/** A drifting network behind the hero. Dots near the cursor join to it and lean towards it. */
export default function HeroNetwork() {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    const area = canvas?.parentElement;
    const ctx = canvas?.getContext('2d');
    if (!canvas || !area || !ctx) return;

    const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let dots: Dot[] = [];
    let w = 0;
    let h = 0;
    let frame = 0;
    let visible = true;
    let cursor: { x: number; y: number } | null = null;

    const line = (ax: number, ay: number, bx: number, by: number, color: string, alpha: number) => {
      ctx.globalAlpha = alpha;
      ctx.strokeStyle = color;
      ctx.beginPath();
      ctx.moveTo(ax, ay);
      ctx.lineTo(bx, by);
      ctx.stroke();
    };

    const draw = () => {
      ctx.clearRect(0, 0, w, h);
      ctx.lineWidth = 1;
      dots.forEach((d, i) => {
        for (const o of dots.slice(i + 1)) {
          const gap = Math.hypot(d.x - o.x, d.y - o.y);
          if (gap < LINK) line(d.x, d.y, o.x, o.y, '#2563EB', (1 - gap / LINK) * 0.22);
        }
        const near = cursor ? Math.max(0, 1 - Math.hypot(d.x - cursor.x, d.y - cursor.y) / REACH) : 0;
        if (cursor && near > 0) line(d.x, d.y, cursor.x, cursor.y, d.color, near * 0.7);
        ctx.globalAlpha = 0.45 + near * 0.55;
        ctx.fillStyle = d.color;
        ctx.beginPath();
        ctx.arc(d.x, d.y, 2 + near * 2.5, 0, Math.PI * 2);
        ctx.fill();
      });
      ctx.globalAlpha = 1;
    };

    const tick = () => {
      for (const d of dots) {
        d.x += d.vx;
        d.y += d.vy;
        if (d.x < 0 || d.x > w) d.vx *= -1;
        if (d.y < 0 || d.y > h) d.vy *= -1;
        if (cursor) {
          const dx = cursor.x - d.x;
          const dy = cursor.y - d.y;
          const gap = Math.hypot(dx, dy);
          // a gentle lean, stopping short so the dots never pile up on the pointer
          if (gap < REACH && gap > 60) {
            d.x += (dx / gap) * 0.45;
            d.y += (dy / gap) * 0.45;
          }
        }
        d.x = Math.min(w, Math.max(0, d.x));
        d.y = Math.min(h, Math.max(0, d.y));
      }
      draw();
      if (visible) frame = requestAnimationFrame(tick);
    };

    const resize = () => {
      w = area.clientWidth;
      h = area.clientHeight;
      const ratio = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = w * ratio;
      canvas.height = h * ratio;
      ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
      dots = Array.from({ length: Math.min(110, Math.round((w * h) / 9000)) }, (_, i) => ({
        x: Math.random() * w,
        y: Math.random() * h,
        vx: (Math.random() - 0.5) * 0.35,
        vy: (Math.random() - 0.5) * 0.35,
        color: COLORS[i % COLORS.length],
      }));
      draw();
    };

    const move = (e: PointerEvent) => {
      const r = area.getBoundingClientRect();
      cursor = { x: e.clientX - r.left, y: e.clientY - r.top };
      if (still) draw();
    };
    const leave = () => {
      cursor = null;
      if (still) draw();
    };

    const sizes = new ResizeObserver(resize);
    sizes.observe(area);
    const onScreen = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      cancelAnimationFrame(frame);
      if (visible && !still) frame = requestAnimationFrame(tick);
    });
    onScreen.observe(area);
    area.addEventListener('pointermove', move, { passive: true });
    area.addEventListener('pointerleave', leave);

    return () => {
      cancelAnimationFrame(frame);
      sizes.disconnect();
      onScreen.disconnect();
      area.removeEventListener('pointermove', move);
      area.removeEventListener('pointerleave', leave);
    };
  }, []);

  return <canvas ref={ref} aria-hidden="true" className="pointer-events-none absolute inset-0 h-full w-full" />;
}
