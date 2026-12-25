'use client';

import React, { useEffect, useRef, useState } from 'react';
import { motion, useInView, useScroll, useSpring } from 'framer-motion';

const EASE = [0.22, 1, 0.36, 1] as const;

interface BlurFadeProps {
  children: React.ReactNode;
  className?: string;
  delay?: number;
  duration?: number;
  y?: number;
  immediate?: boolean;
}

/**
 * Magic UI / shadcn-style subtle blur-fade reveal.
 * Runs immediately on mount for above-the-fold hero copy, or on scroll for sections.
 */
export function BlurFade({
  children,
  className,
  delay = 0,
  duration = 0.48,
  y = 12,
  immediate = false,
}: BlurFadeProps) {
  if (immediate) {
    return (
      <motion.div
        initial={{ opacity: 0, y, filter: 'blur(6px)' }}
        animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
        transition={{ duration, delay, ease: EASE }}
        className={className}
      >
        {children}
      </motion.div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0, y, filter: 'blur(4px)' }}
      whileInView={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
      viewport={{ once: true, amount: 0.15 }}
      transition={{ duration, delay, ease: EASE }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

interface WordRevealProps {
  text: string;
  className?: string;
  delay?: number;
  stagger?: number;
  immediate?: boolean;
}

/**
 * Editorial masked word-by-word rise reveal for display headlines.
 */
export function WordReveal({
  text,
  className,
  delay = 0,
  stagger = 0.055,
  immediate = false,
}: WordRevealProps) {
  const words = text.split(' ');
  const containerVariants = {
    hidden: {},
    visible: {
      transition: {
        delayChildren: delay,
        staggerChildren: stagger,
      },
    },
  };
  const wordVariants = {
    hidden: { opacity: 0, y: '65%', filter: 'blur(4px)' },
    visible: {
      opacity: 1,
      y: '0%',
      filter: 'blur(0px)',
      transition: { duration: 0.55, ease: EASE },
    },
  };

  return (
    <motion.span
      variants={containerVariants}
      initial="hidden"
      {...(immediate
        ? { animate: 'visible' }
        : { whileInView: 'visible', viewport: { once: true, amount: 0.25 } })}
      className={`inline-flex flex-wrap gap-x-[0.26em] ${className || ''}`}
    >
      {words.map((word, idx) => (
        <span key={`${word}-${idx}`} className="inline-block overflow-hidden pb-[0.06em]">
          <motion.span variants={wordVariants} className="inline-block">
            {word}
          </motion.span>
        </span>
      ))}
    </motion.span>
  );
}

interface StaggerGroupProps {
  children: React.ReactNode;
  className?: string;
  stagger?: number;
  delay?: number;
}

export function StaggerGroup({
  children,
  className,
  stagger = 0.06,
  delay = 0.04,
}: StaggerGroupProps) {
  return (
    <motion.div
      initial="hidden"
      whileInView="visible"
      viewport={{ once: true, amount: 0.12 }}
      variants={{
        hidden: {},
        visible: {
          transition: { staggerChildren: stagger, delayChildren: delay },
        },
      }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

export function StaggerItem({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <motion.div
      variants={{
        hidden: { opacity: 0, y: 14 },
        visible: {
          opacity: 1,
          y: 0,
          transition: { duration: 0.42, ease: EASE },
        },
      }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

/**
 * Razor-thin horizontal accent progress line pinned to the bottom of the sticky navbar.
 */
export function ScrollProgress({ className = 'bg-brand' }: { className?: string }) {
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, { stiffness: 260, damping: 32, restDelta: 0.001 });

  return (
    <motion.div
      style={{ scaleX, transformOrigin: '0% 50%' }}
      className={`pointer-events-none absolute bottom-0 left-0 right-0 h-[2px] ${className}`}
      aria-hidden="true"
    />
  );
}

/**
 * Clean tabular count-up ticker triggered once visible.
 */
export function CountUp({ value, suffix = '' }: { value: number; suffix?: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true, amount: 0.5 });
  const [display, setDisplay] = useState(0);

  useEffect(() => {
    if (!inView) return;
    const duration = 650;
    const start = performance.now();
    let raf = 0;

    const frame = (now: number) => {
      const progress = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - progress, 3);
      setDisplay(Math.round(eased * value));
      if (progress < 1) raf = requestAnimationFrame(frame);
    };

    raf = requestAnimationFrame(frame);
    return () => cancelAnimationFrame(raf);
  }, [inView, value]);

  return (
    <span ref={ref} className="tabular-nums">
      {display}
      {suffix}
    </span>
  );
}

/**
 * Thin architectural horizontal rule that draws across on scroll.
 */
export function LineDraw({ className = '' }: { className?: string }) {
  return (
    <motion.div
      initial={{ scaleX: 0 }}
      whileInView={{ scaleX: 1 }}
      viewport={{ once: true, amount: 0.5 }}
      transition={{ duration: 0.6, ease: EASE }}
      style={{ transformOrigin: '0% 50%' }}
      className={`h-px w-full bg-line ${className}`}
      aria-hidden="true"
    />
  );
}
