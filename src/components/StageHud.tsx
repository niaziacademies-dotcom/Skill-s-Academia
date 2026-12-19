import React, { useMemo } from 'react';
import { Home, Volume2, VolumeX, Heart, RotateCcw, ArrowRight, Star, Sparkles } from 'lucide-react';
import { HeroPose, StageConfig } from '../types';
import { SkillFulBoy } from './SkillFulBoy';

interface TopBarProps {
  letter?: string;
  word?: string;
  score: number;
  hearts: number;
  maxHearts?: number;
  progressCurrent?: number;
  progressTarget?: number;
  soundEnabled: boolean;
  onSpeak?: () => void;
  onHome: () => void;
  onToggleSound: () => void;
}

export const StageTopBar: React.FC<TopBarProps> = ({
  letter,
  word,
  score,
  hearts,
  maxHearts = 3,
  progressCurrent,
  progressTarget,
  soundEnabled,
  onSpeak,
  onHome,
  onToggleSound,
}) => {
  return (
    <header className="relative z-30 flex items-center justify-between gap-2 px-3 py-2 sm:px-5 sm:py-3 bg-white/90 backdrop-blur-md border-b-4 border-sky-200 shadow-sm">
      {/* Home + Letter/Word */}
      <div className="flex items-center gap-2 sm:gap-3 min-w-0">
        <button
          onClick={onHome}
          aria-label="Home"
          className="btn-3d btn-3d-white w-11 h-11 rounded-2xl flex items-center justify-center shrink-0"
        >
          <Home className="w-5 h-5 text-sky-700" />
        </button>

        {letter && (
          <div className="flex items-center gap-2 min-w-0">
            <span className="font-display text-2xl sm:text-3xl font-bold text-indigo-700 leading-none whitespace-nowrap">
              {letter}
            </span>
            {word && (
              <span className="hidden xs:inline font-display text-base sm:text-xl font-semibold text-slate-700 truncate">
                {word}
              </span>
            )}
          </div>
        )}

        {onSpeak && (
          <button
            onClick={onSpeak}
            aria-label="Listen"
            className="btn-3d btn-3d-sky w-11 h-11 rounded-2xl flex items-center justify-center shrink-0"
          >
            <Volume2 className="w-5 h-5" />
          </button>
        )}
      </div>

      {/* Progress Dots/Count */}
      {progressTarget !== undefined && progressCurrent !== undefined && progressTarget > 0 && (
        <div className="hidden md:flex items-center gap-1.5 bg-slate-100 px-3 py-1.5 rounded-full">
          <Star className="w-4 h-4 text-amber-500 fill-amber-400" />
          <span className="font-display font-bold text-slate-800 tabular-nums text-sm">
            {progressCurrent} / {progressTarget}
          </span>
        </div>
      )}

      {/* Score + Hearts + Mute */}
      <div className="flex items-center gap-2 sm:gap-3 shrink-0">
        <div className="flex items-center gap-1 px-2.5 py-1 rounded-xl bg-amber-50 border-2 border-amber-200">
          <Star className="w-4 h-4 text-amber-500 fill-amber-400" />
          <span className="font-display font-bold text-amber-800 text-sm sm:text-base tabular-nums">
            {score}
          </span>
        </div>

        <div className="flex items-center gap-0.5" aria-label={`${hearts} hearts left`}>
          {Array.from({ length: maxHearts }).map((_, i) => (
            <Heart
              key={i}
              className={`w-5 h-5 sm:w-6 sm:h-6 transition-transform duration-200 ${
                i < hearts ? 'text-rose-500 fill-rose-500 scale-100' : 'text-slate-300 fill-slate-200 scale-90'
              }`}
            />
          ))}
        </div>

        <button
          onClick={onToggleSound}
          aria-label={soundEnabled ? 'Mute sound' : 'Unmute sound'}
          className="btn-3d btn-3d-white w-10 h-10 rounded-xl flex items-center justify-center shrink-0"
        >
          {soundEnabled ? <Volume2 className="w-4 h-4 text-slate-700" /> : <VolumeX className="w-4 h-4 text-rose-500" />}
        </button>
      </div>
    </header>
  );
};

interface StageIntroCardProps {
  stage: StageConfig;
  onStart: () => void;
  onSpeak: () => void;
}

