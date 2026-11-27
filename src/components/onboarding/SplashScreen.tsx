import { useEffect, useState } from 'react';

interface SplashScreenProps {
  isAppReady: boolean;
  animationsEnabled?: boolean;
  onFinish: () => void;
}

const LETTERS = ['D', 'A', 'Y', 'F', 'L', 'O', 'W'];

export function SplashScreen({
  isAppReady,
  animationsEnabled = true,
  onFinish,
}: SplashScreenProps) {
  const [minDurationDone, setMinDurationDone] = useState(false);
  const [exiting, setExiting] = useState(false);

  const prefersReducedMotion =
    typeof window !== 'undefined' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const skipMotion = !animationsEnabled || prefersReducedMotion;

  useEffect(() => {
    const timer = window.setTimeout(
      () => {
        setMinDurationDone(true);
      },
      skipMotion ? 450 : 2550
    );
    return () => window.clearTimeout(timer);
  }, [skipMotion]);

  useEffect(() => {
    if (!minDurationDone || !isAppReady) return;
    setExiting(true);
    const doneTimer = window.setTimeout(
      () => {
        onFinish();
      },
      skipMotion ? 150 : 420
    );
    return () => window.clearTimeout(doneTimer);
  }, [minDurationDone, isAppReady, onFinish, skipMotion]);

  return (
    <div
      className={`fixed inset-0 z-50 bg-[#101114] flex flex-col items-center justify-center overflow-hidden select-none transition-all duration-400 ${
        exiting ? 'opacity-0 scale-[1.02] pointer-events-none' : 'opacity-100 scale-100'
      }`}
      aria-label="DayFlow loading screen"
    >
      {/* Step 1: Subtle animated violet radial gradient */}
      <div
        className="splash-glow absolute w-[420px] h-[420px] sm:w-[560px] sm:h-[560px] rounded-full pointer-events-none"
        style={{
          background:
            'radial-gradient(circle, rgba(139,124,255,0.22) 0%, rgba(139,124,255,0.06) 45%, rgba(16,17,20,0) 72%)',
        }}
      />

      <div className="relative z-10 flex flex-col items-center text-center px-6">
        {/* Step 2: DayFlow Geometric Logo Reveal */}
        <div
          className="splash-logo w-20 h-20 sm:w-24 sm:h-24 rounded-3xl bg-[#191B21] border border-[#292C34] flex items-center justify-center mb-7"
          style={{
            boxShadow:
              '0 0 40px rgba(139, 124, 255, 0.28), 0 12px 32px rgba(0, 0, 0, 0.5)',
          }}
        >
          <svg viewBox="0 0 64 64" className="w-12 h-12 sm:w-14 sm:h-14" fill="none">
            <circle cx="32" cy="32" r="21" stroke="#292C34" strokeWidth="4.5" />
            <path
              d="M32 11 A21 21 0 1 1 13.8 42.5"
              stroke="#8B7CFF"
              strokeWidth="4.5"
              strokeLinecap="round"
            />
            <path
              d="M23.5 32.5 L29.5 38.5 L42 25"
              stroke="#22C55E"
              strokeWidth="4.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </div>

        {/* Step 3: Brand Name DAYFLOW letter-by-letter */}
        <h1 className="text-3xl sm:text-4xl font-bold tracking-[0.28em] pl-[0.28em] text-white">
          {LETTERS.map((char, idx) => (
            <span
              key={idx}
              className={`splash-letter ${
                idx >= 3 ? 'text-[#C4BCFF]' : 'text-white'
              }`}
              style={{
                animationDelay: `${0.62 + idx * 0.11}s`,
              }}
            >
              {char}
            </span>
          ))}
        </h1>

        {/* Step 4: Tagline */}
        <p className="splash-tagline text-sm sm:text-base text-[#9CA3AF] mt-3 font-medium tracking-wide">
          Make Every Day Count.
        </p>
      </div>
    </div>
  );
}
