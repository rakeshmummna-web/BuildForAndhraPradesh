'use client';

import React, { useEffect, useRef } from 'react';
import { useTheme } from './ThemeProvider';

interface Flake {
  x: number;
  y: number;
  r: number;
  speedY: number;
  speedX: number;
  driftPhase: number;
  driftAmp: number;
  opacity: number;
}

/**
 * Full-viewport subtle winter snowfall overlay.
 * Automatically adapts flake color for visibility on both Light and Dark themes.
 */
export function Snowfall() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const { theme } = useTheme();
  const themeRef = useRef(theme);

  useEffect(() => {
    themeRef.current = theme;
  }, [theme]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;

    let raf = 0;
    let width = window.innerWidth;
    let height = window.innerHeight;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);

    const resize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();

    const count = width < 640 ? 55 : 105;
    const flakes: Flake[] = Array.from({ length: count }, () => ({
      x: Math.random() * width,
      y: Math.random() * height,
      r: 1.2 + Math.random() * 2.8,
      speedY: 0.45 + Math.random() * 1.15,
      speedX: -0.15 + Math.random() * 0.3,
      driftPhase: Math.random() * Math.PI * 2,
      driftAmp: 0.25 + Math.random() * 0.65,
      opacity: 0.35 + Math.random() * 0.5,
    }));

    window.addEventListener('resize', resize, { passive: true });

    let tick = 0;
    const draw = () => {
      tick += 0.012;
      ctx.clearRect(0, 0, width, height);

      const isDark = themeRef.current === 'dark';

      for (const f of flakes) {
        f.y += f.speedY;
        f.x += f.speedX + Math.sin(tick + f.driftPhase) * f.driftAmp;

        if (f.y > height + 8) {
          f.y = -8;
          f.x = Math.random() * width;
        }
        if (f.x > width + 8) f.x = -8;
        if (f.x < -8) f.x = width + 8;

        ctx.beginPath();
        ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
        // Subtle icy blue-slate flakes on Light Mode, soft luminous white on Dark Mode
        ctx.fillStyle = isDark
          ? `rgba(226, 238, 255, ${f.opacity})`
          : `rgba(100, 149, 214, ${f.opacity * 0.58})`;
        ctx.fill();
      }

      raf = requestAnimationFrame(draw);
    };

    raf = requestAnimationFrame(draw);

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('resize', resize);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-[60] h-full w-full"
    />
  );
}