export const StageIntroCard: React.FC<StageIntroCardProps> = ({ stage, onStart, onSpeak }) => {
  return (
    <div className="flex-1 flex items-center justify-center p-4 sm:p-6">
      <div className="card-3d rounded-[2rem] w-full max-w-xl p-5 sm:p-7 text-center animate-pop-in relative overflow-hidden">
        {/* Big Letter & Word showcase */}
        <div className="flex flex-col sm:flex-row items-center justify-center gap-4 sm:gap-7 mb-4">
          <div className="flex flex-col items-center">
            <div
              className="font-display font-bold text-6xl sm:text-7xl leading-none tracking-tight select-none"
              style={{ color: stage.color, textShadow: '0 4px 0 rgba(15,23,42,0.12)' }}
            >
              {stage.letter} {stage.lower}
            </div>
            <span className="mt-1 text-sm font-bold text-slate-500">
              Sound: <span className="text-slate-800">{stage.phonics}</span>
            </span>
          </div>

          <div
            className="w-28 h-28 sm:w-32 sm:h-32 rounded-3xl flex items-center justify-center text-6xl sm:text-7xl shadow-inner border-4 border-white"
            style={{ backgroundColor: stage.accent }}
          >
            <span className="animate-float-slow">{stage.emoji}</span>
          </div>

          <SkillFulBoy pose="waving" size={96} className="hidden sm:inline-flex" />
        </div>

        <h2 className="font-display text-2xl sm:text-3xl font-bold text-slate-800 mb-1">
          {stage.letter} for {stage.word} — <span className="text-indigo-700">{stage.urdu}</span>
        </h2>

        <p className="text-base sm:text-lg font-bold text-emerald-700 bg-emerald-50 rounded-2xl px-4 py-2 inline-block mb-3">
          &ldquo;{stage.sentence}&rdquo;
        </p>

        <p className="text-sm sm:text-base font-semibold text-slate-600 max-w-md mx-auto mb-5">
          {stage.instruction}
        </p>

        <div className="flex flex-wrap items-center justify-center gap-3">
          <button
            onClick={onSpeak}
            className="btn-3d btn-3d-sky px-5 py-3 rounded-2xl font-display font-bold text-lg flex items-center gap-2 whitespace-nowrap"
          >
            <Volume2 className="w-5 h-5" />
            Listen
          </button>
          <button
            onClick={onStart}
            className="btn-3d btn-3d-green px-8 py-3.5 rounded-2xl font-display font-bold text-xl flex items-center gap-2 whitespace-nowrap"
          >
            Play {stage.letter}!
            <ArrowRight className="w-5 h-5" />
          </button>
        </div>
      </div>
    </div>
  );
};

interface CelebrationProps {
  title: string;
  subtitle: string;
  stars: number;
  score: number;
  heroPose?: HeroPose;
  hasNext?: boolean;
  isFinalZ?: boolean;
  onNext?: () => void;
  onReplay: () => void;
  onHome: () => void;
}

export const ConfettiBurst: React.FC<{ count?: number }> = ({ count = 42 }) => {
  const pieces = useMemo(() => {
    const colors = ['#facc15', '#fb7185', '#38bdf8', '#4ade80', '#c084fc', '#fb923c'];
    return Array.from({ length: count }).map((_, i) => ({
      left: `${(i * 19 + (i % 5) * 7) % 100}%`,
      delay: `${(i % 10) * 0.14}s`,
      duration: `${2.2 + (i % 5) * 0.45}s`,
      color: colors[i % colors.length],
      width: `${8 + (i % 3) * 4}px`,
      height: `${12 + (i % 2) * 6}px`,
      rotate: `${i * 37}deg`,
    }));
  }, [count]);

  return (
    <div aria-hidden="true">
      {pieces.map((p, i) => (
        <div
          key={i}
          className="confetti-piece rounded-sm"
          style={{
            left: p.left,
            width: p.width,
            height: p.height,
            backgroundColor: p.color,
            animationDelay: p.delay,
            animationDuration: p.duration,
            transform: `rotate(${p.rotate})`,
          }}
        />
      ))}
    </div>
  );
};

