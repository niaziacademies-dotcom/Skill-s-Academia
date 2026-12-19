import React, { useState } from 'react';
import { Lock, Play, Star, Trophy, Volume2, VolumeX, Settings, X, RotateCcw, Unlock, Link2, Copy, Check } from 'lucide-react';
import { STAGES } from '../data/stages';
import { GameProgress, StageConfig } from '../types';
import { SkillFulBoy } from './SkillFulBoy';

const GAME_URL = 'https://ais-pre-pina7nxu3sfcbrn5nnpass-970096197424.asia-northeast1.run.app';

interface HomeScreenProps {
  progress: GameProgress;
  onPlayNext: () => void;
  onSelectStage: (stage: StageConfig) => void;
  onOpenBonus: () => void;
  onToggleSound: () => void;
  onToggleUnlockAll: () => void;
  onResetProgress: () => void;
}

const PATH_COLORS = [
  '#ef4444', '#f97316', '#eab308', '#22c55e', '#06b6d4', '#3b82f6', '#8b5cf6', '#ec4899',
];

export const HomeScreen: React.FC<HomeScreenProps> = ({
  progress,
  onPlayNext,
  onSelectStage,
  onOpenBonus,
  onToggleSound,
  onToggleUnlockAll,
  onResetProgress,
}) => {
  const [showParent, setShowParent] = useState(false);
  const [confirmReset, setConfirmReset] = useState(false);
  const [copiedUrl, setCopiedUrl] = useState(false);
  const urlInputRef = React.useRef<HTMLInputElement>(null);

  const liveUrl =
    typeof window !== 'undefined' && !window.location.hostname.includes('ais-dev')
      ? `${window.location.origin}${window.location.pathname}`
      : GAME_URL;

  const handleCopyUrl = () => {
    let copied = false;
    try {
      if (urlInputRef.current) {
        urlInputRef.current.select();
        urlInputRef.current.setSelectionRange(0, 99999);
        copied = document.execCommand('copy');
      }
    } catch {
      copied = false;
    }
    if (!copied) {
      try {
        navigator.clipboard?.writeText(liveUrl).catch(() => {});
      } catch {
        // ignore clipboard errors
      }
    }
    setCopiedUrl(true);
    window.setTimeout(() => setCopiedUrl(false), 1800);
  };

  const isUnlocked = (index: number): boolean => {
    if (progress.unlockAll || index === 0) return true;
    const prevLetter = STAGES[index - 1].letter;
    return progress.completedStages.includes(prevLetter);
  };

  const nextStageIndex = STAGES.findIndex((s) => !progress.completedStages.includes(s.letter));
  const completedCount = progress.completedStages.length;
  const bonusCount = progress.completedBonuses.length;

  return (
    <div
      className="min-h-screen w-full relative overflow-x-hidden flex flex-col"
      style={{
        background: 'linear-gradient(180deg, #38bdf8 0%, #bae6fd 34%, #fef9c3 62%, #86efac 86%, #22c55e 100%)',
      }}
    >
      {/* Decorative sky clouds, rainbow & hills */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
        {/* Sun */}
        <div className="absolute -top-8 -right-8 w-40 h-40 rounded-full bg-amber-300 shadow-[0_0_80px_rgba(251,191,36,0.75)]" />
        {/* Rainbow arc */}
        <svg viewBox="0 0 600 220" className="absolute top-12 left-1/2 -translate-x-1/2 w-[560px] max-w-[110%] opacity-40">
          <path d="M40 220 A260 200 0 0 1 560 220" fill="none" stroke="#ef4444" strokeWidth="14" />
          <path d="M58 220 A242 184 0 0 1 542 220" fill="none" stroke="#f97316" strokeWidth="14" />
          <path d="M76 220 A224 168 0 0 1 524 220" fill="none" stroke="#facc15" strokeWidth="14" />
          <path d="M94 220 A206 152 0 0 1 506 220" fill="none" stroke="#22c55e" strokeWidth="14" />
          <path d="M112 220 A188 136 0 0 1 488 220" fill="none" stroke="#3b82f6" strokeWidth="14" />
          <path d="M130 220 A170 120 0 0 1 470 220" fill="none" stroke="#a855f7" strokeWidth="14" />
        </svg>
        {/* Fluffy clouds */}
        <div className="absolute top-10 left-[5%] animate-float-cloud opacity-95">
          <div className="relative w-28 h-9 bg-white rounded-full shadow">
            <div className="absolute -top-5 left-4 w-12 h-12 bg-white rounded-full" />
            <div className="absolute -top-7 left-11 w-14 h-14 bg-white rounded-full" />
          </div>
        </div>
        <div className="absolute top-28 right-[8%] animate-float-cloud opacity-90" style={{ animationDelay: '3s' }}>
          <div className="relative w-24 h-8 bg-white rounded-full shadow">
            <div className="absolute -top-4 left-3 w-10 h-10 bg-white rounded-full" />
            <div className="absolute -top-6 left-9 w-12 h-12 bg-white rounded-full" />
          </div>
        </div>
        {/* Butterflies */}
        <span className="absolute top-44 left-[12%] text-2xl animate-float-slow">🦋</span>
        <span className="absolute top-52 right-[14%] text-2xl animate-float-slow" style={{ animationDelay: '1.2s' }}>🐝</span>
      </div>

      {/* Top Utility Row */}
      <div className="relative z-20 flex items-center justify-between px-4 sm:px-6 pt-3 pb-1">
        <div className="flex items-center gap-2 bg-white/85 backdrop-blur px-3.5 py-1.5 rounded-2xl shadow-sm font-display font-bold text-slate-800 text-sm sm:text-base">
          <Star className="w-4 h-4 text-amber-500 fill-amber-400" />
          <span className="tabular-nums">{completedCount}/26</span>
          <span className="text-slate-400 mx-1">·</span>
          <Trophy className="w-4 h-4 text-amber-600" />
          <span className="tabular-nums">{bonusCount}/10</span>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={onToggleSound}
            aria-label={progress.soundEnabled ? 'Mute sound' : 'Enable sound'}
            className="btn-3d btn-3d-white w-11 h-11 rounded-2xl flex items-center justify-center"
          >
            {progress.soundEnabled ? <Volume2 className="w-5 h-5 text-sky-700" /> : <VolumeX className="w-5 h-5 text-rose-500" />}
          </button>
          <button
            onClick={() => {
              setConfirmReset(false);
              setShowParent(true);
            }}
            className="btn-3d btn-3d-white px-4 h-11 rounded-2xl font-display font-bold text-sm sm:text-base text-slate-700 flex items-center gap-1.5 whitespace-nowrap"
          >
            <Settings className="w-4 h-4 text-slate-600" />
            Parent
          </button>
        </div>
      </div>

      {/* Hero Section */}
      <section className="relative z-10 max-w-5xl w-full mx-auto px-4 pt-2 pb-4 flex flex-col items-center text-center">
        <h1 className="font-display font-bold text-4xl sm:text-6xl md:text-7xl text-white tracking-tight leading-tight title-3d">
          Skill&apos;s ABC ADVENTURE
        </h1>
        <p className="font-display font-bold text-lg sm:text-xl text-indigo-900 mt-1">
          Skill&apos;s Academia School
        </p>

        {/* Hero Boy + Primary Actions */}
        <div className="mt-4 flex flex-col sm:flex-row items-center justify-center gap-4 sm:gap-8">
          <SkillFulBoy pose="waving" size={145} />

          <div className="flex flex-col items-center gap-3">
            <button
              onClick={onPlayNext}
              className="btn-3d btn-3d-green px-10 py-4 rounded-3xl font-display font-bold text-2xl sm:text-3xl flex items-center gap-3 animate-pulse-soft whitespace-nowrap"
            >
              <Play className="w-7 h-7 fill-white" />
              {completedCount === 26 ? 'PLAY A–Z AGAIN' : `PLAY ${STAGES[nextStageIndex >= 0 ? nextStageIndex : 0].letter}`}
            </button>

            <button
              onClick={onOpenBonus}
              className="btn-3d btn-3d-gold px-7 py-3 rounded-2xl font-display font-bold text-lg sm:text-xl flex items-center gap-2 whitespace-nowrap"
            >
              <span aria-hidden="true">🎮</span>
              BONUS ACTIVITIES
              {bonusCount > 0 && <span className="ml-1 text-sm tabular-nums">({bonusCount}/10)</span>}
            </button>
          </div>
        </div>
      </section>

      {/* Colorful 26-Stage Winding Adventure Path */}
      <section className="relative z-10 max-w-5xl w-full mx-auto px-3 sm:px-6 pb-8">
        <div className="card-3d rounded-[2rem] p-4 sm:p-6 bg-white/88 backdrop-blur-sm">
          <div className="flex items-center justify-between mb-4 px-1">
            <h2 className="font-display font-bold text-xl sm:text-2xl text-slate-800">
              A to Z Adventure Path
            </h2>
            <span className="text-xs sm:text-sm font-bold text-slate-500">
              Tap a bright letter to play!
            </span>
          </div>

          <div className="grid grid-cols-4 xs:grid-cols-5 sm:grid-cols-6 md:grid-cols-7 lg:grid-cols-9 gap-3 sm:gap-3.5 scene-3d">
            {STAGES.map((stage, idx) => {
              const unlocked = isUnlocked(idx);
              const done = progress.completedStages.includes(stage.letter);
              const isCurrent = unlocked && !done && idx === nextStageIndex;
              const tileColor = PATH_COLORS[idx % PATH_COLORS.length];

              return (
                <button
                  key={stage.letter}
                  disabled={!unlocked}
                  onClick={() => onSelectStage(stage)}
                  aria-label={`${stage.letter} for ${stage.word}${done ? ', completed' : unlocked ? ', unlocked' : ', locked'}`}
                  className={`stage-node-3d relative rounded-2xl p-2 sm:p-2.5 flex flex-col items-center justify-center aspect-square select-none ${
                    unlocked ? 'cursor-pointer' : 'cursor-not-allowed opacity-60 grayscale-[0.4]'
                  } ${isCurrent ? 'ring-4 ring-amber-400 ring-offset-2 animate-pulse-soft' : ''}`}
                  style={{
                    background: unlocked
                      ? `linear-gradient(180deg, ${tileColor} 0%, ${tileColor}dd 100%)`
                      : 'linear-gradient(180deg, #94a3b8 0%, #64748b 100%)',
                    boxShadow: unlocked
                      ? `0 6px 0 rgba(15,23,42,0.22), 0 10px 14px rgba(15,23,42,0.14)`
                      : `0 4px 0 #475569`,
                    color: '#fff',
                  }}
                >
                  {done && (
                    <span
                      className="absolute -top-2 -right-2 w-7 h-7 rounded-full bg-amber-300 border-2 border-white flex items-center justify-center shadow"
                      aria-hidden="true"
                    >
                      <Star className="w-4 h-4 text-amber-800 fill-amber-500" />
                    </span>
                  )}

                  {!unlocked && (
                    <span
                      className="absolute -top-1.5 -right-1.5 w-6 h-6 rounded-full bg-slate-700 border-2 border-white flex items-center justify-center"
                      aria-hidden="true"
                    >
                      <Lock className="w-3 h-3 text-white" />
                    </span>
                  )}

                  <span className="font-display font-bold text-2xl sm:text-3xl leading-none drop-shadow">
                    {stage.letter}
                  </span>
                  <span className="text-lg leading-none mt-0.5">{stage.emoji}</span>
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* Quiet School Footer + Easy Share Game Button */}
      <footer className="relative z-10 mt-auto pb-5 px-4 flex flex-col items-center gap-2 text-center">
        <div className="flex items-center gap-2">
          <button
            onClick={() => {
              setConfirmReset(false);
              setShowParent(true);
            }}
            className="btn-3d btn-3d-white px-4 py-1.5 rounded-2xl font-display font-bold text-xs sm:text-sm text-sky-800 flex items-center gap-1.5 whitespace-nowrap"
          >
            <Link2 className="w-4 h-4" />
            Copy Game Link
          </button>
        </div>
        <div className="text-sm font-bold text-emerald-950/80">
          Skill&apos;s Academia School · Montessori &amp; KG Learning Adventure
        </div>
      </footer>

      {/* Parent Settings Modal */}
      {showParent && (
        <div
          className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="parent-modal-title"
        >
          <div className="card-3d rounded-[2rem] w-full max-w-md p-6 relative animate-pop-in">
            <button
              onClick={() => setShowParent(false)}
              aria-label="Close"
              className="btn-3d btn-3d-white w-10 h-10 rounded-xl flex items-center justify-center absolute top-4 right-4"
            >
              <X className="w-5 h-5" />
            </button>

            <h3 id="parent-modal-title" className="font-display text-2xl font-bold text-slate-800 mb-1">
              Parent &amp; Teacher Panel
            </h3>
            <p className="text-sm font-semibold text-slate-500 mb-4">
              Skill&apos;s Academia School
            </p>

            <div className="space-y-3">
              <div className="p-3.5 rounded-2xl bg-indigo-50 border-2 border-indigo-100">
                <div className="font-display font-bold text-sm text-indigo-900 mb-1.5 flex items-center gap-1.5">
                  <Link2 className="w-4 h-4" />
                  Game URL
                </div>
                <div className="flex items-center gap-2">
                  <input
                    ref={urlInputRef}
                    type="text"
                    readOnly
                    value={liveUrl}
                    onFocus={(e) => e.currentTarget.select()}
                    aria-label="Game URL"
                    className="flex-1 min-w-0 bg-white border border-indigo-200 rounded-xl px-2.5 py-2 text-xs font-semibold text-slate-700"
                  />
                  <button
                    onClick={handleCopyUrl}
                    className="btn-3d btn-3d-sky px-3 py-2 rounded-xl font-display font-bold text-xs flex items-center gap-1 shrink-0 whitespace-nowrap"
                  >
                    {copiedUrl ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                    {copiedUrl ? 'Copied!' : 'Copy'}
                  </button>
                </div>
                <p className="text-[11px] font-semibold text-indigo-700 mt-1.5">
                  Share this link with parents and students once published.
                </p>
              </div>

              <div className="flex items-center justify-between p-3.5 rounded-2xl bg-sky-50 border-2 border-sky-100">
                <div>
                  <div className="font-display font-bold text-slate-800">Progress Summary</div>
                  <div className="text-xs font-bold text-slate-500">
                    {completedCount}/26 Letters · {bonusCount}/10 Bonus · {progress.totalScore} pts
                  </div>
                </div>
                <Trophy className="w-7 h-7 text-amber-500" />
              </div>

              <button
                onClick={onToggleUnlockAll}
                className={`w-full btn-3d px-4 py-3 rounded-2xl font-display font-bold flex items-center justify-between ${
                  progress.unlockAll ? 'btn-3d-green' : 'btn-3d-sky'
                }`}
              >
                <span className="flex items-center gap-2">
                  <Unlock className="w-5 h-5" />
                  {progress.unlockAll ? 'All Stages Unlocked (ON)' : 'Unlock All Stages for Class'}
                </span>
              </button>

              {!confirmReset ? (
                <button
                  onClick={() => setConfirmReset(true)}
                  className="w-full btn-3d btn-3d-pink px-4 py-3 rounded-2xl font-display font-bold flex items-center justify-center gap-2"
                >
                  <RotateCcw className="w-5 h-5" />
                  Reset All Progress
                </button>
              ) : (
                <div className="p-3.5 rounded-2xl bg-rose-50 border-2 border-rose-200 text-center">
                  <p className="text-sm font-bold text-rose-800 mb-2.5">
                    Clear all stars and start from Letter A?
                  </p>
                  <div className="flex items-center justify-center gap-2">
                    <button
                      onClick={() => setConfirmReset(false)}
                      className="btn-3d btn-3d-white px-4 py-2 rounded-xl font-display font-bold text-sm"
                    >
                      Cancel
                    </button>
                    <button
                      onClick={() => {
                        onResetProgress();
                        setConfirmReset(false);
                        setShowParent(false);
                      }}
                      className="btn-3d btn-3d-pink px-4 py-2 rounded-xl font-display font-bold text-sm"
                    >
                      Yes, Reset
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
