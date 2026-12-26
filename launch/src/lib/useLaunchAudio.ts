'use client';

import { useCallback, useEffect, useRef } from 'react';

/**
 * The ceremony's sound, synthesised with the Web Audio API.
 *
 * No audio files: nothing to host, nothing to fail to load on a venue's
 * network, and no delay between the click and the first tick. The context is
 * created inside the click handler, which is what keeps browsers from blocking
 * it - autoplay policies allow audio started by a user gesture.
 */
export function useLaunchAudio(enabled: boolean) {
  const ctxRef = useRef<AudioContext | null>(null);

  const context = useCallback(() => {
    if (!enabled) return null;
    if (!ctxRef.current) {
      const Ctor =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!Ctor) return null;
      ctxRef.current = new Ctor();
    }
    // Safari can hand back a suspended context even from a gesture.
    if (ctxRef.current.state === 'suspended') void ctxRef.current.resume();
    return ctxRef.current;
  }, [enabled]);

  /** Call once, from the click handler, before any sound is needed. */
  const prime = useCallback(() => {
    context();
  }, [context]);

  /** A short, dry tick for each second of the countdown. */
  const tick = useCallback(
    (secondsRemaining: number) => {
      const ctx = context();
      if (!ctx) return;

      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();

      // Each tick sits a little higher than the last, so the countdown is
      // audibly heading somewhere rather than just repeating.
      const step = Math.max(0, 5 - secondsRemaining);
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(660 + step * 60, now);

      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.exponentialRampToValueAtTime(0.16, now + 0.008);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.16);

      osc.connect(gain).connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.2);
    },
    [context]
  );

  /** The launch itself: a rising sweep into a soft, wide chord. */
  const impact = useCallback(() => {
    const ctx = context();
    if (!ctx) return;

    const now = ctx.currentTime;
    const master = ctx.createGain();
    master.gain.setValueAtTime(0.22, now);
    master.connect(ctx.destination);

    // Sweep up into the moment.
    const sweep = ctx.createOscillator();
    const sweepGain = ctx.createGain();
    sweep.type = 'sawtooth';
    sweep.frequency.setValueAtTime(180, now);
    sweep.frequency.exponentialRampToValueAtTime(900, now + 0.45);
    sweepGain.gain.setValueAtTime(0.0001, now);
    sweepGain.gain.exponentialRampToValueAtTime(0.10, now + 0.35);
    sweepGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.75);

    const lowpass = ctx.createBiquadFilter();
    lowpass.type = 'lowpass';
    lowpass.frequency.setValueAtTime(1400, now);
    sweep.connect(sweepGain).connect(lowpass).connect(master);
    sweep.start(now);
    sweep.stop(now + 0.8);

    // A major chord underneath it - celebratory without being a fanfare.
    const chord = [261.63, 329.63, 392.0, 523.25];
    chord.forEach((freq, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      const start = now + 0.34 + i * 0.035;

      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, start);
      gain.gain.setValueAtTime(0.0001, start);
      gain.gain.exponentialRampToValueAtTime(0.09, start + 0.05);
      gain.gain.exponentialRampToValueAtTime(0.0001, start + 2.0);

      osc.connect(gain).connect(master);
      osc.start(start);
      osc.stop(start + 2.1);
    });
  }, [context]);

  // An AudioContext is a real system resource; leaving one open per mount is
  // exactly the kind of leak that shows up as a dead sound card after a few
  // rehearsal runs.
  useEffect(() => {
    return () => {
      void ctxRef.current?.close().catch(() => {});
      ctxRef.current = null;
    };
  }, []);

  return { prime, tick, impact };
}
