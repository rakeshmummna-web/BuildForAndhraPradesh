'use client';

import { useEffect, useRef } from 'react';

interface Piece {
  x: number;
  y: number;
  vx: number;
  vy: number;
  w: number;
  h: number;
  rotation: number;
  spin: number;
  /** Drives the flutter, i.e. the piece turning edge-on as it falls. */
  wobble: number;
  wobbleSpeed: number;
  color: string;
}

/*
  Restrained palette. Event photography of a launch tends to be shot against
  the screen, and eight competing hues reads as a birthday party rather than a
  university ceremony.
*/
const COLORS = ['#22d3ee', '#8b5cf6', '#f77fbe', '#e2e8f0', '#fbbf24', '#38bdf8'];

/** Hard ceiling on live pieces, so a long ceremony cannot creep into a stutter. */
const MAX_PIECES = 340;

/**
 * Canvas confetti - rectangular paper, not dots.
 *
 * Written by hand rather than pulled from a library: the whole effect is one
 * canvas and a little over a hundred lines, and it means the ceremony machine
 * has no third-party script to fetch from a venue network that may not
 * cooperate on the day.
 *
 * `active` gates emission only. When it goes false the pieces already in the
 * air finish falling and the loop retires itself once the last one leaves the
 * screen, so the celebration settles instead of being switched off.
 */
export default function ConfettiCanvas({
  active,
  fireKey = 0,
}: {
  active: boolean;
  /** Increment to fire an extra burst. Zero never fires. */
  fireKey?: number;
}) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const activeRef = useRef(active);
  /*
    The emitters are published through a ref rather than captured in the effect
    closure. The setup effect must run exactly once - if it re-ran whenever
    `active` changed, its cleanup would wipe every piece still in the air and
    the confetti would vanish at the very moment of the launch.
  */
  const apiRef = useRef<{ burst: (power: number) => void } | null>(null);

  // Mirrored into a ref so the animation loop can read the current value
  // without the setup effect having to re-run (and tear down live pieces).
  useEffect(() => {
    activeRef.current = active;
  });

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    let width = window.innerWidth;
    let height = window.innerHeight;
    let pieces: Piece[] = [];
    let raf: number | null = null;
    let running = false;
    let lastEmit = 0;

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
    window.addEventListener('resize', resize);

    const push = (p: Piece) => {
      // Drop the oldest rather than refuse the newest, so emission stays
      // visually continuous once the cap is reached.
      if (pieces.length >= MAX_PIECES) pieces.shift();
      pieces.push(p);
    };

    const make = (x: number, y: number, vx: number, vy: number): Piece => ({
      x,
      y,
      vx,
      vy,
      w: 4 + Math.random() * 5,
      h: 7 + Math.random() * 8,
      rotation: Math.random() * Math.PI * 2,
      spin: (Math.random() - 0.5) * 0.24,
      wobble: Math.random() * Math.PI * 2,
      wobbleSpeed: 0.06 + Math.random() * 0.08,
      color: COLORS[(Math.random() * COLORS.length) | 0],
    });

    /** Steady fall from above the viewport. */
    const rain = (count: number) => {
      for (let i = 0; i < count; i++) {
        push(
          make(
            Math.random() * width,
            -20 - Math.random() * 60,
            (Math.random() - 0.5) * 1.4,
            2 + Math.random() * 2.4
          )
        );
      }
    };

    /**
     * Angled bursts from both sides.
     *
     * The angle is an elevation from the horizontal, and the horizontal
     * component is simply multiplied by the side's direction - which is the
     * part an earlier version got wrong, sending both cannons rightwards so the
     * right-hand one fired straight off the screen.
     */
    const cannons = (count: number, power: number) => {
      for (let i = 0; i < count; i++) {
        const direction = i % 2 === 0 ? 1 : -1; // 1 = from the left edge
        const elevation = 0.55 + Math.random() * 0.6; // radians above horizontal
        const speed = (10 + Math.random() * 8) * power;

        push(
          make(
            direction === 1 ? -10 : width + 10,
            height * (0.55 + Math.random() * 0.3),
            direction * Math.cos(elevation) * speed,
            -Math.sin(elevation) * speed
          )
        );
      }
    };

    const step = () => {
      const now = performance.now();

      if (activeRef.current && now - lastEmit > 60) {
        lastEmit = now;
        rain(width > 900 ? 5 : 3);
      }

      ctx.clearRect(0, 0, width, height);

      for (let i = pieces.length - 1; i >= 0; i--) {
        const p = pieces[i];

        p.vy += 0.14; // gravity
        p.vx *= 0.995; // air drag
        p.vy *= 0.995;
        p.x += p.vx;
        p.y += p.vy;
        p.rotation += p.spin;
        p.wobble += p.wobbleSpeed;

        if (p.y > height + 60 || p.x < -120 || p.x > width + 120) {
          pieces.splice(i, 1);
          continue;
        }

        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rotation);
        // Squashing the width by a cosine turns a flat rectangle into a piece
        // of paper tumbling through its own plane. That is the whole difference
        // between confetti and falling blocks.
        ctx.scale(Math.cos(p.wobble), 1);
        ctx.fillStyle = p.color;
        ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
        ctx.restore();
      }

      if (!activeRef.current && pieces.length === 0) {
        // Nothing left on screen and nothing more coming: stop burning frames.
        running = false;
        raf = null;
        ctx.clearRect(0, 0, width, height);
        return;
      }

      raf = requestAnimationFrame(step);
    };

    const start = () => {
      if (running) return;
      running = true;
      raf = requestAnimationFrame(step);
    };

    apiRef.current = {
      burst: (power: number) => {
        cannons(Math.round(80 * power), power);
        rain(Math.round(34 * power));
        start();
      },
    };

    if (activeRef.current) start();

    return () => {
      if (raf !== null) cancelAnimationFrame(raf);
      running = false;
      pieces = [];
      apiRef.current = null;
      window.removeEventListener('resize', resize);
    };
  }, []);

  // Emission turning on has to be able to restart a loop that already retired.
  useEffect(() => {
    if (active) apiRef.current?.burst(1);
  }, [active]);

  // Extra bursts on demand - the launch moment fires a bigger one.
  useEffect(() => {
    if (!fireKey) return;
    apiRef.current?.burst(fireKey === 1 ? 1 : 1.4);
  }, [fireKey]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-30 h-full w-full"
    />
  );
}
