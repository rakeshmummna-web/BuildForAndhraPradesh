'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import ConfettiCanvas from './ConfettiCanvas';
import QuantumField from './QuantumField';
import Snowfall from './Snowfall';
import { LAUNCH_CONFIG, type LaunchPhase } from '@/lib/launchConfig';
import { useLaunchAudio } from '@/lib/useLaunchAudio';
import { useReducedMotion } from '@/lib/useReducedMotion';

const { branding, countdownFrom, finaleHoldMs, transitionMs, targetUrl, audioEnabled } =
  LAUNCH_CONFIG;

export default function LaunchCeremony() {
  const [phase, setPhase] = useState<LaunchPhase>('idle');
  // Typed explicitly: LAUNCH_CONFIG is `as const`, so inference would pin this
  // to the literal 5 and reject every value the countdown actually takes.
  const [count, setCount] = useState<number>(countdownFrom);
  const [flash, setFlash] = useState(false);
  const [confettiBursts, setConfettiBursts] = useState(0);

  const reduced = useReducedMotion();
  const { prime, tick, impact } = useLaunchAudio(audioEnabled && !reduced);

  /*
    Every timer and frame handle this component owns. React 18's development
    double-mount runs effects twice, and a ceremony that fires two overlapping
    countdowns in front of an audience is not something to discover on the day -
    so teardown is explicit and covers all of them.
  */
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const timeoutsRef = useRef<ReturnType<typeof setTimeout>[]>([]);
  /** Guards against a double click landing before the disabled prop applies. */
  const startedRef = useRef(false);
  /** Highest second already sounded, so one tick plays per number. */
  const lastTickRef = useRef<number | null>(null);

  const after = useCallback((ms: number, fn: () => void) => {
    const id = setTimeout(fn, ms);
    timeoutsRef.current.push(id);
    return id;
  }, []);

  const stopCountdown = useCallback(() => {
    if (intervalRef.current !== null) {
      clearInterval(intervalRef.current);
      intervalRef.current = null;
    }
  }, []);

  useEffect(() => {
    return () => {
      stopCountdown();
      timeoutsRef.current.forEach(clearTimeout);
      timeoutsRef.current = [];
    };
  }, [stopCountdown]);

  const finish = useCallback(() => {
    setPhase('finale');
    setConfettiBursts((n) => n + 1);
    impact();

    if (!reduced) {
      setFlash(true);
      after(420, () => setFlash(false));
    }

    after(finaleHoldMs, () => {
      setPhase('transitioning');
      // The navigation is deliberately deferred until the cover has finished
      // growing, so the audience sees an intentional hand-off rather than the
      // browser abruptly swapping pages.
      after(transitionMs, () => {
        window.location.assign(targetUrl);
      });
    });
  }, [after, impact, reduced]);

  const start = useCallback(() => {
    if (startedRef.current) return;
    startedRef.current = true;

    prime();
    setPhase('counting');
    setCount(countdownFrom);
    lastTickRef.current = null;
    // Confetti begins with the countdown, not after it - the celebration should
    // already be under way as the numbers fall.
    setConfettiBursts((n) => n + 1);

    /*
      The number shown is always derived from a timestamp, never accumulated by
      counting ticks - so the countdown cannot drift, and it lands on zero at
      exactly five seconds however busy the machine was in between.

      The driver is an interval rather than requestAnimationFrame on purpose.
      rAF stops completely while a tab is not visible: if the presenter's
      browser lost focus - a second display, an alt-tab, a notification taking
      focus - the countdown would freeze mid-ceremony and only resume when the
      window came back. A timer keeps running (throttled at worst), and because
      the value is read from the clock, a throttled tick still shows the right
      number.
    */
    const startedAt = performance.now();

    const advance = () => {
      const elapsed = performance.now() - startedAt;
      const remaining = Math.ceil((countdownFrom * 1000 - elapsed) / 1000);

      if (remaining <= 0) {
        stopCountdown();
        setCount(0);
        finish();
        return;
      }

      setCount((prev) => (prev === remaining ? prev : remaining));

      if (lastTickRef.current !== remaining) {
        lastTickRef.current = remaining;
        tick(remaining);
      }
    };

    advance();
    intervalRef.current = setInterval(advance, 100);
  }, [finish, prime, stopCountdown, tick]);

  const counting = phase === 'counting';
  const finale = phase === 'finale' || phase === 'transitioning';
  const leaving = phase === 'transitioning';

  return (
    <main
      className="relative flex min-h-dvh flex-col items-center justify-center overflow-hidden px-6 py-12"
      // The whole stage scales up fractionally as it hands off, which reads as
      // moving *into* the new site rather than away from this one.
      style={{
        transform: leaving ? 'scale(1.06)' : 'scale(1)',
        opacity: leaving ? 0 : 1,
        transition: reduced
          ? `opacity ${transitionMs}ms linear`
          : `transform ${transitionMs}ms cubic-bezier(0.4, 0, 0.2, 1), opacity ${transitionMs}ms ease-in`,
      }}
    >
      <QuantumField intensity={counting ? 1.5 : finale ? 1.9 : 1} paused={reduced} />
      <Snowfall intensity={counting ? 1.45 : finale ? 1.8 : 1} paused={reduced} />
      <ConfettiCanvas active={counting} fireKey={reduced ? 0 : confettiBursts} />

      {/* Launch flash. Bright but brief, and never shown under reduced motion. */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-40 bg-white"
        style={{
          opacity: flash ? 0.82 : 0,
          transition: flash ? 'opacity 90ms ease-out' : 'opacity 420ms ease-out',
        }}
      />

      {/* Screen-reader narration of a purely visual sequence. */}
      <div aria-live="assertive" role="status" className="sr-only">
        {counting ? `Launching in ${count}` : ''}
        {phase === 'finale'
          ? `${branding.finaleLine}. Opening the 30 days Techno-Intellect Challenge website.`
          : ''}
      </div>

      {/*
        The finale is a viewport-centred overlay rather than another item in the
        column. The branding above it only fades - it keeps its layout space -
        so rendering the closing line in the flow left it sitting in the lower
        third of the screen instead of dead centre, which is the one moment that
        has to be perfectly composed.
      */}
      {finale && (
        <div className="pointer-events-none fixed inset-0 z-20 flex items-center justify-center px-8">
          <h2
            className={
              reduced
                ? 'font-display max-w-[22ch] text-center text-[clamp(1.6rem,5.2vw,4rem)] font-bold leading-[1.12] tracking-[0.04em] text-balance text-white'
                : 'font-display animate-finale max-w-[22ch] text-center text-[clamp(1.6rem,5.2vw,4rem)] font-bold leading-[1.12] tracking-[0.04em] text-balance text-white'
            }
            style={{
              textShadow: '0 0 40px rgba(34,211,238,0.5), 0 0 120px rgba(139,92,246,0.4)',
            }}
          >
            {branding.finaleLine}
          </h2>
        </div>
      )}

      <div className="relative z-20 flex w-full max-w-5xl flex-col items-center text-center">
        {/* ---------- Branding ---------- */}
        <header
          className="flex flex-col items-center transition-all duration-700"
          style={{
            opacity: finale ? 0 : 1,
            transform: finale ? 'translateY(-24px)' : 'translateY(0)',
          }}
        >
          <p className="text-[clamp(0.65rem,1.1vw,0.85rem)] font-medium uppercase tracking-[0.38em] text-cyan-300/85">
            {branding.institution}
          </p>

          <h1 className="mt-4 font-display font-bold leading-[1.16] tracking-tight text-white">
            <span className="block whitespace-nowrap text-[clamp(0.95rem,3.3vw,2.55rem)]">
              {branding.titleLine1}
            </span>
            <span className="mt-1.5 block text-[clamp(0.8rem,1.5vw,1.15rem)] font-medium uppercase tracking-[0.3em] text-slate-300/85">
              {branding.titleConnector1}
            </span>
            <span className="mt-1 block bg-gradient-to-r from-cyan-300 via-sky-200 to-violet-300 bg-clip-text text-[clamp(1.15rem,3.2vw,2.55rem)] text-transparent">
              {branding.titleLine2}
            </span>
            <span className="mt-1.5 block text-[clamp(0.8rem,1.5vw,1.15rem)] font-medium uppercase tracking-[0.3em] text-slate-300/85">
              {branding.titleConnector2}
            </span>
            <span className="mt-1 block text-[clamp(1.45rem,4.1vw,3.3rem)] text-white">
              {branding.titleLine3}
            </span>
          </h1>

          <div className="mt-5 flex items-center gap-4" aria-hidden="true">
            <span className="h-px w-12 bg-gradient-to-r from-transparent to-white/30 sm:w-20" />
            <span className="h-1.5 w-1.5 rotate-45 bg-cyan-300/70" />
            <span className="h-px w-12 bg-gradient-to-l from-transparent to-white/30 sm:w-20" />
          </div>

          <p className="mt-5 text-[clamp(0.8rem,1.5vw,1.05rem)] font-light tracking-[0.28em] text-slate-300/90 uppercase">
            {branding.subtitle}
          </p>
        </header>

        {/* ---------- Stage: button, then countdown, then the line ---------- */}
        <div className="relative mt-[clamp(2rem,5vh,3.5rem)] flex h-[clamp(7rem,24vh,16rem)] w-full items-center justify-center">
          {/* Button */}
          <div
            className="absolute inset-0 flex items-center justify-center transition-all duration-500"
            style={{
              opacity: phase === 'idle' ? 1 : 0,
              transform: phase === 'idle' ? 'scale(1)' : 'scale(0.92)',
              pointerEvents: phase === 'idle' ? 'auto' : 'none',
            }}
          >
            <button
              type="button"
              onClick={start}
              disabled={phase !== 'idle'}
              aria-label="Launch the 30 days Techno-Intellect Challenge website"
              className="group relative cursor-pointer rounded-full border border-cyan-300/40 bg-white/[0.06] px-[clamp(2rem,5vw,3.75rem)] py-[clamp(1rem,2.2vw,1.5rem)] font-display text-[clamp(0.95rem,2.1vw,1.4rem)] font-semibold tracking-[0.14em] text-white shadow-[0_0_50px_-12px_rgba(34,211,238,0.55)] outline-none backdrop-blur-md transition-all duration-300 hover:border-cyan-200/80 hover:bg-white/[0.12] hover:shadow-[0_0_70px_-8px_rgba(34,211,238,0.75)] focus-visible:ring-4 focus-visible:ring-cyan-300/60 focus-visible:ring-offset-4 focus-visible:ring-offset-[#05070f] active:scale-[0.98] disabled:cursor-not-allowed motion-safe:hover:-translate-y-0.5"
            >
              {/* Slow halo, so the button reads as live on a projector. */}
              <span
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 rounded-full opacity-70 motion-safe:animate-pulse-ring"
                style={{ boxShadow: '0 0 0 1px rgba(34,211,238,0.25)' }}
              />
              <span className="relative flex items-center gap-3">
                <span aria-hidden="true" className="text-[1.15em] leading-none motion-safe:transition-transform motion-safe:duration-300 motion-safe:group-hover:-translate-y-0.5">
                  🚀
                </span>
                {branding.buttonLabel}
              </span>
            </button>
          </div>

          {/* Countdown */}
          {counting && (
            <div className="absolute inset-0 flex items-center justify-center">
              <span
                // Keying on the number restarts the animation for each digit,
                // which is what makes 5-4-3-2-1 read as five distinct beats
                // instead of one element quietly changing its text.
                key={count}
                className={
                  reduced
                    ? 'font-display text-[min(clamp(5rem,20vw,14rem),34vh)] font-bold leading-none text-white tabular-nums'
                    : 'font-display animate-count-in text-[min(clamp(5rem,20vw,14rem),34vh)] font-bold leading-none text-white tabular-nums'
                }
                style={{
                  textShadow:
                    '0 0 28px rgba(34,211,238,0.55), 0 0 90px rgba(139,92,246,0.35)',
                }}
              >
                {count}
              </span>
            </div>
          )}

        </div>

        {/* One quiet line of context under the stage; nothing else. */}
        <div
          className="mt-8 space-y-1.5 text-center transition-opacity duration-500"
          style={{ opacity: phase === 'idle' ? 1 : 0 }}
        >
          <p className="text-[clamp(0.68rem,1.1vw,0.88rem)] font-medium tracking-[0.18em] text-slate-300/80 uppercase">
            {branding.universityFull}
          </p>
          <p className="text-[clamp(0.62rem,0.95vw,0.78rem)] font-light tracking-[0.14em] text-slate-400/70">
            {branding.venue}
          </p>
        </div>
      </div>
    </main>
  );
}
