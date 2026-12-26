'use client';

import React from 'react';
import { motion } from 'framer-motion';
import { Globe, Megaphone } from 'lucide-react';
import { BlurFade, WordReveal } from './motion';

interface RoadmapStep {
  date: string;
  title: string;
  subtitle: string;
  color: string;
}

const ALL_STEPS: RoadmapStep[] = [
  { date: '26-12-2026', title: 'Challenge Launch', subtitle: 'Techno-Intellect Challenge · Frontier AP', color: '#354F5E' },
  { date: '28-12-2026', title: 'Last Date for Registration', subtitle: 'Teams of up to 5 students', color: '#199AD6' },
  { date: '02-01-2027', title: 'Phase-1 Submissions', subtitle: 'Real-time problem identification', color: '#1E3A4C' },
  { date: '03-01-2027', title: 'Phase-1 Results', subtitle: 'Shortlist for Quarter-Finals', color: '#199AD6' },
  { date: '19-01-2027', title: 'Phase-2 Evaluation', subtitle: 'Quarter-Finals · Concept of solution', color: '#EB711D' },
  { date: '20-01-2027', title: 'Phase-2 Results', subtitle: 'Qualified for Semi-Finals', color: '#5B3AE8' },
  { date: '22-01-2027', title: 'Phase-3 Evaluation', subtitle: 'Semi-Finals · Solution prototype', color: '#EB711D' },
  { date: '23-01-2027', title: 'Phase-3 Results', subtitle: 'Finalists announced', color: '#5B3AE8' },
  { date: '25-01-2027', title: 'Phase-4 Grand Finale', subtitle: 'Advanced prototype evaluation', color: '#E63946' },
  { date: '26-01-2027', title: 'Final Results', subtitle: 'Top 20, Top 10 & Top 5 teams', color: '#1E3A4C' },
];

/** Exact right-pointing chevron path */
function rightChevron(x1: number, x2: number, y: number, h: number, tip = 24, notchedStart = true) {
  const my = y + h / 2;
  const startNotch = notchedStart ? `${x1 + tip},${my}` : `${x1},${my}`;
  return `M ${x1},${y} L ${x2 - tip},${y} L ${x2},${my} L ${x2 - tip},${y + h} L ${x1},${y + h} L ${startNotch} Z`;
}

/** Exact left-pointing chevron path */
function leftChevron(x1: number, x2: number, y: number, h: number, tip = 24) {
  const my = y + h / 2;
  return `M ${x1 + tip},${y} L ${x2},${y} L ${x2 - tip},${my} L ${x2},${y + h} L ${x1 + tip},${y + h} L ${x1},${my} Z`;
}