export const CelebrationScreen: React.FC<CelebrationProps> = ({
  title,
  subtitle,
  stars,
  score,
  heroPose = 'celebrating',
  hasNext,
  isFinalZ,
  onNext,
  onReplay,
  onHome,
}) => {
  return (
    <div className="flex-1 flex items-center justify-center p-4 sm:p-6 relative">
      <ConfettiBurst count={isFinalZ ? 70 : 40} />
      <div className="card-3d rounded-[2.2rem] w-full max-w-lg p-6 sm:p-8 text-center animate-pop-in relative z-10">
        <div className="flex justify-center items-center gap-2 mb-2">
          {[1, 2, 3].map((n) => (
            <Star
              key={n}
              className={`w-12 h-12 sm:w-14 sm:h-14 transition-all duration-300 ${
                n <= stars
                  ? 'text-amber-500 fill-amber-400 drop-shadow-[0_4px_0_rgba(180,83,9,0.35)] scale-110'
                  : 'text-slate-200 fill-slate-100 scale-95'
              }`}
            />
          ))}
        </div>

        <h2 className="font-display text-3xl sm:text-4xl font-bold text-indigo-800 mb-1">
          {title}
        </h2>
        <p className="text-base sm:text-lg font-bold text-slate-600 mb-3">{subtitle}</p>

        <div className="flex justify-center my-2">
          <SkillFulBoy pose={isFinalZ ? 'trophy' : heroPose} size={135} />
        </div>

        <div className="flex items-center justify-center gap-2 mb-5 text-lg font-display font-bold text-amber-700">
          <Sparkles className="w-5 h-5 text-amber-500" />
          <span className="tabular-nums">Score: {score}</span>
        </div>

        <div className="flex flex-wrap items-center justify-center gap-3">
          <button
            onClick={onHome}
            className="btn-3d btn-3d-white px-5 py-3 rounded-2xl font-display font-bold text-base flex items-center gap-2"
          >
            <Home className="w-5 h-5" />
            Home
          </button>
          <button
            onClick={onReplay}
            className="btn-3d btn-3d-sky px-5 py-3 rounded-2xl font-display font-bold text-base flex items-center gap-2"
          >
            <RotateCcw className="w-5 h-5" />
            Replay
          </button>
          {hasNext && onNext && (
            <button
              onClick={onNext}
              className="btn-3d btn-3d-green px-7 py-3 rounded-2xl font-display font-bold text-lg flex items-center gap-2"
            >
              Next Stage
              <ArrowRight className="w-5 h-5" />
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

export const GameOverScreen: React.FC<{ onReplay: () => void; onHome: () => void }> = ({
  onReplay,
  onHome,
}) => (
  <div className="flex-1 flex items-center justify-center p-4 sm:p-6">
    <div className="card-3d rounded-[2rem] w-full max-w-md p-6 text-center animate-pop-in">
      <h2 className="font-display text-3xl font-bold text-rose-600 mb-1">Good Try!</h2>
      <p className="text-base font-bold text-slate-600 mb-3">
        SkillFul Boy says: Let&apos;s try one more time!
      </p>
      <div className="flex justify-center mb-4">
        <SkillFulBoy pose="oops" size={120} />
      </div>
      <div className="flex items-center justify-center gap-3">
        <button onClick={onHome} className="btn-3d btn-3d-white px-5 py-3 rounded-2xl font-display font-bold flex items-center gap-2">
          <Home className="w-5 h-5" /> Home
        </button>
        <button onClick={onReplay} className="btn-3d btn-3d-green px-7 py-3 rounded-2xl font-display font-bold text-lg flex items-center gap-2">
          <RotateCcw className="w-5 h-5" /> Try Again
        </button>
      </div>
    </div>
  </div>
);

export const FeedbackBanner: React.FC<{ text: string; kind: 'good' | 'bad' }> = ({
  text,
  kind,
}) => {
  if (!text) return null;
  return (
    <div className="pointer-events-none fixed top-20 left-1/2 -translate-x-1/2 z-50 animate-pop-in">
      <div
        className={`font-display font-bold text-xl sm:text-2xl px-6 py-2.5 rounded-2xl shadow-xl border-4 border-white ${
          kind === 'good'
            ? 'bg-emerald-500 text-white'
            : 'bg-amber-400 text-slate-900'
        }`}
      >
        {kind === 'good' ? '⭐ ' : '😊 '}
        {text}
      </div>
    </div>
  );
};
