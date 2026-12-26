'use client';

import { useEffect, useRef } from 'react';

interface Node {
  x: number;
  y: number;
  vx: number;
  vy: number;
  r: number;
}

/** Nodes whose separation is under this are joined by a line. */
const LINK_DISTANCE = 170;

/**
 * The ambient background: drifting nodes joined by faint lines, with a slow
 * orbit of particles around the centre.
 *
 * Deliberately restrained - it sits behind the countdown and must never
 * compete with it. Everything is drawn on one canvas so the whole background
 * costs a single compositor layer on the projector machine.
 */
export default function QuantumField({ intensity = 1, paused = false }: { intensity?: number; paused?: boolean }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  // Read inside the animation loop so a change does not restart it.
  const intensityRef = useRef(intensity);
  const pausedRef = useRef(paused);

  useEffect(() => {
    intensityRef.current = intensity;
    pausedRef.current = paused;
  });

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let frame = 0;
    let width = 0;
    let height = 0;
    let nodes: Node[] = [];
    let orbitAngle = 0;

    /*
      Device pixel ratio is capped at 2. Event laptops driving a projector can
      report a high ratio for a large canvas, and the fill cost of that is the
      one thing that would make the countdown stutter in front of an audience.
    */
    const dpr = Math.min(typeof window !== 'undefined' ? window.devicePixelRatio || 1 : 1, 2);

    const resize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      // Node count scales with area but is hard-capped, so a 4K projector does
      // not quietly get ten times the work of a laptop.
      const count = Math.min(46, Math.round((width * height) / 32000));
      nodes = Array.from({ length: count }, () => ({
        x: Math.random() * width,
        y: Math.random() * height,
        vx: (Math.random() - 0.5) * 0.22,
        vy: (Math.random() - 0.5) * 0.22,
        r: Math.random() * 1.4 + 0.7,
      }));
    };

    const draw = () => {
      const boost = intensityRef.current;
      ctx.clearRect(0, 0, width, height);

      if (!pausedRef.current) {
        for (const n of nodes) {
          n.x += n.vx;
          n.y += n.vy;
          // Wrap rather than bounce: no visible edges for the eye to catch on.
          if (n.x < -20) n.x = width + 20;
          if (n.x > width + 20) n.x = -20;
          if (n.y < -20) n.y = height + 20;
          if (n.y > height + 20) n.y = -20;
        }
        orbitAngle += 0.0016;
      }

      // Links first, so nodes sit on top of them.
      ctx.lineWidth = 1;
      for (let i = 0; i < nodes.length; i++) {
        for (let j = i + 1; j < nodes.length; j++) {
          const dx = nodes[i].x - nodes[j].x;
          const dy = nodes[i].y - nodes[j].y;
          const dist = Math.hypot(dx, dy);
          if (dist > LINK_DISTANCE) continue;

          const alpha = (1 - dist / LINK_DISTANCE) * 0.16 * boost;
          ctx.strokeStyle = `rgba(125, 211, 252, ${alpha})`;
          ctx.beginPath();
          ctx.moveTo(nodes[i].x, nodes[i].y);
          ctx.lineTo(nodes[j].x, nodes[j].y);
          ctx.stroke();
        }
      }

      for (const n of nodes) {
        ctx.fillStyle = `rgba(186, 230, 253, ${0.5 * boost})`;
        ctx.beginPath();
        ctx.arc(n.x, n.y, n.r, 0, Math.PI * 2);
        ctx.fill();
      }

      // Two counter-rotating elliptical orbits, reading as an atom or a qubit
      // on the Bloch sphere without being literal about it.
      const cx = width / 2;
      const cy = height / 2;
      const radius = Math.min(width, height) * 0.34;

      for (let ring = 0; ring < 2; ring++) {
        const dir = ring === 0 ? 1 : -1;
        const tilt = ring === 0 ? -0.4 : 0.55;

        ctx.save();
        ctx.translate(cx, cy);
        ctx.rotate(tilt);
        ctx.strokeStyle = `rgba(139, 92, 246, ${0.1 * boost})`;
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.ellipse(0, 0, radius, radius * 0.34, 0, 0, Math.PI * 2);
        ctx.stroke();

        for (let p = 0; p < 3; p++) {
          const angle = orbitAngle * dir * 60 + (p * Math.PI * 2) / 3;
          const px = Math.cos(angle) * radius;
          const py = Math.sin(angle) * radius * 0.34;

          const glow = ctx.createRadialGradient(px, py, 0, px, py, 16);
          glow.addColorStop(0, `rgba(34, 211, 238, ${0.75 * boost})`);
          glow.addColorStop(1, 'rgba(34, 211, 238, 0)');
          ctx.fillStyle = glow;
          ctx.beginPath();
          ctx.arc(px, py, 16, 0, Math.PI * 2);
          ctx.fill();

          ctx.fillStyle = `rgba(224, 250, 255, ${0.9 * boost})`;
          ctx.beginPath();
          ctx.arc(px, py, 2, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
      }

      frame = requestAnimationFrame(draw);
    };

    resize();
    frame = requestAnimationFrame(draw);
    window.addEventListener('resize', resize);

    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('resize', resize);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 h-full w-full"
    />
  );
}
