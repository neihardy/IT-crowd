import { useEffect, useRef, useState } from 'react';

const INK = '#1d2a24';

const SHOUTS = [
  'This office is NOT clean!',
  'Who left crumbs by the printer?!',
  'The carpet is a disgrace!',
  'Clean desk policy! Read it!',
  'I want this floor spotless by Friday!',
  'Whose mug is growing a science project?!',
  'There is paper everywhere! PAPER!',
  'Site inspection! This office is NOT clean!',
];

const FIRST_DELAY_MIN = 3500;
const FIRST_DELAY_MAX = 8000;
const GAP_MIN = 9000;
const GAP_MAX = 18000;
const RUN_MS = 5600;

interface Run {
  id: number;
  text: string;
  direction: 'ltr' | 'rtl';
}

function randomBetween(min: number, max: number): number {
  return min + Math.random() * (max - min);
}

export function SiteManager() {
  const [run, setRun] = useState<Run | null>(null);
  const runId = useRef(0);

  useEffect(() => {
    let cancelled = false;
    let hideTimer = 0;
    let nextTimer = 0;

    const schedule = (delay: number) => {
      nextTimer = window.setTimeout(trigger, delay);
    };

    const trigger = () => {
      if (cancelled) return;
      const id = ++runId.current;
      const text = SHOUTS[Math.floor(Math.random() * SHOUTS.length)];
      const direction: Run['direction'] = Math.random() < 0.5 ? 'ltr' : 'rtl';
      setRun({ id, text, direction });
      hideTimer = window.setTimeout(() => {
        if (cancelled) return;
        setRun((current) => (current?.id === id ? null : current));
        schedule(randomBetween(GAP_MIN, GAP_MAX));
      }, RUN_MS);
    };

    schedule(randomBetween(FIRST_DELAY_MIN, FIRST_DELAY_MAX));
    return () => {
      cancelled = true;
      window.clearTimeout(hideTimer);
      window.clearTimeout(nextTimer);
    };
  }, []);

  if (!run) return null;

  return (
    <div key={run.id} className={`site-manager is-${run.direction}`} role="status" aria-live="polite">
      <span className="site-manager-shout">
        <span className="site-manager-role">Site Manager</span>
        <span className="site-manager-text">{run.text}</span>
      </span>
      <svg className="site-manager-art" viewBox="0 0 64 86" aria-hidden="true" focusable="false">
        <ellipse cx="33" cy="82" rx="17" ry="3.6" fill="rgba(15,23,19,.22)" />

        <g className="sm-leg sm-leg-b">
          <path d="M28 56L23 74" fill="none" stroke="#2E3945" strokeWidth="7.5" strokeLinecap="round" />
          <path
            d="M18 76c0-2 2-3.4 4.5-3.4h4.5c1.6 0 2.6 1 2.6 2.4V77c0 1.4-1 2-2.6 2h-6.4c-1.6 0-2.6-.8-2.6-2z"
            fill="#1C2421"
            stroke={INK}
            strokeWidth="1.8"
          />
        </g>

        <g className="sm-leg sm-leg-a">
          <path d="M37 56L43 74" fill="none" stroke="#3B4755" strokeWidth="7.5" strokeLinecap="round" />
          <path
            d="M38 76c0-1.8 1.8-3.2 4.4-3.2h5c1.6 0 2.6 1 2.6 2.4V77c0 1.4-1 2-2.6 2h-6.8c-1.6 0-2.6-.8-2.6-2z"
            fill="#1C2421"
            stroke={INK}
            strokeWidth="1.8"
          />
        </g>

        <g className="sm-arm sm-arm-b">
          <path d="M26 36L14 45" fill="none" stroke="#F5F0E7" strokeWidth="6.5" strokeLinecap="round" />
          <circle cx="13" cy="46" r="4" fill="#E7B38C" stroke={INK} strokeWidth="2" />
        </g>

        <g className="sm-body">
          <path
            d="M22 32c0-4 4-6 10-6s10 2 10 6l2 24H20z"
            fill="#F5F0E7"
            stroke={INK}
            strokeWidth="2.2"
            strokeLinejoin="round"
          />
          <path d="M22 33h7l1 22H20z" fill="#F2C14E" stroke={INK} strokeWidth="2" strokeLinejoin="round" />
          <path d="M42 33h-7l-1 22h10z" fill="#F2C14E" stroke={INK} strokeWidth="2" strokeLinejoin="round" />
          <path d="M21.5 42h6.5M36 42h6.5" fill="none" stroke="#FFFDF8" strokeWidth="3" strokeLinecap="round" />
          <path d="M32 33v22" stroke={INK} strokeWidth="1.4" opacity="0.3" />
          <path d="M32 32l2.4 3-2.4 8-2.4-8z" fill="#C84B3A" stroke={INK} strokeWidth="1.6" strokeLinejoin="round" />

          <circle cx="32" cy="21" r="10" fill="#E7B38C" stroke={INK} strokeWidth="2.2" />
          <path d="M26.4 19.2l3.8 1.5M37.6 19.2l-3.8 1.5" fill="none" stroke={INK} strokeWidth="1.9" strokeLinecap="round" />
          <circle cx="28" cy="22.6" r="1.2" fill={INK} />
          <circle cx="36" cy="22.6" r="1.2" fill={INK} />
          <ellipse cx="32" cy="27.8" rx="4.2" ry="2.8" fill="#7A2F22" stroke={INK} strokeWidth="1.6" />
          <path d="M29.3 26.8h5.4" fill="none" stroke="#FFFDF8" strokeWidth="1.4" strokeLinecap="round" />
          <path
            d="M27.6 25.1c1.4-1.2 2.8-1.2 4.4 0 1.6-1.2 3-1.2 4.4 0"
            fill="none"
            stroke={INK}
            strokeWidth="1.8"
            strokeLinecap="round"
          />

          <path
            d="M20.5 16.5c0-7 4.6-11.5 11.5-11.5s11.5 4.5 11.5 11.5z"
            fill="#F2C14E"
            stroke={INK}
            strokeWidth="2.2"
            strokeLinejoin="round"
          />
          <rect x="17.5" y="14.8" width="29" height="5" rx="2.5" fill="#E0AE3A" stroke={INK} strokeWidth="2" />
          <path d="M32 5.5v9" fill="none" stroke={INK} strokeWidth="1.6" opacity="0.35" />

          <g className="sm-arm sm-arm-a">
            <path d="M41 36l8 8" fill="none" stroke="#F5F0E7" strokeWidth="6.5" strokeLinecap="round" />
            <circle cx="50" cy="45" r="3.8" fill="#E7B38C" stroke={INK} strokeWidth="2" />
            <g transform="rotate(10 53 52)">
              <rect x="46" y="44" width="15" height="19" rx="2" fill="#B98453" stroke={INK} strokeWidth="1.9" />
              <rect x="48.5" y="47" width="10" height="12" rx="1" fill="#FFFDF8" stroke={INK} strokeWidth="1.2" />
              <path
                d="M50.2 50h6.6M50.2 53h6.6M50.2 56h4.4"
                fill="none"
                stroke="#8F887B"
                strokeWidth="1.2"
                strokeLinecap="round"
              />
              <rect x="50" y="42.4" width="7" height="3.2" rx="1.4" fill="#6B7A86" stroke={INK} strokeWidth="1.2" />
            </g>
          </g>
        </g>
      </svg>
    </div>
  );
}
