import React from 'react';
import { StageTheme } from '../types';

interface StageBackgroundProps {
  theme: StageTheme;
  children: React.ReactNode;
}

const THEME_GRADIENTS: Record<StageTheme, string> = {
  garden: 'linear-gradient(180deg, #bae6fd 0%, #e0f2fe 45%, #bbf7d0 72%, #4ade80 100%)',
  sky: 'linear-gradient(180deg, #38bdf8 0%, #7dd3fc 52%, #e0f2fe 100%)',
  meadow: 'linear-gradient(180deg, #7dd3fc 0%, #dbeafe 48%, #a7f3d0 76%, #22c55e 100%)',
  beach: 'linear-gradient(180deg, #38bdf8 0%, #bae6fd 44%, #fde68a 68%, #f59e0b 100%)',
  jungle: 'linear-gradient(180deg, #6ee7b7 0%, #a7f3d0 40%, #34d399 78%, #059669 100%)',
  sea: 'linear-gradient(180deg, #0ea5e9 0%, #0284c7 48%, #0369a1 82%, #1e3a8a 100%)',
  vineyard: 'linear-gradient(180deg, #fde68a 0%, #fef3c7 35%, #d8b4fe 68%, #4ade80 100%)',
  farm: 'linear-gradient(180deg, #7dd3fc 0%, #fef08a 52%, #86efac 78%, #22c55e 100%)',
  parlor: 'linear-gradient(180deg, #fce7f3 0%, #fbcfe8 52%, #fde68a 100%)',
  kitchen: 'linear-gradient(180deg, #fef9c3 0%, #ffedd5 55%, #fed7aa 100%)',
  night: 'linear-gradient(180deg, #0f172a 0%, #1e1b4b 52%, #312e81 82%, #1e293b 100%)',
  ice: 'linear-gradient(180deg, #bae6fd 0%, #e0f2fe 45%, #f0f9ff 72%, #7dd3fc 100%)',
  royal: 'linear-gradient(180deg, #c4b5fd 0%, #ede9fe 48%, #fde68a 100%)',
  safari: 'linear-gradient(180deg, #fdba74 0%, #fde68a 50%, #f59e0b 78%, #a16207 100%)',
  rain: 'linear-gradient(180deg, #64748b 0%, #94a3b8 48%, #cbd5e1 80%, #475569 100%)',
  road: 'linear-gradient(180deg, #7dd3fc 0%, #bbf7d0 45%, #4ade80 65%, #334155 100%)',
  music: 'linear-gradient(180deg, #fecaca 0%, #fef08a 34%, #bbf7d0 67%, #bfdbfe 100%)',
  playroom: 'linear-gradient(180deg, #ddd6fe 0%, #fbcfe8 52%, #fef08a 100%)',
};

export const StageBackground: React.FC<StageBackgroundProps> = ({ theme, children }) => {
  const isNight = theme === 'night';
  const isSea = theme === 'sea';

  return (
    <div
      className="relative min-h-screen w-full overflow-hidden flex flex-col"
      style={{ background: THEME_GRADIENTS[theme] }}
    >
      {/* Ambient decorative SVG scenery (zero external images) */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
        {isNight ? (
          <>
            <div className="absolute top-12 right-12 w-20 h-20 rounded-full bg-yellow-100 shadow-[0_0_40px_rgba(254,240,138,0.65)]" />
            <div className="absolute top-10 right-8 w-16 h-16 rounded-full bg-[#1e1b4b]" />
            {[15, 28, 42, 60, 74, 88].map((left, idx) => (
              <span
                key={idx}
                className="absolute text-yellow-200 animate-twinkle"
                style={{ left: `${left}%`, top: `${12 + (idx % 3) * 14}%`, fontSize: `${12 + (idx % 2) * 8}px`, animationDelay: `${idx * 0.3}s` }}
              >
                ✦
              </span>
            ))}
          </>
        ) : isSea ? (
          <>
            {[10, 26, 48, 72, 86].map((left, i) => (
              <div
                key={i}
                className="absolute rounded-full border-2 border-white/40 bg-white/15 animate-float-slow"
                style={{
                  left: `${left}%`,
                  bottom: `${18 + (i % 3) * 22}%`,
                  width: `${16 + (i % 3) * 14}px`,
                  height: `${16 + (i % 3) * 14}px`,
                  animationDelay: `${i * 0.5}s`,
                }}
              />
            ))}
            <div className="absolute bottom-0 inset-x-0 h-16 bg-amber-200/35 rounded-t-[50%]" />
          </>
        ) : (
          <>
            {/* Smiling sun in top corner for bright themes */}
            {theme !== 'rain' && (
              <div className="absolute top-16 right-8 w-16 h-16 rounded-full bg-amber-300 shadow-[0_0_45px_rgba(251,191,36,0.65)] opacity-90" />
            )}
            {/* Fluffy CSS clouds */}
            <div className="absolute top-20 left-[6%] animate-float-cloud opacity-85">
              <div className="relative w-24 h-8 bg-white rounded-full shadow-sm">
                <div className="absolute -top-4 left-3 w-10 h-10 bg-white rounded-full" />
                <div className="absolute -top-6 left-9 w-12 h-12 bg-white rounded-full" />
              </div>
            </div>
            <div className="absolute top-32 right-[18%] animate-float-cloud opacity-75" style={{ animationDelay: '2s' }}>
              <div className="relative w-20 h-7 bg-white rounded-full shadow-sm">
                <div className="absolute -top-3 left-2 w-8 h-8 bg-white rounded-full" />
                <div className="absolute -top-5 left-7 w-10 h-10 bg-white rounded-full" />
              </div>
            </div>
          </>
        )}

        {/* Theme-specific 3D hills / floor cues */}
        {(theme === 'garden' || theme === 'meadow' || theme === 'farm' || theme === 'vineyard') && (
          <div className="absolute bottom-0 inset-x-0 h-24 bg-gradient-to-t from-green-600/40 to-transparent rounded-t-[60%]" />
        )}
        {theme === 'ice' && (
          <div className="absolute bottom-0 inset-x-0 h-24 bg-gradient-to-t from-white/70 to-sky-100/40 rounded-t-[40%]" />
        )}
      </div>

      {/* Main Content */}
      <div className="relative z-10 flex-1 flex flex-col w-full">{children}</div>
    </div>
  );
};