export function ThirtyDayTimeline() {
  const H = 52;
  const Y1 = 16;   // center 42
  const Y2 = 168;  // center 194  (R = (194 - 42)/2 = 76)
  const Y3 = 320;  // center 346  (R = (346 - 194)/2 = 76)

  return (
    <section id="timeline" className="border-b border-line bg-canvas overflow-hidden">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 py-8 sm:py-10">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-3 pb-5">
          <div className="max-w-xl">
            <BlurFade y={8}>
              <p className="text-[12px] font-semibold uppercase tracking-[0.08em] text-brand">
                Official Schedule
              </p>
            </BlurFade>
            <h2 className="mt-2 text-[30px] sm:text-[40px] font-bold leading-[1.1] tracking-[-0.03em] text-ink">
              <WordReveal text="30-day roadmap" stagger={0.05} />
            </h2>
          </div>
          <BlurFade delay={0.1}>
            <p className="max-w-sm text-[14.5px] leading-[1.55] text-muted">
              Complete schedule from launch on 26-12-2026 to final results announcement on
              26-01-2027.
            </p>
          </BlurFade>
        </div>

        {/* Desktop Pixel-Exact SVG Serpentine Chevron Roadmap */}
        <BlurFade className="hidden lg:block">
          <div className="relative mx-auto w-full max-w-[1080px]">
            <svg
              viewBox="0 0 1100 455"
              className="block h-auto w-full overflow-visible"
              role="img"
              aria-label="30-day hackathon roadmap from 26-12-2026 to 26-01-2027"
            >
              {/* Right U-turn curve connecting Row 1 -> Row 2 (exact radius 76, strokeWidth 52) */}
              <path
                d="M 810 42 L 850 42 A 76 76 0 0 1 850 194 L 810 194"
                fill="none"
                stroke="#199AD6"
                strokeWidth="52"
                strokeLinecap="butt"
              />
              {/* Left U-turn curve connecting Row 2 -> Row 3 (exact radius 76, strokeWidth 52) */}
              <path
                d="M 290 194 L 250 194 A 76 76 0 0 0 250 346 L 290 346"
                fill="none"
                stroke="#5B3AE8"
                strokeWidth="52"
                strokeLinecap="butt"
              />

              {/* Row 1 (Left -> Right): painted right-to-left so arrowheads sit on top cleanly */}
              <path d={rightChevron(612, 850, Y1, H)} fill="#1E3A4C" />
              <path d={rightChevron(398, 636, Y1, H)} fill="#199AD6" />
              <path d={rightChevron(184, 422, Y1, H)} fill="#354F5E" />

              {/* Row 2 (Right -> Left): painted left-to-right so arrowheads point cleanly into bends */}
              <path d={leftChevron(250, 474, Y2, H)} fill="#EB711D" />
              <path d={leftChevron(450, 674, Y2, H)} fill="#5B3AE8" />
              <path d={leftChevron(650, 862, Y2, H)} fill="#EB711D" />

              {/* Row 3 (Left -> Right) */}
              <path d={rightChevron(506, 780, Y3, H)} fill="#1E3A4C" />
              <path d={rightChevron(250, 530, Y3, H, 24, false)} fill="#E63946" />

              {/* Date Labels inside chevrons */}
              <g fontFamily="var(--font-jakarta), system-ui, sans-serif" fontSize="14" fontWeight="700" fill="#FFFFFF" textAnchor="middle" dominantBaseline="central">
                {/* Row 1 */}
                <text x="303" y={Y1 + H / 2}>26-12-2026</text>
                <text x="517" y={Y1 + H / 2}>28-12-2026</text>
                <text x="731" y={Y1 + H / 2}>02-01-2027</text>
                {/* Row 2 */}
                <text x="756" y={Y2 + H / 2}>19-01-2027</text>
                <text x="562" y={Y2 + H / 2}>20-01-2027</text>
                <text x="362" y={Y2 + H / 2}>22-01-2027</text>
                {/* Row 3 */}
                <text x="390" y={Y3 + H / 2}>25-01-2027</text>
                <text x="643" y={Y3 + H / 2}>26-01-2027</text>
              </g>
            </svg>

            {/* Right Curve Icon Badge (centered inside hollow bend at 850/1100, 118/455) */}
            <motion.div
              initial={{ scale: 0.8, opacity: 0 }}
              whileInView={{ scale: 1, opacity: 1 }}
              viewport={{ once: true }}
              transition={{ duration: 0.4, delay: 0.15 }}
              style={{ left: '77.27%', top: '25.93%' }}
              className="pointer-events-none absolute -translate-x-1/2 -translate-y-1/2 flex h-14 w-14 items-center justify-center rounded-full border-[5px] border-[#43C6AC] bg-[#199AD6] text-white shadow-md"
            >
              <Globe className="h-6 w-6" />
            </motion.div>

            {/* Left Curve Icon Badge (centered inside hollow bend at 250/1100, 270/455) */}
            <motion.div
              initial={{ scale: 0.8, opacity: 0 }}
              whileInView={{ scale: 1, opacity: 1 }}
              viewport={{ once: true }}
              transition={{ duration: 0.4, delay: 0.25 }}
              style={{ left: '22.73%', top: '59.34%' }}
              className="pointer-events-none absolute -translate-x-1/2 -translate-y-1/2 flex h-14 w-14 items-center justify-center rounded-full border-[5px] border-[#3FA7A3] bg-[#1E3A4C] text-white shadow-md"
            >
              <Megaphone className="h-6 w-6" />
            </motion.div>

            {/* Crisp HTML Caption Labels (exact percentage alignment, zero overlap!) */}
            {/* Row 1 captions */}
            <div style={{ left: '16.7%', width: '21.6%', top: '18.2%' }} className="absolute text-center px-1">
              <div className="text-[14px] font-bold text-ink leading-tight">Challenge Launch</div>
              <div className="mt-0.5 text-[12px] font-medium text-muted leading-tight">Techno-Intellect Challenge · Frontier AP</div>
            </div>
            <div style={{ left: '36.2%', width: '21.6%', top: '18.2%' }} className="absolute text-center px-1">
              <div className="text-[14px] font-bold text-[#199AD6] leading-tight">Last Date for Registration</div>
              <div className="mt-0.5 text-[12px] font-medium text-muted leading-tight">Teams of up to 5 students</div>
            </div>
            <div style={{ left: '55.6%', width: '21.6%', top: '18.2%' }} className="absolute text-center px-1">
              <div className="text-[14px] font-bold text-ink leading-tight">Phase-1 Submissions</div>
              <div className="mt-0.5 text-[12px] font-medium text-muted leading-tight">Real-time problem identification</div>
            </div>

            {/* Right Curve caption (well clear of outer arc edge at 86.5%!) */}
            <div style={{ left: '88.2%', width: '11.8%', top: '18.5%' }} className="absolute text-left">
              <div className="text-[12.5px] font-bold text-[#199AD6] tabular-nums">03-01-2027</div>
              <div className="mt-0.5 text-[13.5px] font-bold text-ink leading-tight">Phase-1 Results</div>
              <div className="mt-0.5 text-[11.5px] text-muted leading-tight">Shortlist for Quarter-Finals</div>
            </div>

            {/* Row 2 captions */}
            <div style={{ left: '22.7%', width: '20.4%', top: '51.6%' }} className="absolute text-center px-1">
              <div className="text-[14px] font-bold text-[#EB711D] leading-tight">Phase-3 Evaluation</div>
              <div className="mt-0.5 text-[12px] font-medium text-muted leading-tight">Semi-Finals · Solution prototype</div>
            </div>
            <div style={{ left: '40.9%', width: '20.4%', top: '51.6%' }} className="absolute text-center px-1">
              <div className="text-[14px] font-bold text-[#5B3AE8] leading-tight">Phase-2 Results</div>
              <div className="mt-0.5 text-[12px] font-medium text-muted leading-tight">Qualified for Semi-Finals</div>
            </div>
            <div style={{ left: '59.1%', width: '20.4%', top: '51.6%' }} className="absolute text-center px-1">
              <div className="text-[14px] font-bold text-[#EB711D] leading-tight">Phase-2 Evaluation</div>
              <div className="mt-0.5 text-[12px] font-medium text-muted leading-tight">Quarter-Finals · Concept of solution</div>
            </div>

            {/* Left Curve caption (well clear of outer arc edge at 13.5%!) */}
            <div style={{ left: '0%', width: '12.2%', top: '51.8%' }} className="absolute text-right">
              <div className="text-[12.5px] font-bold text-[#5B3AE8] tabular-nums">23-01-2027</div>
              <div className="mt-0.5 text-[13.5px] font-bold text-ink leading-tight">Phase-3 Results</div>
              <div className="mt-0.5 text-[11.5px] text-muted leading-tight">Finalists announced</div>
            </div>

            {/* Row 3 captions */}
            <div style={{ left: '22.7%', width: '25.4%', top: '84.6%' }} className="absolute text-center px-1">
              <div className="text-[14px] font-bold text-[#E63946] leading-tight">Phase-4 Grand Finale</div>
              <div className="mt-0.5 text-[12px] font-medium text-muted leading-tight">Advanced prototype evaluation</div>
            </div>
            <div style={{ left: '46.0%', width: '25.0%', top: '84.6%' }} className="absolute text-center px-1">
              <div className="text-[14px] font-bold text-ink leading-tight">Final Results Announcement</div>
              <div className="mt-0.5 text-[12px] font-medium text-muted leading-tight">Top 20, Top 10 &amp; Top 5 teams</div>
            </div>
          </div>
        </BlurFade>

        {/* Mobile & Tablet Clean Connected Vertical Chevron Timeline */}
        <div className="lg:hidden space-y-2.5">
          {ALL_STEPS.map((step, idx) => (
            <motion.div
              key={`${step.date}-${step.title}`}
              initial={{ opacity: 0, y: 12 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.35, delay: idx * 0.03 }}
              className="flex items-stretch gap-2.5"
            >
              <div
                className="flex w-[112px] shrink-0 items-center justify-center rounded-l-md px-2 py-3 text-center text-[12px] font-bold text-white tabular-nums"
                style={{
                  backgroundColor: step.color,
                  clipPath: 'polygon(0% 0%, 88% 0%, 100% 50%, 88% 100%, 0% 100%)',
                }}
              >
                {step.date}
              </div>
              <div className="flex flex-1 flex-col justify-center rounded-r-md border border-line bg-surface px-3.5 py-2.5">
                <div className="text-[14px] font-bold text-ink leading-snug">{step.title}</div>
                <div className="mt-0.5 text-[12px] font-medium text-muted leading-snug">
                  {step.subtitle}
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
